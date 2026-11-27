import React, { useMemo, useState } from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CountdownEvent, LanguageCode } from '../types';
import { MinimalTheme } from '../theme/styles';
import {
  formatLocalizedDate,
  getCategoryLabel,
  Translations,
} from '../i18n/translations';
import { CATEGORY_KEYS } from '../data/seedData';
import { computeCountdown } from '../utils/dateEngine';

interface CountdownScreenProps {
  events: CountdownEvent[];
  theme: MinimalTheme;
  fontScale: number;
  t: Translations;
  lang: LanguageCode;
  onSelectEvent: (event: CountdownEvent) => void;
  onAddEvent: () => void;
}

export const CountdownScreen: React.FC<CountdownScreenProps> = ({
  events,
  theme,
  fontScale,
  t,
  lang,
  onSelectEvent,
  onAddEvent,
}) => {
  const [selectedCat, setSelectedCat] = useState<string>('all');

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

  const heroMetrics = pinnedHero ? computeCountdown(pinnedHero) : null;

  const renderHeroContent = () => {
    if (!pinnedHero || !heroMetrics) return null;
    const hasPhoto = Boolean(
      pinnedHero.cardBackgroundImageUri || pinnedHero.backgroundImageUri
    );
    const titleColor = hasPhoto ? '#FFFFFF' : theme.textSecondary;
    const numColor = pinnedHero.textColor || (hasPhoto ? '#FFFFFF' : theme.text);
    const dateColor = hasPhoto ? 'rgba(255,255,255,0.84)' : theme.textMuted;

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
              fontSize: Math.round(58 * fontScale),
              lineHeight: Math.round(64 * fontScale),
              color: numColor,
              fontFamily: theme.fontBold,
              fontWeight: theme.isBoldSans ? '900' : '700',
              letterSpacing: -2,
              fontVariant: ['tabular-nums'],
              includeFontPadding: false,
            }}
          >
            {heroMetrics.absDays}
          </Text>
          <Text
            style={{
              fontSize: Math.round(14 * fontScale),
              color: pinnedHero.textColor || (hasPhoto ? '#FFFFFF' : theme.accent),
              fontFamily: theme.fontMedium,
              fontWeight: theme.isBoldSans ? '800' : '600',
              includeFontPadding: false,
            }}
          >
            {heroMetrics.absDays === 1 ? t.dayUnit : t.daysUnit}
          </Text>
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
        <Pressable
          onPress={() => onSelectEvent(pinnedHero)}
          style={({ pressed }) => [
            styles.heroBlock,
            {
              backgroundColor: theme.surface,
              borderRadius: theme.isSharp ? 2 : 12,
              opacity: pressed ? 0.92 : 1,
              ...(theme.useSoftShadow
                ? {
                    shadowColor: '#000',
                    shadowOpacity: 0.04,
                    shadowRadius: 16,
                    shadowOffset: { width: 0, height: 6 },
                    elevation: 2,
                  }
                : {}),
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
        </Pressable>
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

      {/* Slimmer Days-Matter List with Note Subtitle */}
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
            const unitBg = m.isPast ? theme.countupBg : theme.badgeBg;
            const unitText = m.isPast ? theme.countupText : theme.badgeText;

            return (
              <Pressable
                key={ev.id}
                onPress={() => onSelectEvent(ev)}
                style={({ pressed }) => [
                  styles.rowItem,
                  {
                    backgroundColor: theme.useSoftShadow
                      ? theme.surface
                      : 'transparent',
                    borderBottomWidth: theme.useSoftShadow
                      ? 0
                      : StyleSheet.hairlineWidth,
                    borderBottomColor: theme.hairline,
                    borderRadius: theme.useSoftShadow ? 10 : 0,
                    marginBottom: theme.useSoftShadow ? 7 : 0,
                    paddingHorizontal: theme.useSoftShadow ? 14 : 2,
                    opacity: pressed ? 0.72 : 1,
                    ...(theme.useSoftShadow
                      ? {
                          shadowColor: '#000',
                          shadowOpacity: 0.03,
                          shadowRadius: 8,
                          shadowOffset: { width: 0, height: 3 },
                          elevation: 1,
                        }
                      : {}),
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
                    {m.absDays}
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
                      {m.absDays === 1 ? t.dayUnit : t.daysUnit}
                    </Text>
                  </View>
                </View>
              </Pressable>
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
  heroBlock: {
    overflow: 'hidden',
    marginBottom: 18,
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
