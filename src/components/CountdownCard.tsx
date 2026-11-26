import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import {
  Category,
  CountdownEvent,
  DisplayUnit,
  LayoutMode,
} from '../types';
import {
  CARD_GRADIENTS,
  hexToRgba,
  ResolvedTheme,
} from '../theme/presets';
import {
  computeCountdownMetrics,
  formatShortDate,
  pad2,
} from '../utils/dateEngine';

interface CountdownCardProps {
  event: CountdownEvent;
  category?: Category;
  theme: ResolvedTheme;
  now: Date;
  variant: 'hero' | LayoutMode;
  showLiveSeconds?: boolean;
  onPress: () => void;
  onCycleUnit?: () => void;
}

const UNIT_LABEL: Record<DisplayUnit, string> = {
  days: '天數',
  workdays: '工作日',
  weeks: '週+天',
  months: '月+天',
  percent: '進度%',
  hms: '時分秒',
};

export const CountdownCard: React.FC<CountdownCardProps> = ({
  event,
  category,
  theme,
  now,
  variant,
  showLiveSeconds = true,
  onPress,
  onCycleUnit,
}) => {
  const metrics = computeCountdownMetrics(event, now);
  const accent = event.accentColor || category?.color || theme.accent;
  const gradientPreset = CARD_GRADIENTS.find((g) => g.id === event.gradientId);
  const useGradient =
    event.cardStyle === 'gradient' &&
    gradientPreset &&
    gradientPreset.id !== 'none' &&
    theme.isDark;
  const isOutline = event.cardStyle === 'outline';
  const isFlip = event.cardStyle === 'flip';

  const doneMilestones = event.milestones.filter((m) => m.done).length;
  const totalMilestones = event.milestones.length;

  const containerStyle = [
    styles.baseCard,
    {
      backgroundColor: isOutline ? 'transparent' : theme.card,
      borderColor: isOutline ? hexToRgba(accent, 0.55) : theme.border,
      borderWidth: isOutline ? 1.5 : 1,
      borderRadius: variant === 'hero' ? theme.radiusLg : theme.radiusMd,
    },
  ];

  const renderWrapper = (children: React.ReactNode) => {
    if (useGradient && gradientPreset) {
      return (
        <LinearGradient
          colors={gradientPreset.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={containerStyle}
        >
          {children}
        </LinearGradient>
      );
    }
    return <View style={containerStyle}>{children}</View>;
  };

  if (variant === 'hero') {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1 }]}
      >
        {renderWrapper(
          <View style={styles.heroInner}>
            <View style={styles.heroTopRow}>
              <View style={styles.rowCenter}>
                <View
                  style={[
                    styles.pillBadge,
                    {
                      backgroundColor: hexToRgba(accent, 0.16),
                      borderRadius: theme.radiusPill,
                    },
                  ]}
                >
                  <Ionicons name="pin" size={11} color={accent} />
                  <Text style={[styles.pillText, { color: accent }]}>
                    置頂焦點
                  </Text>
                </View>
                {category ? (
                  <View
                    style={[
                      styles.pillBadge,
                      {
                        backgroundColor: theme.surface,
                        borderRadius: theme.radiusPill,
                        borderWidth: 1,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <Text style={[styles.pillText, { color: theme.textSecondary }]}>
                      {category.emoji} {category.name}
                    </Text>
                  </View>
                ) : null}
              </View>

              {onCycleUnit ? (
                <Pressable
                  onPress={onCycleUnit}
                  hitSlop={8}
                  style={[
                    styles.unitSwitchBtn,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                      borderRadius: theme.radiusPill,
                    },
                  ]}
                >
                  <Ionicons
                    name="swap-horizontal"
                    size={12}
                    color={theme.textSecondary}
                  />
                  <Text style={[styles.unitSwitchText, { color: theme.textSecondary }]}>
                    {UNIT_LABEL[event.displayUnit]}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.heroMainRow}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text
                  style={[
                    styles.heroTitle,
                    { color: theme.text, fontFamily: theme.headingFont },
                  ]}
                  numberOfLines={2}
                >
                  {event.emoji ? `${event.emoji} ` : ''}
                  {event.title}
                </Text>
                {event.subtitle ? (
                  <Text
                    style={[styles.heroSubtitle, { color: theme.textSecondary }]}
                    numberOfLines={1}
                  >
                    {event.subtitle}
                  </Text>
                ) : null}
                <Text style={[styles.heroDate, { color: theme.textMuted }]}>
                  {metrics.effectiveDateStr}
                  {event.repeat !== 'none'
                    ? ` · ${
                        event.repeat === 'yearly'
                          ? '每年重複'
                          : event.repeat === 'monthly'
                          ? '每月重複'
                          : '每週重複'
                      }`
                    : ''}
                </Text>
              </View>

              <View style={styles.heroRight}>
                <Text style={[styles.statusMini, { color: accent }]}>
                  {metrics.statusLabel}
                </Text>
                <View
                  style={[
                    isFlip && styles.flipBox,
                    isFlip && {
                      backgroundColor: theme.bg,
                      borderColor: theme.borderStrong,
                      borderRadius: theme.radiusSm,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.heroNumber,
                      {
                        color: theme.text,
                        fontFamily: theme.numeralFont,
                        fontVariant: ['tabular-nums'],
                      },
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {metrics.primaryValue}
                  </Text>
                </View>
                {metrics.primaryUnit ? (
                  <Text style={[styles.heroUnit, { color: theme.textSecondary }]}>
                    {metrics.primaryUnit}
                  </Text>
                ) : null}
              </View>
            </View>

            {showLiveSeconds && event.displayUnit !== 'hms' ? (
              <View
                style={[
                  styles.liveTickerRow,
                  {
                    backgroundColor: hexToRgba(theme.bg, theme.isDark ? 0.45 : 0.65),
                    borderColor: theme.border,
                    borderRadius: theme.radiusSm,
                  },
                ]}
              >
                <Text style={[styles.tickerLabel, { color: theme.textMuted }]}>
                  即時倒數
                </Text>
                <Text
                  style={[
                    styles.tickerValue,
                    {
                      color: theme.text,
                      fontFamily: theme.numeralFont,
                      fontVariant: ['tabular-nums'],
                    },
                  ]}
                >
                  {pad2(metrics.hours)}:{pad2(metrics.minutes)}:{pad2(metrics.seconds)}
                </Text>
                <Text style={[styles.tickerMeta, { color: theme.textSecondary }]}>
                  工作日 {metrics.workdays} 天
                </Text>
              </View>
            ) : null}

            {metrics.progressPercent !== null ? (
              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <Text style={[styles.progressLabel, { color: theme.textMuted }]}>
                    時間進度
                  </Text>
                  <Text
                    style={[
                      styles.progressPct,
                      {
                        color: accent,
                        fontFamily: theme.numeralFont,
                        fontVariant: ['tabular-nums'],
                      },
                    ]}
                  >
                    {metrics.progressPercent}%
                  </Text>
                </View>
                <View
                  style={[
                    styles.progressTrack,
                    { backgroundColor: hexToRgba(accent, 0.16) },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${metrics.progressPercent}%`,
                        backgroundColor: accent,
                      },
                    ]}
                  />
                </View>
              </View>
            ) : null}

            {totalMilestones > 0 ? (
              <View style={styles.milestoneFooter}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={14}
                  color={theme.textSecondary}
                />
                <Text style={[styles.milestoneText, { color: theme.textSecondary }]}>
                  階段里程碑 {doneMilestones} / {totalMilestones} 已完成
                </Text>
              </View>
            ) : null}
          </View>
        )}
      </Pressable>
    );
  }

  if (variant === 'grid') {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.gridWrap, { opacity: pressed ? 0.9 : 1 }]}
      >
        {renderWrapper(
          <View style={styles.gridInner}>
            <View style={styles.gridHeader}>
              <Text style={styles.gridEmoji}>{event.emoji || '🗓️'}</Text>
              <View style={[styles.accentDot, { backgroundColor: accent }]} />
            </View>
            <Text
              style={[styles.gridTitle, { color: theme.text }]}
              numberOfLines={2}
            >
              {event.title}
            </Text>
            <View style={{ flex: 1 }} />
            <Text style={[styles.gridStatus, { color: accent }]}>
              {metrics.statusLabel}
            </Text>
            <View style={styles.gridNumRow}>
              <Text
                style={[
                  styles.gridNumber,
                  {
                    color: theme.text,
                    fontFamily: theme.numeralFont,
                    fontVariant: ['tabular-nums'],
                  },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {metrics.primaryValue}
              </Text>
              {metrics.primaryUnit ? (
                <Text style={[styles.gridUnit, { color: theme.textSecondary }]}>
                  {metrics.primaryUnit}
                </Text>
              ) : null}
            </View>
            <Text style={[styles.gridDate, { color: theme.textMuted }]}>
              {formatShortDate(metrics.effectiveDateStr)}
            </Text>
          </View>
        )}
      </Pressable>
    );
  }

  if (variant === 'timeline') {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.timelineRow, { opacity: pressed ? 0.88 : 1 }]}
      >
        <View style={styles.timelineRail}>
          <View
            style={[
              styles.timelineDot,
              { backgroundColor: accent, borderColor: theme.bg },
            ]}
          />
          <View style={[styles.timelineLine, { backgroundColor: theme.border }]} />
        </View>
        <View
          style={[
            styles.timelineCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              borderRadius: theme.radiusMd,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.timelineDate, { color: accent }]}>
              {metrics.effectiveDateStr}
            </Text>
            <Text
              style={[styles.cardTitle, { color: theme.text }]}
              numberOfLines={1}
            >
              {event.emoji ? `${event.emoji} ` : ''}
              {event.title}
            </Text>
          </View>
          <View style={styles.timelineRight}>
            <Text style={[styles.timelineStatus, { color: theme.textMuted }]}>
              {metrics.statusLabel}
            </Text>
            <Text
              style={[
                styles.timelineNum,
                {
                  color: theme.text,
                  fontFamily: theme.numeralFont,
                  fontVariant: ['tabular-nums'],
                },
              ]}
            >
              {metrics.primaryValue}
              {metrics.primaryUnit ? ` ${metrics.primaryUnit}` : ''}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }

  // Default 'cards' variant
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1 }]}
    >
      {renderWrapper(
        <View style={styles.cardInner}>
          <View style={[styles.leftAccentBar, { backgroundColor: accent }]} />
          <View style={styles.cardBody}>
            <View style={styles.cardTopMeta}>
              <Text style={[styles.cardCategory, { color: theme.textSecondary }]}>
                {category ? `${category.emoji} ${category.name}` : '未分類'}
                {event.repeat !== 'none' ? ' · 循環' : ''}
              </Text>
              <Text style={[styles.cardDate, { color: theme.textMuted }]}>
                {metrics.effectiveDateStr}
              </Text>
            </View>

            <View style={styles.cardMainRow}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text
                  style={[
                    styles.cardTitle,
                    { color: theme.text, fontFamily: theme.headingFont },
                  ]}
                  numberOfLines={1}
                >
                  {event.emoji ? `${event.emoji} ` : ''}
                  {event.title}
                </Text>
                {event.subtitle ? (
                  <Text
                    style={[styles.cardSubtitle, { color: theme.textSecondary }]}
                    numberOfLines={1}
                  >
                    {event.subtitle}
                  </Text>
                ) : null}
              </View>

              <View style={styles.cardRightNum}>
                <Text style={[styles.cardStatusLabel, { color: accent }]}>
                  {metrics.statusLabel}
                </Text>
                <View style={styles.cardNumInline}>
                  <Text
                    style={[
                      styles.cardNumber,
                      {
                        color: theme.text,
                        fontFamily: theme.numeralFont,
                        fontVariant: ['tabular-nums'],
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {metrics.primaryValue}
                  </Text>
                  {metrics.primaryUnit ? (
                    <Text style={[styles.cardUnit, { color: theme.textSecondary }]}>
                      {metrics.primaryUnit}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>

            {metrics.progressPercent !== null || totalMilestones > 0 ? (
              <View style={styles.cardFooterRow}>
                {metrics.progressPercent !== null ? (
                  <View style={styles.miniProgressWrap}>
                    <View
                      style={[
                        styles.miniTrack,
                        { backgroundColor: hexToRgba(accent, 0.16) },
                      ]}
                    >
                      <View
                        style={[
                          styles.miniFill,
                          {
                            width: `${metrics.progressPercent}%`,
                            backgroundColor: accent,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.miniMetaText, { color: theme.textMuted }]}>
                      {metrics.progressPercent}%
                    </Text>
                  </View>
                ) : (
                  <View style={{ flex: 1 }} />
                )}

                {totalMilestones > 0 ? (
                  <Text style={[styles.miniMetaText, { color: theme.textSecondary }]}>
                    ✓ {doneMilestones}/{totalMilestones}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  baseCard: {
    overflow: 'hidden',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroInner: {
    padding: 18,
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  unitSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
  },
  unitSwitchText: {
    fontSize: 11,
    fontWeight: '600',
  },
  heroMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  heroDate: {
    fontSize: 12,
    marginTop: 6,
  },
  heroRight: {
    alignItems: 'flex-end',
    minWidth: 96,
  },
  statusMini: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
  flipBox: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
  },
  heroNumber: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1,
  },
  heroUnit: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
  liveTickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  tickerLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  tickerValue: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1,
  },
  tickerMeta: {
    fontSize: 11,
    fontWeight: '600',
  },
  progressSection: {
    gap: 6,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  progressPct: {
    fontSize: 11,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
  },
  milestoneFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  milestoneText: {
    fontSize: 12,
    fontWeight: '500',
  },
  // Standard card
  cardInner: {
    flexDirection: 'row',
  },
  leftAccentBar: {
    width: 4,
  },
  cardBody: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 8,
  },
  cardTopMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardCategory: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardDate: {
    fontSize: 11,
  },
  cardMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardSubtitle: {
    fontSize: 12,
    marginTop: 3,
  },
  cardRightNum: {
    alignItems: 'flex-end',
  },
  cardStatusLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  cardNumInline: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  cardNumber: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  cardUnit: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 2,
  },
  miniProgressWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniTrack: {
    flex: 1,
    height: 4,
    borderRadius: 99,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: 99,
  },
  miniMetaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  // Grid
  gridWrap: {
    width: '48.3%',
  },
  gridInner: {
    padding: 14,
    minHeight: 152,
  },
  gridHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  gridEmoji: {
    fontSize: 22,
  },
  accentDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
  },
  gridTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  gridStatus: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 8,
  },
  gridNumRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  gridNumber: {
    fontSize: 26,
    fontWeight: '800',
  },
  gridUnit: {
    fontSize: 11,
    fontWeight: '600',
  },
  gridDate: {
    fontSize: 11,
    marginTop: 3,
  },
  // Timeline
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },
  timelineRail: {
    width: 18,
    alignItems: 'center',
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 99,
    borderWidth: 2,
    marginTop: 18,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 4,
  },
  timelineCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  timelineDate: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 3,
  },
  timelineRight: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },
  timelineStatus: {
    fontSize: 10,
    fontWeight: '600',
  },
  timelineNum: {
    fontSize: 18,
    fontWeight: '800',
  },
});
