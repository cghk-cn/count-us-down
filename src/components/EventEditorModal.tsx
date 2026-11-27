import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import {
  CountdownEvent,
  CountdownMode,
  ReminderMode,
  RepeatRule,
} from '../types';
import { MinimalTheme } from '../theme/styles';
import { getCategoryLabel, Translations } from '../i18n/translations';
import { CATEGORY_KEYS } from '../data/seedData';
import { addDays, formatYMD, todayYMD } from '../utils/dateEngine';
import { DateWheelPicker } from './DateWheelPicker';
import { TimeWheelPicker } from './TimeWheelPicker';
import { ColorSpectrumPicker } from './ColorSpectrumPicker';

interface EventEditorModalProps {
  visible: boolean;
  initialEvent?: CountdownEvent | null;
  globalNotificationsEnabled: boolean;
  hapticsEnabled: boolean;
  theme: MinimalTheme;
  fontScale: number;
  t: Translations;
  onClose: () => void;
  onSave: (event: CountdownEvent) => void;
  onDelete?: (id: string) => void;
}

export const EventEditorModal: React.FC<EventEditorModalProps> = ({
  visible,
  initialEvent,
  globalNotificationsEnabled,
  hapticsEnabled,
  theme,
  fontScale,
  t,
  onClose,
  onSave,
  onDelete,
}) => {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState(todayYMD());
  const [mode, setMode] = useState<CountdownMode>('countdown');
  const [repeat, setRepeat] = useState<RepeatRule>('none');
  const [category, setCategory] = useState<string>('life');
  const [note, setNote] = useState('');
  const [pinned, setPinned] = useState(false);
  const [backgroundImageUri, setBackgroundImageUri] = useState<string | undefined>(undefined);
  const [cardBackgroundImageUri, setCardBackgroundImageUri] = useState<string | undefined>(undefined);
  const [textColor, setTextColor] = useState<string | undefined>(undefined);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderMode, setReminderMode] = useState<ReminderMode>('sameDayTime');
  const [reminderTime, setReminderTime] = useState<string>('09:00');
  const [reminderDaysText, setReminderDaysText] = useState<string>('1');

  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    translateY.setValue(0);
    if (initialEvent) {
      setTitle(initialEvent.title);
      setTargetDate(initialEvent.targetDate);
      setMode(initialEvent.mode);
      setRepeat(initialEvent.repeat);
      setCategory(initialEvent.category || 'life');
      setNote(initialEvent.note || '');
      setPinned(initialEvent.pinned);
      setBackgroundImageUri(initialEvent.backgroundImageUri);
      setCardBackgroundImageUri(initialEvent.cardBackgroundImageUri);
      setTextColor(initialEvent.textColor);
      setReminderEnabled(Boolean(initialEvent.reminderEnabled));
      setReminderMode(initialEvent.reminderMode ?? 'sameDayTime');
      setReminderTime(initialEvent.reminderTime || '09:00');
      setReminderDaysText(String(initialEvent.reminderDaysBefore ?? 1));
    } else {
      setTitle('');
      setTargetDate(formatYMD(addDays(new Date(), 30)));
      setMode('countdown');
      setRepeat('none');
      setCategory('life');
      setNote('');
      setPinned(false);
      setBackgroundImageUri(undefined);
      setCardBackgroundImageUri(undefined);
      setTextColor(undefined);
      setReminderEnabled(false);
      setReminderMode('sameDayTime');
      setReminderTime('09:00');
      setReminderDaysText('1');
    }
  }, [visible, initialEvent, translateY]);

  const headerPan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 10 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 80 || g.vy > 0.6) {
          Animated.timing(translateY, {
            toValue: 400,
            duration: 160,
            useNativeDriver: true,
          }).start(() => onClose());
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const pickCroppedImage = async (
    target: 'outer' | 'card'
  ) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t.photoPermDenied);
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      if (target === 'outer') {
        setBackgroundImageUri(result.assets[0].uri);
      } else {
        setCardBackgroundImageUri(result.assets[0].uri);
      }
    }
  };

  const handleSave = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      Alert.alert(t.missingTitleAlert);
      return;
    }
    const parsedDays = Math.max(1, parseInt(reminderDaysText, 10) || 1);
    onSave({
      id: initialEvent?.id || `evt-${Date.now()}`,
      title: cleanTitle,
      targetDate,
      mode,
      repeat,
      category,
      pinned,
      note: note.trim() || undefined,
      backgroundImageUri,
      cardBackgroundImageUri,
      textColor,
      reminderEnabled: mode === 'countdown' ? reminderEnabled : false,
      reminderMode,
      reminderTime,
      reminderDaysBefore: parsedDays,
      createdAt: initialEvent?.createdAt || todayYMD(),
    });
    onClose();
  };

  const repeatOptions: { id: RepeatRule; label: string }[] = [
    { id: 'none', label: t.repeatNone },
    { id: 'weekly', label: t.repeatWeekly },
    { id: 'monthly', label: t.repeatMonthly },
    { id: 'yearly', label: t.repeatYearly },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <Animated.View
        style={[
          styles.container,
          {
            backgroundColor: theme.bg,
            paddingTop: Math.max(insets.top, 20) + 10,
            transform: [{ translateY }],
          },
        ]}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <View {...headerPan.panHandlers}>
            <View style={styles.handleWrap}>
              <View style={[styles.handle, { backgroundColor: theme.hairline }]} />
            </View>
            <View style={[styles.header, { borderBottomColor: theme.hairline }]}>
              <Pressable
                onPress={onClose}
                hitSlop={10}
                style={[styles.circleBackBtn, { backgroundColor: theme.btnSoftBg }]}
              >
                <Ionicons name="chevron-back" size={18} color={theme.btnSoftText} />
              </Pressable>

              <Text
                style={{
                  fontSize: Math.round(15 * fontScale),
                  color: theme.text,
                  fontFamily: theme.fontBold,
                  fontWeight: theme.isBoldSans ? '800' : '600',
                  includeFontPadding: false,
                }}
              >
                {initialEvent ? t.editCountdown : t.addCountdown}
              </Text>

              <Pressable
                onPress={handleSave}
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
                  {t.save}
                </Text>
              </Pressable>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={[
              styles.body,
              { paddingBottom: Math.max(insets.bottom, 24) + 32 },
            ]}
            keyboardShouldPersistTaps="handled"
          >
            {/* Title */}
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={t.titlePlaceholder}
              placeholderTextColor={theme.textMuted}
              style={[
                styles.titleInput,
                {
                  color: theme.text,
                  borderBottomColor: theme.hairline,
                  fontFamily: theme.fontBold,
                  fontWeight: theme.isBoldSans ? '800' : '600',
                  fontSize: Math.round(20 * fontScale),
                },
              ]}
            />

            {/* Mode */}
            <View style={[styles.rowSection, { borderBottomColor: theme.hairline }]}>
              <View style={styles.optionRow}>
                {(
                  [
                    { id: 'countdown', label: t.modeCountdown },
                    { id: 'countup', label: t.modeCountup },
                  ] as const
                ).map((m) => {
                  const active = mode === m.id;
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => setMode(m.id)}
                      style={[
                        styles.textOption,
                        active && {
                          borderBottomWidth: 2,
                          borderBottomColor: theme.accent,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: Math.round(14 * fontScale),
                          fontFamily: active ? theme.fontBold : theme.fontRegular,
                          fontWeight: theme.isBoldSans
                            ? active
                              ? '800'
                              : '500'
                            : active
                            ? '600'
                            : '400',
                          color: active ? theme.text : theme.textMuted,
                          includeFontPadding: false,
                        }}
                      >
                        {m.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Vertical Wheel Date Picker */}
            <View style={[styles.fieldBlock, { borderBottomColor: theme.hairline }]}>
              <View style={styles.fieldHeaderRow}>
                <Text
                  style={{
                    fontSize: Math.round(12 * fontScale),
                    color: theme.textMuted,
                    fontFamily: theme.fontRegular,
                    includeFontPadding: false,
                  }}
                >
                  {t.dateLabel}
                </Text>
                <Text
                  style={{
                    fontSize: Math.round(13 * fontScale),
                    color: theme.accent,
                    fontFamily: theme.fontMedium,
                    fontWeight: theme.isBoldSans ? '700' : '600',
                    fontVariant: ['tabular-nums'],
                    includeFontPadding: false,
                  }}
                >
                  {targetDate}
                </Text>
              </View>
              <DateWheelPicker
                valueYMD={targetDate}
                onChangeYMD={setTargetDate}
                theme={theme}
                fontScale={fontScale}
                hapticsEnabled={hapticsEnabled}
                yearSuffix={t.yearSuffix}
                monthSuffix={t.monthSuffix}
                daySuffix={t.daySuffix}
              />
            </View>

            {/* Outer Frame Background Photo */}
            <View style={[styles.fieldBlock, { borderBottomColor: theme.hairline }]}>
              <Text
                style={{
                  fontSize: Math.round(12 * fontScale),
                  color: theme.textMuted,
                  fontFamily: theme.fontRegular,
                  includeFontPadding: false,
                }}
              >
                {t.bgPhotoLabel}
              </Text>
              {backgroundImageUri ? (
                <View style={styles.photoRow}>
                  <Image
                    source={{ uri: backgroundImageUri }}
                    style={styles.photoThumb}
                  />
                  <View style={styles.photoBtns}>
                    <Pressable
                      onPress={() => pickCroppedImage('outer')}
                      style={[styles.googlePillBtn, { backgroundColor: theme.btnSoftBg }]}
                    >
                      <Text
                        style={{
                          fontSize: Math.round(13 * fontScale),
                          color: theme.btnSoftText,
                          fontFamily: theme.fontMedium,
                          includeFontPadding: false,
                        }}
                      >
                        {t.changePhoto}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setBackgroundImageUri(undefined)}
                      style={[styles.googlePillBtn, { backgroundColor: theme.btnDangerBg }]}
                    >
                      <Text
                        style={{
                          fontSize: Math.round(13 * fontScale),
                          color: theme.btnDangerText,
                          fontFamily: theme.fontMedium,
                          includeFontPadding: false,
                        }}
                      >
                        {t.removePhoto}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <Pressable
                  onPress={() => pickCroppedImage('outer')}
                  style={[styles.uploadPillBtn, { backgroundColor: theme.btnSoftBg }]}
                >
                  <Ionicons name="image-outline" size={16} color={theme.btnSoftText} />
                  <Text
                    style={{
                      fontSize: Math.round(13 * fontScale),
                      color: theme.btnSoftText,
                      fontFamily: theme.fontMedium,
                      includeFontPadding: false,
                    }}
                  >
                    {t.pickCropPhoto}
                  </Text>
                </Pressable>
              )}
            </View>

            {/* Calendar Card Backdrop Photo (replaces original calendar card fill) */}
            <View style={[styles.fieldBlock, { borderBottomColor: theme.hairline }]}>
              <Text
                style={{
                  fontSize: Math.round(12 * fontScale),
                  color: theme.textMuted,
                  fontFamily: theme.fontRegular,
                  includeFontPadding: false,
                }}
              >
                {t.cardPhotoLabel}
              </Text>
              {cardBackgroundImageUri ? (
                <View style={styles.photoRow}>
                  <Image
                    source={{ uri: cardBackgroundImageUri }}
                    style={styles.photoThumb}
                  />
                  <View style={styles.photoBtns}>
                    <Pressable
                      onPress={() => pickCroppedImage('card')}
                      style={[styles.googlePillBtn, { backgroundColor: theme.btnSoftBg }]}
                    >
                      <Text
                        style={{
                          fontSize: Math.round(13 * fontScale),
                          color: theme.btnSoftText,
                          fontFamily: theme.fontMedium,
                          includeFontPadding: false,
                        }}
                      >
                        {t.changePhoto}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setCardBackgroundImageUri(undefined)}
                      style={[styles.googlePillBtn, { backgroundColor: theme.btnDangerBg }]}
                    >
                      <Text
                        style={{
                          fontSize: Math.round(13 * fontScale),
                          color: theme.btnDangerText,
                          fontFamily: theme.fontMedium,
                          includeFontPadding: false,
                        }}
                      >
                        {t.removePhoto}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <Pressable
                  onPress={() => pickCroppedImage('card')}
                  style={[styles.uploadPillBtn, { backgroundColor: theme.btnSoftBg }]}
                >
                  <Ionicons name="albums-outline" size={16} color={theme.btnSoftText} />
                  <Text
                    style={{
                      fontSize: Math.round(13 * fontScale),
                      color: theme.btnSoftText,
                      fontFamily: theme.fontMedium,
                      includeFontPadding: false,
                    }}
                  >
                    {t.pickCardPhoto}
                  </Text>
                </Pressable>
              )}
            </View>

            {/* Countdown Date Font Color — Horizontal Draggable Spectrum + White/Black */}
            <View style={[styles.fieldBlock, { borderBottomColor: theme.hairline }]}>
              <Text
                style={{
                  fontSize: Math.round(12 * fontScale),
                  color: theme.textMuted,
                  fontFamily: theme.fontRegular,
                  includeFontPadding: false,
                }}
              >
                {t.textColorLabel}
              </Text>
              <ColorSpectrumPicker
                value={textColor}
                onChange={setTextColor}
                theme={theme}
                fontScale={fontScale}
                autoLabel={t.colorAuto}
                whiteLabel={t.colorWhite}
                blackLabel={t.colorBlack}
              />
            </View>

            {/* Category */}
            <View style={[styles.fieldBlock, { borderBottomColor: theme.hairline }]}>
              <Text
                style={{
                  fontSize: Math.round(12 * fontScale),
                  color: theme.textMuted,
                  fontFamily: theme.fontRegular,
                  includeFontPadding: false,
                }}
              >
                {t.categoryLabel}
              </Text>
              <View style={styles.optionWrap}>
                {CATEGORY_KEYS.map((key) => {
                  const active = category === key;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => setCategory(key)}
                      style={[
                        styles.softTag,
                        {
                          backgroundColor: active ? theme.badgeBg : 'transparent',
                          borderRadius: 999,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: Math.round(13 * fontScale),
                          fontFamily: active ? theme.fontBold : theme.fontRegular,
                          fontWeight: theme.isBoldSans
                            ? active
                              ? '800'
                              : '500'
                            : active
                            ? '600'
                            : '400',
                          color: active ? theme.badgeText : theme.textSecondary,
                          includeFontPadding: false,
                        }}
                      >
                        {getCategoryLabel(key, t)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Repeat */}
            <View style={[styles.fieldBlock, { borderBottomColor: theme.hairline }]}>
              <Text
                style={{
                  fontSize: Math.round(12 * fontScale),
                  color: theme.textMuted,
                  fontFamily: theme.fontRegular,
                  includeFontPadding: false,
                }}
              >
                {t.repeatLabel}
              </Text>
              <View style={styles.optionWrap}>
                {repeatOptions.map((r) => {
                  const active = repeat === r.id;
                  return (
                    <Pressable
                      key={r.id}
                      onPress={() => setRepeat(r.id)}
                      style={[
                        styles.softTag,
                        {
                          backgroundColor: active ? theme.badgeBg : 'transparent',
                          borderRadius: 999,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: Math.round(13 * fontScale),
                          fontFamily: active ? theme.fontBold : theme.fontRegular,
                          fontWeight: theme.isBoldSans
                            ? active
                              ? '800'
                              : '500'
                            : active
                            ? '600'
                            : '400',
                          color: active ? theme.badgeText : theme.textSecondary,
                          includeFontPadding: false,
                        }}
                      >
                        {r.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Per-Event Reminder */}
            {mode === 'countdown' ? (
              <View style={[styles.fieldBlock, { borderBottomColor: theme.hairline }]}>
                <View style={styles.switchInline}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text
                      style={{
                        fontSize: Math.round(15 * fontScale),
                        color: theme.text,
                        fontFamily: theme.fontMedium,
                        includeFontPadding: false,
                      }}
                    >
                      {t.reminderEnableRow}
                    </Text>
                    {!globalNotificationsEnabled ? (
                      <Text
                        style={{
                          fontSize: Math.round(11 * fontScale),
                          color: theme.textMuted,
                          fontFamily: theme.fontRegular,
                          marginTop: 3,
                          includeFontPadding: false,
                        }}
                      >
                        {t.reminderNeedGlobal}
                      </Text>
                    ) : null}
                  </View>
                  <Switch
                    value={reminderEnabled}
                    onValueChange={setReminderEnabled}
                    trackColor={{ false: theme.surfaceAlt, true: theme.accent }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                {reminderEnabled ? (
                  <View style={{ gap: 12, marginTop: 4 }}>
                    <View style={styles.reminderModeRow}>
                      <Pressable
                        onPress={() => setReminderMode('sameDayTime')}
                        style={[
                          styles.reminderModeBtn,
                          {
                            backgroundColor:
                              reminderMode === 'sameDayTime'
                                ? theme.badgeBg
                                : theme.btnSoftBg,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontSize: Math.round(13 * fontScale),
                            color:
                              reminderMode === 'sameDayTime'
                                ? theme.badgeText
                                : theme.textSecondary,
                            fontFamily:
                              reminderMode === 'sameDayTime'
                                ? theme.fontBold
                                : theme.fontRegular,
                            includeFontPadding: false,
                          }}
                        >
                          {t.reminderSameDayMode}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => setReminderMode('daysBefore')}
                        style={[
                          styles.reminderModeBtn,
                          {
                            backgroundColor:
                              reminderMode === 'daysBefore'
                                ? theme.badgeBg
                                : theme.btnSoftBg,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontSize: Math.round(13 * fontScale),
                            color:
                              reminderMode === 'daysBefore'
                                ? theme.badgeText
                                : theme.textSecondary,
                            fontFamily:
                              reminderMode === 'daysBefore'
                                ? theme.fontBold
                                : theme.fontRegular,
                            includeFontPadding: false,
                          }}
                        >
                          {t.reminderDaysBeforeMode}
                        </Text>
                      </Pressable>
                    </View>

                    {reminderMode === 'sameDayTime' ? (
                      <TimeWheelPicker
                        valueHHmm={reminderTime}
                        onChangeHHmm={setReminderTime}
                        theme={theme}
                        fontScale={fontScale}
                        hapticsEnabled={hapticsEnabled}
                      />
                    ) : (
                      <View style={styles.daysInputRow}>
                        <Text
                          style={{
                            fontSize: Math.round(14 * fontScale),
                            color: theme.textSecondary,
                            fontFamily: theme.fontRegular,
                            includeFontPadding: false,
                          }}
                        >
                          {t.reminderDaysInputLabel}
                        </Text>
                        <View
                          style={[
                            styles.daysStepper,
                            { backgroundColor: theme.surfaceAlt },
                          ]}
                        >
                          <Pressable
                            onPress={() => {
                              const cur = Math.max(
                                1,
                                (parseInt(reminderDaysText, 10) || 1) - 1
                              );
                              setReminderDaysText(String(cur));
                            }}
                            hitSlop={8}
                            style={styles.stepBtn}
                          >
                            <Ionicons
                              name="remove"
                              size={15}
                              color={theme.textSecondary}
                            />
                          </Pressable>
                          <TextInput
                            value={reminderDaysText}
                            onChangeText={(txt) =>
                              setReminderDaysText(txt.replace(/[^0-9]/g, ''))
                            }
                            keyboardType="number-pad"
                            maxLength={3}
                            multiline={false}
                            scrollEnabled={false}
                            numberOfLines={1}
                            placeholder="1"
                            placeholderTextColor={theme.textMuted}
                            style={[
                              styles.daysNumBox,
                              {
                                color: theme.text,
                                fontFamily: theme.fontBold,
                                fontSize: Math.round(16 * fontScale),
                              },
                            ]}
                          />
                          <Pressable
                            onPress={() => {
                              const cur = Math.min(
                                365,
                                (parseInt(reminderDaysText, 10) || 0) + 1
                              );
                              setReminderDaysText(String(cur));
                            }}
                            hitSlop={8}
                            style={styles.stepBtn}
                          >
                            <Ionicons
                              name="add"
                              size={15}
                              color={theme.textSecondary}
                            />
                          </Pressable>
                        </View>
                        <Text
                          style={{
                            fontSize: Math.round(14 * fontScale),
                            color: theme.textSecondary,
                            fontFamily: theme.fontRegular,
                            includeFontPadding: false,
                          }}
                        >
                          {t.reminderDaysUnit}
                        </Text>
                      </View>
                    )}
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* Note */}
            <View style={[styles.fieldBlock, { borderBottomColor: theme.hairline }]}>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder={t.notePlaceholder}
                placeholderTextColor={theme.textMuted}
                multiline
                style={[
                  styles.noteInput,
                  {
                    color: theme.text,
                    fontFamily: theme.fontRegular,
                    fontSize: Math.round(14 * fontScale),
                  },
                ]}
              />
            </View>

            {/* Pin toggle */}
            <View style={styles.switchRow}>
              <Text
                style={{
                  fontSize: Math.round(15 * fontScale),
                  color: theme.text,
                  fontFamily: theme.fontMedium,
                  includeFontPadding: false,
                }}
              >
                {t.pinToTop}
              </Text>
              <Switch
                value={pinned}
                onValueChange={setPinned}
                trackColor={{ false: theme.surfaceAlt, true: theme.accent }}
                thumbColor="#FFFFFF"
              />
            </View>

            {initialEvent && onDelete ? (
              <Pressable
                onPress={() =>
                  Alert.alert(t.deleteConfirmTitle, t.deleteConfirmMsg, [
                    { text: t.cancel, style: 'cancel' },
                    {
                      text: t.delete,
                      style: 'destructive',
                      onPress: () => {
                        onDelete(initialEvent.id);
                        onClose();
                      },
                    },
                  ])
                }
                style={[
                  styles.compactDangerPill,
                  { backgroundColor: theme.btnDangerBg },
                ]}
              >
                <Text
                  style={{
                    color: theme.btnDangerText,
                    fontSize: Math.round(13 * fontScale),
                    fontFamily: theme.fontBold,
                    fontWeight: theme.isBoldSans ? '800' : '600',
                    includeFontPadding: false,
                  }}
                >
                  {t.delete}
                </Text>
              </Pressable>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  handleWrap: {
    alignItems: 'center',
    paddingBottom: 8,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 99,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  circleBackBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googlePillBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { paddingHorizontal: 22, paddingTop: 10 },
  titleInput: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowSection: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 24,
  },
  textOption: {
    paddingBottom: 6,
  },
  fieldBlock: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  fieldHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  photoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  photoThumb: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  photoBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  uploadPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  optionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  softTag: {
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  switchInline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderModeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  reminderModeBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daysInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  daysStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    height: 40,
    paddingHorizontal: 6,
  },
  stepBtn: {
    width: 30,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daysNumBox: {
    width: 44,
    height: 38,
    paddingVertical: 0,
    paddingHorizontal: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    fontVariant: ['tabular-nums'],
  },
  noteInput: {
    minHeight: 60,
    textAlignVertical: 'top',
    lineHeight: 22,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  compactDangerPill: {
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingVertical: 9,
    borderRadius: 999,
    marginTop: 12,
  },
});
