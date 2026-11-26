import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  AppSettings,
  Category,
  CountdownEvent,
  DisplayUnit,
  LayoutMode,
} from '../types';
import { hexToRgba, ResolvedTheme } from '../theme/presets';
import { computeCountdownMetrics, getYearProgress } from '../utils/dateEngine';
import { CountdownCard } from '../components/CountdownCard';

interface CountdownScreenProps {
  events: CountdownEvent[];
  categories: Category[];
  settings: AppSettings;
  theme: ResolvedTheme;
  now: Date;
  onSelectEvent: (event: CountdownEvent) => void;
  onAddEvent: () => void;
  onCycleEventUnit: (eventId: string) => void;
  onChangeLayout: (layout: LayoutMode) => void;
}

type FilterMode = 'all' | 'upcoming' | 'countup';

export const CountdownScreen: React.FC<CountdownScreenProps> = ({
  events,
  categories,
  settings,
  theme,
  now,
  onSelectEvent,
  onAddEvent,
  onCycleEventUnit,
  onChangeLayout,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  const categoryMap = useMemo(() => {
    const map: Record<string, Category> = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const yearProgress = useMemo(() => getYearProgress(now), [now]);

  const pinnedHero = useMemo(
    () => events.find((e) => e.pinned) || null,
    [events]
  );

  const filteredEvents = useMemo(() => {
    const list = events.filter((e) => {
      if (pinnedHero && e.id === pinnedHero.id && selectedCategoryId === 'all' && filterMode === 'all') {
        return false;
      }
      if (selectedCategoryId !== 'all' && e.categoryId !== selectedCategoryId) {
        return false;
      }
      if (filterMode === 'upcoming' && e.mode !== 'countdown') return false;
      if (filterMode === 'countup' && e.mode !== 'countup') return false;
      return true;
    });

    return list.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      const ma = computeCountdownMetrics(a, now);
      const mb = computeCountdownMetrics(b, now);
      return ma.absDays - mb.absDays;
    });
  }, [events, pinnedHero, selectedCategoryId, filterMode, now]);

  const nextLayout = (): LayoutMode => {
    if (settings.layoutMode === 'cards') return 'grid';
    if (settings.layoutMode === 'grid') return 'timeline';
    return 'cards';
  };

  const layoutIcon =
    settings.layoutMode === 'cards'
      ? 'albums-outline'
      : settings.layoutMode === 'grid'
      ? 'grid-outline'
      : 'git-commit-outline';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.brandKicker, { color: theme.accent }]}>
            COUNT US DOWN
          </Text>
          <Text
            style={[
              styles.headerTitle,
              { color: theme.text, fontFamily: theme.headingFont },
            ]}
          >
            {settings.userDisplayName || '我的倒數日'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => onChangeLayout(nextLayout())}
            style={[
              styles.iconBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Ionicons name={layoutIcon} size={18} color={theme.textSecondary} />
          </Pressable>
          <Pressable
            onPress={onAddEvent}
            style={[
              styles.addPill,
              {
                backgroundColor: theme.accent,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addPillText}>新增</Text>
          </Pressable>
        </View>
      </View>

      {/* Year Progress Strip */}
      {settings.showYearProgress ? (
        <View
          style={[
            styles.yearCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderRadius: theme.radiusMd,
            },
          ]}
        >
          <View style={styles.yearTopRow}>
            <Text style={[styles.yearLabel, { color: theme.textSecondary }]}>
              {yearProgress.year} 年度進度
            </Text>
            <Text
              style={[
                styles.yearStats,
                {
                  color: theme.text,
                  fontFamily: theme.numeralFont,
                  fontVariant: ['tabular-nums'],
                },
              ]}
            >
              {yearProgress.percent}% · 剩 {yearProgress.remainingDays} 天
            </Text>
          </View>
          <View
            style={[
              styles.yearTrack,
              { backgroundColor: hexToRgba(theme.accent, 0.16) },
            ]}
          >
            <View
              style={[
                styles.yearFill,
                {
                  width: `${yearProgress.percent}%`,
                  backgroundColor: theme.accent,
                },
              ]}
            />
          </View>
        </View>
      ) : null}

      {/* Pinned Hero Card */}
      {pinnedHero && selectedCategoryId === 'all' && filterMode === 'all' ? (
        <CountdownCard
          event={pinnedHero}
          category={categoryMap[pinnedHero.categoryId]}
          theme={theme}
          now={now}
          variant="hero"
          showLiveSeconds={settings.showLiveSeconds}
          onPress={() => onSelectEvent(pinnedHero)}
          onCycleUnit={() => onCycleEventUnit(pinnedHero.id)}
        />
      ) : null}

      {/* Category Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <Pressable
          onPress={() => setSelectedCategoryId('all')}
          style={[
            styles.filterPill,
            {
              backgroundColor:
                selectedCategoryId === 'all' ? theme.accent : theme.surface,
              borderColor:
                selectedCategoryId === 'all' ? theme.accent : theme.border,
              borderRadius: theme.radiusPill,
            },
          ]}
        >
          <Text
            style={[
              styles.filterPillText,
              {
                color:
                  selectedCategoryId === 'all' ? '#FFFFFF' : theme.textSecondary,
              },
            ]}
          >
            全部 ({events.length})
          </Text>
        </Pressable>

        {categories.map((cat) => {
          const active = selectedCategoryId === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => setSelectedCategoryId(cat.id)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active
                    ? hexToRgba(cat.color, 0.2)
                    : theme.surface,
                  borderColor: active ? cat.color : theme.border,
                  borderRadius: theme.radiusPill,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterPillText,
                  { color: active ? cat.color : theme.textSecondary },
                ]}
              >
                {cat.emoji} {cat.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Mode Sub-filter */}
      <View style={styles.subHeaderRow}>
        <View style={styles.subFilterGroup}>
          {(
            [
              { id: 'all', label: '全部模式' },
              { id: 'upcoming', label: '倒數日' },
              { id: 'countup', label: '正數日' },
            ] as const
          ).map((m) => {
            const active = filterMode === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => setFilterMode(m.id)}
                style={[
                  styles.miniPill,
                  {
                    backgroundColor: active ? theme.accentSoft : 'transparent',
                    borderRadius: theme.radiusPill,
                  },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: active ? '700' : '500',
                    color: active ? theme.accent : theme.textMuted,
                  }}
                >
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={{ fontSize: 11, color: theme.textMuted }}>
          {filteredEvents.length} 項
        </Text>
      </View>

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderRadius: theme.radiusMd,
            },
          ]}
        >
          <Ionicons name="calendar-outline" size={28} color={theme.textMuted} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            這個分類目前還沒有事件
          </Text>
          <Pressable
            onPress={onAddEvent}
            style={[
              styles.emptyBtn,
              {
                backgroundColor: theme.accentSoft,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Text style={{ color: theme.accent, fontWeight: '700', fontSize: 13 }}>
              + 新增第一個倒數日
            </Text>
          </Pressable>
        </View>
      ) : settings.layoutMode === 'grid' ? (
        <View style={styles.gridContainer}>
          {filteredEvents.map((ev) => (
            <CountdownCard
              key={ev.id}
              event={ev}
              category={categoryMap[ev.categoryId]}
              theme={theme}
              now={now}
              variant="grid"
              onPress={() => onSelectEvent(ev)}
            />
          ))}
        </View>
      ) : (
        <View style={{ gap: settings.layoutMode === 'timeline' ? 0 : 12 }}>
          {filteredEvents.map((ev) => (
            <CountdownCard
              key={ev.id}
              event={ev}
              category={categoryMap[ev.categoryId]}
              theme={theme}
              now={now}
              variant={settings.layoutMode}
              onPress={() => onSelectEvent(ev)}
            />
          ))}
        </View>
      )}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
};

export const UNIT_CYCLE_ORDER: DisplayUnit[] = [
  'days',
  'workdays',
  'weeks',
  'months',
  'percent',
  'hms',
];

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    paddingTop: 12,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandKicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  addPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    height: 38,
  },
  addPillText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  yearCard: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    gap: 7,
  },
  yearTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  yearLabel: { fontSize: 12, fontWeight: '600' },
  yearStats: { fontSize: 12, fontWeight: '700' },
  yearTrack: {
    height: 5,
    borderRadius: 99,
    overflow: 'hidden',
  },
  yearFill: {
    height: '100%',
    borderRadius: 99,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  filterPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  subHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: -2,
  },
  subFilterGroup: {
    flexDirection: 'row',
    gap: 4,
  },
  miniPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  emptyBox: {
    padding: 32,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
  },
  emptyText: { fontSize: 14 },
  emptyBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginTop: 4,
  },
});
