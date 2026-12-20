import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  ImageBackground,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { Ionicons } from '@expo/vector-icons';
import { CountdownEvent, LanguageCode } from '../types';
import { MinimalTheme } from '../theme/styles';
import { formatLocalizedDate, Translations } from '../i18n/translations';
import {
  computeCountdown,
  formatCountdownDisplay,
} from '../utils/dateEngine';

interface EventDetailModalProps {
  visible: boolean;
  event: CountdownEvent | null;
  theme: MinimalTheme;
  fontScale: number;
  t: Translations;
  lang: LanguageCode;
  onClose: () => void;
  onEdit: () => void;
  onTogglePin: () => void;
  onCycleDisplayUnit: () => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  visible,
  event,
  theme,
  fontScale,
  t,
  lang,
  onClose,
  onEdit,
  onTogglePin,
  onCycleDisplayUnit,
}) => {
  const insets = useSafeAreaInsets();
  const squareRef = useRef<View>(null);
  const [capturing, setCapturing] = useState(false);

  const translateY = useRef(new Animated.Value(40)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      translateY.setValue(36);
      opacity.setValue(0);
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          damping: 22,
          stiffness: 220,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, translateY, opacity]);

  const animateClose = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 80,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        g.dy > 14 && Math.abs(g.dy) > Math.abs(g.dx) * 1.4,
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 90 || g.vy > 0.65) {
          animateClose();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  if (!event) return null;

  const metrics = computeCountdown(event);
  const headerPhrase = metrics.isToday
    ? `${event.title} · ${t.todayLabel}`
    : metrics.isPast
    ? `${event.title} ${t.daysPassedPrefix}`
    : `${t.daysLeftPrefix} ${event.title}`;

  const display = formatCountdownDisplay(
    metrics.absDays,
    event.displayUnit,
    lang,
    {
      dayUnit: t.dayUnit,
      daysUnit: t.daysUnit,
      monthUnit: t.monthUnit,
      monthsUnit: t.monthsUnit,
      yearUnit: t.yearUnit,
      yearsUnit: t.yearsUnit,
    }
  );

  const hasCardPhoto = Boolean(event.cardBackgroundImageUri);

  const mainTextColor =
    event.textColor || (hasCardPhoto ? '#FFFFFF' : theme.posterBodyText);
  const subTextColor =
    event.textColor ||
    (hasCardPhoto ? 'rgba(255,255,255,0.85)' : theme.posterSubText);

  const captureImage = async (): Promise<string | null> => {
    if (Platform.OS === 'web') {
      Alert.alert(t.shareNotAvailable);
      return null;
    }
    try {
      setCapturing(true);
      return await captureRef(squareRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
    } catch {
      Alert.alert(t.shareFailed);
      return null;
    } finally {
      setCapturing(false);
    }
  };

  const handleSaveImage = async () => {
    const uri = await captureImage();
    if (!uri) return;
    try {
      const permission = await MediaLibrary.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(t.imageSaveFailed);
        return;
      }
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert(t.imageSaved);
    } catch {
      Alert.alert(t.imageSaveFailed);
    }
  };

  const handleShareImage = async () => {
    const uri = await captureImage();
    if (!uri) return;
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert(t.shareNotAvailable);
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        UTI: 'public.png',
        dialogTitle: event.title,
      });
    } catch {
      Alert.alert(t.shareFailed);
    }
  };

  const numberFontSize = display.isCombined
    ? Math.round(44 * fontScale)
    : Math.round(78 * fontScale);
  const numberLineHeight = display.isCombined
    ? Math.round(54 * fontScale)
    : Math.round(88 * fontScale);

  const posterCardContent = (
    <>
      <View
        style={[
          styles.posterHeader,
          {
            backgroundColor: hasCardPhoto
              ? 'rgba(0,0,0,0.28)'
              : theme.posterHeaderBg,
            borderTopLeftRadius: theme.isSharp ? 2 : 12,
            borderTopRightRadius: theme.isSharp ? 2 : 12,
          },
        ]}
      >
        <Text
          style={[
            styles.posterHeaderText,
            {
              color: hasCardPhoto
                ? event.textColor || '#FFFFFF'
                : theme.posterHeaderText,
              fontFamily: theme.fontMedium,
              fontWeight: theme.isBoldSans ? '800' : '600',
              fontSize: Math.round(15 * fontScale),
              includeFontPadding: false,
            },
          ]}
          numberOfLines={2}
        >
          {headerPhrase}
        </Text>
      </View>

      <Pressable
        onPress={onCycleDisplayUnit}
        style={({ pressed }) => [
          styles.posterCenter,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <Text
          style={[
            styles.posterNumber,
            {
              color: mainTextColor,
              fontFamily: theme.fontBold,
              fontWeight: theme.isBoldSans ? '900' : '700',
              fontSize: numberFontSize,
              lineHeight: numberLineHeight,
              letterSpacing: display.isCombined ? -0.5 : -2.5,
              fontVariant: ['tabular-nums'],
              includeFontPadding: false,
            },
          ]}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {display.value}
        </Text>
        {display.unitLabel ? (
          <Text
            style={{
              fontSize: Math.round(13 * fontScale),
              color: subTextColor,
              fontFamily: theme.fontRegular,
              marginTop: 2,
              letterSpacing: 1.5,
              includeFontPadding: false,
            }}
          >
            {display.unitLabel}
          </Text>
        ) : null}
      </Pressable>

      <View
        style={[
          styles.posterFooter,
          {
            borderTopColor: hasCardPhoto
              ? 'rgba(255,255,255,0.22)'
              : theme.hairline,
          },
        ]}
      >
        <Text
          style={{
            fontSize: Math.round(11 * fontScale),
            color: subTextColor,
            fontFamily: theme.fontRegular,
            includeFontPadding: false,
          }}
        >
          {t.targetDateLabel} · {formatLocalizedDate(metrics.effectiveDateStr, lang)}
        </Text>
        {event.note ? (
          <Text
            style={{
              fontSize: Math.round(11 * fontScale),
              color: subTextColor,
              fontFamily: theme.fontRegular,
              textAlign: 'center',
              marginTop: 2,
              includeFontPadding: false,
            }}
            numberOfLines={2}
          >
            {event.note}
          </Text>
        ) : null}
      </View>
    </>
  );

  const posterInner = hasCardPhoto && event.cardBackgroundImageUri ? (
    <View
      style={[
        styles.posterCard,
        {
          borderRadius: theme.isSharp ? 2 : 12,
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 8 },
          elevation: 6,
        },
      ]}
    >
      <ImageBackground
        source={{ uri: event.cardBackgroundImageUri }}
        style={{ width: '100%' }}
        resizeMode="cover"
      >
        <View style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
          {posterCardContent}
        </View>
      </ImageBackground>
    </View>
  ) : (
    <View
      style={[
        styles.posterCard,
        {
          backgroundColor: event.backgroundImageUri
            ? theme.isDark
              ? 'rgba(14,14,18,0.84)'
              : 'rgba(255,255,255,0.88)'
            : theme.posterBodyBg,
          borderRadius: theme.isSharp ? 2 : 12,
          shadowColor: '#000',
          shadowOpacity: theme.isDark ? 0.45 : 0.1,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 8 },
          elevation: 5,
        },
      ]}
    >
      {posterCardContent}
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent={false}
      onRequestClose={animateClose}
    >
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.container,
          {
            backgroundColor: theme.bg,
            paddingTop: Math.max(insets.top, 20) + 12,
            paddingBottom: Math.max(insets.bottom, 20) + 12,
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <View style={styles.handleWrap}>
          <View style={[styles.handle, { backgroundColor: theme.hairline }]} />
        </View>

        <View style={styles.topBar}>
          <Pressable
            onPress={animateClose}
            hitSlop={10}
            style={[styles.circleBackBtn, { backgroundColor: theme.btnSoftBg }]}
          >
            <Ionicons name="chevron-back" size={18} color={theme.btnSoftText} />
          </Pressable>
          <View style={styles.topRight}>
            <Pressable
              onPress={onTogglePin}
              hitSlop={8}
              style={[styles.googlePillBtn, { backgroundColor: theme.btnSoftBg }]}
            >
              <Text
                style={{
                  fontSize: Math.round(13 * fontScale),
                  color: theme.btnSoftText,
                  fontFamily: theme.fontMedium,
                  fontWeight: theme.isBoldSans ? '700' : '500',
                  includeFontPadding: false,
                }}
              >
                {event.pinned ? t.unpin : t.pin}
              </Text>
            </Pressable>
            <Pressable
              onPress={onEdit}
              hitSlop={8}
              style={[styles.googlePillBtn, { backgroundColor: theme.btnSaveBg }]}
            >
              <Text
                style={{
                  fontSize: Math.round(13 * fontScale),
                  color: theme.btnSaveText,
                  fontFamily: theme.fontBold,
                  fontWeight: theme.isBoldSans ? '800' : '600',
                  includeFontPadding: false,
                }}
              >
                {t.edit}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.centerStage}>
          <View
            ref={squareRef}
            collapsable={false}
            style={[
              styles.squareFrame,
              {
                backgroundColor: theme.bg,
                borderRadius: theme.isSharp ? 2 : 14,
              },
            ]}
          >
            {event.backgroundImageUri ? (
              <ImageBackground
                source={{ uri: event.backgroundImageUri }}
                style={styles.squareBgImg}
                resizeMode="cover"
              >
                <View
                  style={[
                    styles.photoOverlay,
                    {
                      backgroundColor: theme.isDark
                        ? 'rgba(0,0,0,0.28)'
                        : 'rgba(255,255,255,0.12)',
                    },
                  ]}
                >
                  {posterInner}
                </View>
              </ImageBackground>
            ) : (
              <View style={styles.squarePadding}>{posterInner}</View>
            )}
          </View>

          <Text
            style={{
              marginTop: 16,
              fontSize: Math.round(12 * fontScale),
              color: theme.textMuted,
              fontFamily: theme.fontRegular,
              includeFontPadding: false,
            }}
          >
            {metrics.workdays} {t.workdaysMeta}
          </Text>
        </View>

        <View style={styles.bottomBar}>
          <Pressable
            onPress={handleSaveImage}
            disabled={capturing}
            accessibilityLabel={t.save}
            style={({ pressed }) => [
              styles.roundActionBtn,
              {
                backgroundColor: theme.btnSaveBg,
                opacity: pressed || capturing ? 0.75 : 1,
              },
            ]}
          >
            {capturing ? (
              <ActivityIndicator color={theme.btnSaveText} size="small" />
            ) : (
              <Ionicons
                name="save-outline"
                size={20}
                color={theme.btnSaveText}
              />
            )}
          </Pressable>
          <Pressable
            onPress={handleShareImage}
            disabled={capturing}
            accessibilityLabel={t.shareCardImage}
            style={({ pressed }) => [
              styles.roundActionBtn,
              {
                backgroundColor: theme.accent,
                opacity: pressed || capturing ? 0.75 : 1,
              },
            ]}
          >
            {capturing ? (
              <ActivityIndicator color={theme.accentText} size="small" />
            ) : (
              <Ionicons
                name="share-outline"
                size={20}
                color={theme.accentText}
              />
            )}
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 22,
  },
  handleWrap: {
    alignItems: 'center',
    marginBottom: 10,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 99,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  circleBackBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googlePillBtn: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  squareFrame: {
    width: '100%',
    maxWidth: 348,
    aspectRatio: 1,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  squareBgImg: {
    width: '100%',
    height: '100%',
  },
  photoOverlay: {
    flex: 1,
    padding: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  squarePadding: {
    width: '100%',
    height: '100%',
    padding: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  posterCard: {
    width: '100%',
    overflow: 'hidden',
  },
  posterHeader: {
    paddingVertical: 15,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  posterHeaderText: {
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  posterCenter: {
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterNumber: {
    letterSpacing: -2.5,
  },
  posterFooter: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  bottomBar: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    gap: 12,
    paddingTop: 12,
  },
  roundActionBtn: {
    width: 46,
    height: 46,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
