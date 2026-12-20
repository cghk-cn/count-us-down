import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  ImageBackground,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { CountdownEvent, DisplayUnit, LanguageCode } from '../types';
import { MinimalTheme } from '../theme/styles';
import {
  formatLocalizedDate,
  getCategoryLabel,
  Translations,
} from '../i18n/translations';
import { CATEGORY_KEYS } from '../data/seedData';
import {
  computeCountdown,
  formatCountdownDisplay,
} from '../utils/dateEngine';

const DELETE_WIDTH = 82;

interface SwipeableCardProps {
  id: string;
  isOpen: boolean;
  borderRadius: number;
  deleteLabel: string;
  hapticsEnabled: boolean;
  fontFamily?: string;
  fontSize: number;
  containerStyle?: object;
  onOpenChange: (id: string | null) => void;
  onPress: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}

const SwipeableCard: React.FC<SwipeableCardProps> = ({
  id,
  isOpen,
  borderRadius,
  deleteLabel,
  hapticsEnabled,
  fontFamily,
  fontSize,
  containerStyle,
  onOpenChange,
  onPress,
  onDelete,
  children,
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const armedRef = useRef(false);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isOpenRef = useRef(isOpen);

  useEffect(() => {
    isOpenRef.current = isOpen;
    if (!isOpen) {
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
        damping: 24,
        stiffness: 260,
      }).start();
    }
  }, [isOpen, translateX]);

  const clearTimer = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  useEffect(() => () => clearTimer(), []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) => {
        if (isOpenRef.current && Math.abs(g.dx) > 6) {
          return true;
        }
        return (
          armedRef.current &&
          Math.abs(g.dx) > 4 &&
          Math.abs(g.dx) > Math.abs(g.dy)
        );
      },
      onPanResponderTerminationRequest: () => !armedRef.current,
      onPanResponderMove: (_, g) => {
        const base = isOpenRef.current ? -DELETE_WIDTH : 0;
        const next = Math.max(-DELETE_WIDTH - 14, Math.min(0, base + g.dx));
        translateX.setValue(next);
      },
      onPanResponderRelease: (_, g) => {
        clearTimer();
        const wasArmed = armedRef.current;
        armedRef.current = false;

        const base = isOpenRef.current ? -DELETE_WIDTH : 0;
        const finalX = base + g.dx;
        if (finalX < -DELETE_WIDTH / 2 || (wasArmed && g.vx < -0.45)) {
          onOpenChange(id);
          Animated.spring(translateX, {
            toValue: -DELETE_WIDTH,
            useNativeDriver: true,
            damping: 22,
            stiffness: 240,
          }).start();
        } else {
          onOpenChange(null);
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            damping: 24,
            stiffness: 260,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        clearTimer();
        armedRef.current = false;
        Animated.spring(translateX, {
          toValue: isOpenRef.current ? -DELETE_WIDTH : 0,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  const handlePressIn = () => {
    clearTimer();
    longPressTimerRef.current = setTimeout(() => {
      armedRef.current = true;
      if (hapticsEnabled && Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    }, 200);
  };

  const handlePressOut = () => {
    clearTimer();
    // Slight delay so PanResponder can check armedRef on release
    setTimeout(() => {
      if (!isOpenRef.current) {
        armedRef.current = false;
      }
    }, 60);
  };

  const handleCardPress = () => {
    clearTimer();
    if (isOpenRef.current) {
      onOpenChange(null);
      Animated.spring(translateX, {
        toValue: 0,
        useNativeDriver: true,
      }).start();
      return;
    }
    onPress();
  };

  return (
    <View style={[styles.swipeWrapper, containerStyle, { borderRadius }]}>
      <Pressable
        onPress={onDelete}
        style={[
          styles.deleteUnderlay,
          {
            width: DELETE_WIDTH + 16,
            borderTopRightRadius: borderRadius,
            borderBottomRightRadius: borderRadius,
          },
        ]}
      >
        <Text
          style={{
            color: '#FFFFFF',
            fontSize,
            fontFamily,
            fontWeight: '700',
            paddingLeft: 12,
            includeFontPadding: false,
          }}
        >
          {deleteLabel}
        </Text>
      </Pressable>

      <Animated.View
        {...panResponder.panHandlers}
        style={{ transform: [{ translateX }] }}
      >
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handleCardPress}
          delayLongPress={200}
        >
          {children}
        </Pressable>
      </Animated.View>
    </View>
  );
};

interface CountdownScreenProps {
  events: CountdownEvent[];
  theme: MinimalTheme;
  fontScale: number;
  hapticsEnabled: boolean;
  t: Translations;
  lang: LanguageCode;
  onSelectEvent: (event: CountdownEvent) => void;
  onDeleteEvent: (id: string) => void;
  onAddEvent: () => void;
}

export const CountdownScreen: React.FC<CountdownScreenProps> = ({
  events,
  theme,
  fontScale,
  hapticsEnabled,
  t,
  lang,
  onSelectEvent,
  onDeleteEvent,
  onAddEvent,
}) => {
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [openDeleteId, setOpenDeleteId] = useState<string | null>(null);

  const pinnedHero = useMemo(
    () => events.find((e) => e.pinned) || events[0] || null,
    [events]
  );

  const listEvents = useMemo(() => {
    return events
      .filter((e) => {
        if (selectedCat === 'all' && pinnedHero && e.id === pinnedHero.id) {
          return false;
        }
        if (selectedCat !== 'all' && e.category !== selectedCat) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ma = computeCountdown(a);
        const mb = computeCountdown(b);
        return ma.absDays - mb.absDays;
      });
  }, [events, selectedCat, pinnedHero]);

  const unitLabels = useMemo(
    () => ({
      dayUnit: t.dayUnit,
      daysUnit: t.daysUnit,
      monthUnit: t.monthUnit,
      monthsUnit: t.monthsUnit,
      yearUnit: t.yearUnit,
      yearsUnit: t.yearsUnit,
    }),
    [t]
  );

  const getUnitColors = (unit: DisplayUnit | undefined, isPast: boolean) => {
    if (unit === 'months') {
      return { bg: theme.monthsBg, text: theme.monthsText };
    }
    if (unit === 'yearsMonths') {
      return { bg: theme.yearsMonthsBg, text: theme.yearsMonthsText };
    }
    if (isPast) {
      return { bg: theme.countupBg, text: theme.countupText };
    }
    return { bg: theme.badgeBg, text: theme.badgeText };
  };

  const heroMetrics = pinnedHero ? computeCountdown(pinnedHero) : null;
  const heroDisplay =
    pinnedHero && heroMetrics
      ? formatCountdownDisplay(
          heroMetrics.absDays,
          pinnedHero.displayUnit,
          lang,
          unitLabels
        )
      : null;

  const renderHeroContent = () => {
    if (!pinnedHero || !heroMetrics || !heroDisplay) return null;
    const hasPhoto = Boolean(
      pinnedHero.cardBackgroundImageUri || pinnedHero.backgroundImageUri
    );
    const titleColor = hasPhoto ? '#FFFFFF' : theme.textSecondary;
    const numColor = pinnedHero.textColor || (hasPhoto ? '#FFFFFF' : theme.text);
    const dateColor = hasPhoto ? 'rgba(255,255,255,0.84)' : theme.textMuted;
    const heroUnitColors = getUnitColors(pinnedHero.displayUnit, heroMetrics.isPast);
    const unitAccentColor =
      pinnedHero.textColor ||
      (hasPhoto
        ? '#FFFFFF'
        : pinnedHero.displayUnit && pinnedHero.displayUnit !== 'days'
        ? heroUnitColors.text
        : theme.accent);

    return (
      <View style={styles.heroContent}>
        <View style={styles.heroTopLine}>
          <Text
            style={{
              fontSize: Math.round(14.5 * fontScale),
              color: titleColor,
              fontFamily: theme.fontMedium,
              fontWeight: theme.isBoldSans ? '700' : '500',
              flex: 1,
              paddingRight: 12,
              includeFontPadding: false,
            }}
            numberOfLines={1}
          >
            {heroMetrics.isToday
              ? `${pinnedHero.title} · ${t.todayLabel}`
              : heroMetrics.isPast
              ? `${pinnedHero.title} ${t.daysPassedPrefix}`
              : `${t.daysLeftPrefix} ${pinnedHero.title}`}
          </Text>
          <Ionicons
            name="share-outline"
            size={16}
            color={hasPhoto ? '#FFFFFF' : theme.textMuted}
          />
        </View>

        <View style={styles.heroNumRow}>
          <Text
            style={{
              fontSize: heroDisplay.isCombined
                ? Math.round(38 * fontScale)
                : Math.round(58 * fontScale),
              lineHeight: heroDisplay.isCombined
                ? Math.round(46 * fontScale)
                : Math.round(64 * fontScale),
              color:
                pinnedHero.displayUnit &&
                pinnedHero.displayUnit !== 'days' &&
                !pinnedHero.textColor &&
                !hasPhoto
                  ? heroUnitColors.text
                  : numColor,
              fontFamily: theme.fontBold,
              fontWeight: theme.isBoldSans ? '900' : '700',
              letterSpacing: heroDisplay.isCombined ? -0.5 : -2,
              fontVariant: ['tabular-nums'],
              includeFontPadding: false,
            }}
          >
            {heroDisplay.value}
          </Text>
          {heroDisplay.unitLabel ? (
            <Text
              style={{
                fontSize: Math.round(14 * fontScale),
                color: unitAccentColor,
                fontFamily: theme.fontMedium,
                fontWeight: theme.isBoldSans ? '800' : '600',
                includeFontPadding: false,
              }}
            >
              {heroDisplay.unitLabel}
            </Text>
          ) : null}
        </View>

        {pinnedHero.note ? (
          <Text
            style={{
              fontSize: Math.round(12 * fontScale),
              color: dateColor,
              fontFamily: theme.fontRegular,
              marginBottom: 4,
              includeFontPadding: false,
            }}
            numberOfLines={1}
          >
            {pinnedHero.note}
          </Text>
        ) : null}

        <Text
          style={{
            fontSize: Math.round(11.5 * fontScale),
            color: dateColor,
            fontFamily: theme.fontRegular,
            letterSpacing: 0.3,
            includeFontPadding: false,
          }}
        >
          {t.targetDateLabel} ·{' '}
          {formatLocalizedDate(heroMetrics.effectiveDateStr, lang)}
        </Text>
      </View>
    );
  };

  const heroBgUri =
    pinnedHero?.cardBackgroundImageUri || pinnedHero?.backgroundImageUri;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      onScrollBeginDrag={() => {
        if (openDeleteId) setOpenDeleteId(null);
      }}
    >
      {/* Minimal Header */}
      <View style={styles.header}>
        <Text
          style={{
            fontSize: Math.round(22 * fontScale),
            color: theme.text,
            fontFamily: theme.fontBold,
            fontWeight: theme.isBoldSans ? '900' : '600',
            letterSpacing: 0.4,
            includeFontPadding: false,
          }}
        >
          {t.appName}
        </Text>
        <Pressable
          onPress={onAddEvent}
          hitSlop={10}
          style={[styles.addBtn, { backgroundColor: theme.btnSoftBg }]}
        >
          <Ionicons name="add" size={22} color={theme.btnSoftText} />
        </Pressable>
      </View>

      {/* Pinned Hero */}
      {pinnedHero && heroMetrics && selectedCat === 'all' ? (
        <SwipeableCard
          id={pinnedHero.id}
          isOpen={openDeleteId === pinnedHero.id}
          borderRadius={theme.isSharp ? 2 : 12}
          deleteLabel={t.delete}
          hapticsEnabled={hapticsEnabled}
          fontFamily={theme.fontMedium}
          fontSize={Math.round(14 * fontScale)}
          containerStyle={{
            marginBottom: 18,
            ...(theme.useSoftShadow
              ? {
                  shadowColor: '#000',
                  shadowOpacity: 0.04,
                  shadowRadius: 16,
                  shadowOffset: { width: 0, height: 6 },
                  elevation: 2,
                }
              : {}),
          }}
          onOpenChange={setOpenDeleteId}
          onPress={() => onSelectEvent(pinnedHero)}
          onDelete={() => {
            setOpenDeleteId(null);
            onDeleteEvent(pinnedHero.id);
          }}
        >
          <View
            style={[
              styles.heroBlock,
              {
                backgroundColor: theme.surface,
                borderRadius: theme.isSharp ? 2 : 12,
              },
            ]}
          >
            {heroBgUri ? (
              <ImageBackground
                source={{ uri: heroBgUri }}
                style={{ width: '100%' }}
                resizeMode="cover"
              >
                <View style={styles.heroScrim}>{renderHeroContent()}</View>
              </ImageBackground>
            ) : (
              renderHeroContent()
            )}
          </View>
        </SwipeableCard>
      ) : null}

      {/* Minimal Underline Category Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        nestedScrollEnabled
        contentContainerStyle={[
          styles.catBar,
          { borderBottomColor: theme.hairline },
        ]}
      >
        {(['all', ...CATEGORY_KEYS] as const).map((cat) => {
          const active = selectedCat === cat;
          const label =
            cat === 'all' ? t.allCategory : getCategoryLabel(cat, t);
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCat(cat)}
              style={[
                styles.catTab,
                active && {
                  borderBottomWidth: 2,
                  borderBottomColor: theme.accent,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: Math.round(13.5 * fontScale),
                  color: active ? theme.text : theme.textMuted,
                  fontFamily: active ? theme.fontBold : theme.fontRegular,
                  fontWeight: theme.isBoldSans
                    ? active
                      ? '800'
                      : '500'
                    : active
                    ? '600'
                    : '400',
                  includeFontPadding: false,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Slimmer Days-Matter List with Note Subtitle & Long-Press Swipe Delete */}
      {events.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text
            style={{
              fontSize: Math.round(14 * fontScale),
              color: theme.textMuted,
              fontFamily: theme.fontRegular,
              includeFontPadding: false,
            }}
          >
            {t.emptyCountdown}
          </Text>
        </View>
      ) : (
        <View style={styles.listWrap}>
          {listEvents.map((ev) => {
            const m = computeCountdown(ev);
            const display = formatCountdownDisplay(
              m.absDays,
              ev.displayUnit,
              lang,
              unitLabels
            );
            const { bg: unitBg, text: unitText } = getUnitColors(
              ev.displayUnit,
              m.isPast
            );
            const rowRadius = theme.useSoftShadow ? 10 : 0;

            return (
              <SwipeableCard
                key={ev.id}
                id={ev.id}
                isOpen={openDeleteId === ev.id}
                borderRadius={rowRadius}
                deleteLabel={t.delete}
                hapticsEnabled={hapticsEnabled}
                fontFamily={theme.fontMedium}
                fontSize={Math.round(13 * fontScale)}
                containerStyle={{
                  marginBottom: theme.useSoftShadow ? 7 : 0,
                  borderBottomWidth: theme.useSoftShadow
                    ? 0
                    : StyleSheet.hairlineWidth,
                  borderBottomColor: theme.hairline,
                  ...(theme.useSoftShadow
                    ? {
                        shadowColor: '#000',
                        shadowOpacity: 0.03,
                        shadowRadius: 8,
                        shadowOffset: { width: 0, height: 3 },
                        elevation: 1,
                      }
                    : {}),
                }}
                onOpenChange={setOpenDeleteId}
                onPress={() => onSelectEvent(ev)}
                onDelete={() => {
                  setOpenDeleteId(null);
                  onDeleteEvent(ev.id);
                }}
              >
                <View
                  style={[
                    styles.rowItem,
                    {
                      backgroundColor: theme.useSoftShadow
                        ? theme.surface
                        : theme.bg,
                      borderRadius: rowRadius,
                      paddingHorizontal: theme.useSoftShadow ? 14 : 2,
                    },
                  ]}
                >
                  <View style={styles.rowLeft}>
                    <View style={styles.rowTitleLine}>
                      <Text
                        style={{
                          fontSize: Math.round(15 * fontScale),
                          lineHeight: Math.round(20 * fontScale),
                          color: theme.text,
                          fontFamily: theme.fontMedium,
                          fontWeight: theme.isBoldSans ? '700' : '500',
                          flexShrink: 1,
                          includeFontPadding: false,
                        }}
                        numberOfLines={1}
                      >
                        {ev.title}
                      </Text>
                      {ev.reminderEnabled ? (
                        <Ionicons
                          name="notifications-outline"
                          size={12}
                          color={theme.accent}
                        />
                      ) : null}
                    </View>

                    {ev.note ? (
                      <Text
                        style={{
                          fontSize: Math.round(11.5 * fontScale),
                          lineHeight: Math.round(16 * fontScale),
                          color: theme.textSecondary,
                          fontFamily: theme.fontRegular,
                          includeFontPadding: false,
                        }}
                        numberOfLines={1}
                      >
                        {ev.note}
                      </Text>
                    ) : null}

                    <Text
                      style={{
                        fontSize: Math.round(11 * fontScale),
                        lineHeight: Math.round(15 * fontScale),
                        color: theme.textMuted,
                        fontFamily: theme.fontRegular,
                        includeFontPadding: false,
                      }}
                    >
                      {formatLocalizedDate(m.effectiveDateStr, lang)}
                    </Text>
                  </View>

                  <View style={styles.rowRight}>
                    {display.isCombined ? (
                      <View
                        style={[
                          styles.unitChip,
                          {
                            backgroundColor: unitBg,
                            borderRadius: theme.isSharp ? 2 : 6,
                            paddingHorizontal: 9,
                            paddingVertical: 4,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontSize: Math.round(13.5 * fontScale),
                            color: unitText,
                            fontFamily: theme.fontBold,
                            fontWeight: theme.isBoldSans ? '800' : '600',
                            fontVariant: ['tabular-nums'],
                            includeFontPadding: false,
                          }}
                        >
                          {display.value}
                        </Text>
                      </View>
                    ) : (
                      <>
                        <Text
                          style={{
                            fontSize: Math.round(21 * fontScale),
                            color: theme.text,
                            fontFamily: theme.fontBold,
                            fontWeight: theme.isBoldSans ? '800' : '600',
                            letterSpacing: -0.5,
                            fontVariant: ['tabular-nums'],
                            includeFontPadding: false,
                          }}
                        >
                          {display.value}
                        </Text>
                        <View
                          style={[
                            styles.unitChip,
                            {
                              backgroundColor: unitBg,
                              borderRadius: theme.isSharp ? 2 : 5,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              fontSize: Math.round(10.5 * fontScale),
                              color: unitText,
                              fontFamily: theme.fontMedium,
                              fontWeight: theme.isBoldSans ? '800' : '600',
                              includeFontPadding: false,
                            }}
                          >
                            {display.unitLabel}
                          </Text>
                        </View>
                      </>
                    )}
                  </View>
                </View>
              </SwipeableCard>
            );
          })}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 22,
    paddingTop: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swipeWrapper: {
    position: 'relative',
    overflow: 'hidden',
  },
  deleteUnderlay: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBlock: {
    overflow: 'hidden',
  },
  heroScrim: {
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  heroContent: {
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  heroTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroNumRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 10,
    marginBottom: 6,
  },
  catBar: {
    gap: 22,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: 10,
  },
  catTab: {
    paddingBottom: 8,
  },
  listWrap: {
    marginTop: 2,
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  rowLeft: {
    flex: 1,
    paddingRight: 14,
    gap: 2,
  },
  rowTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  unitChip: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    minWidth: 30,
    alignItems: 'center',
  },
  emptyWrap: {
    paddingVertical: 60,
    alignItems: 'center',
  },
});
