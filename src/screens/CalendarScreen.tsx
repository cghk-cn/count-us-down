import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppSettings, CountdownEvent, DailyNote } from '../types';
import { hexToRgba, MOOD_META, ResolvedTheme } from '../theme/presets';
import {
  formatReadableDate,
  formatYMD,
  getEffectiveTargetDate,
  getMonthCalendarGrid,
  todayYMD,
} from '../utils/dateEngine';

interface CalendarScreenProps {
  events: CountdownEvent[];
  notes: DailyNote[];
  settings: AppSettings;
  theme: ResolvedTheme;
  onSelectEvent: (event: CountdownEvent) => void;
  onSelectNote: (note: DailyNote) => void;
  onAddEventForDate: (ymd: string) => void;
  onAddNoteForDate: (ymd: string) => void;
}

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  events,
  notes,
  settings,
  theme,
  onSelectEvent,
  onSelectNote,
  onAddEventForDate,
  onAddNoteForDate,
}) => {
  const now = new Date();
  const todayStr = todayYMD(now);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedYMD, setSelectedYMD] = useState(todayStr);

  const cells = useMemo(
    () =>
      getMonthCalendarGrid(
        viewYear,
        viewMonth,
        settings.weekStartsOnMonday,
        todayStr
      ),
    [viewYear, viewMonth, settings.weekStartsOnMonday, todayStr]
  );

  const eventDates = useMemo(() => {
    const map: Record<string, CountdownEvent[]> = {};
    events.forEach((e) => {
      const eff = formatYMD(getEffectiveTargetDate(e, now));
      const keys = Array.from(new Set([e.targetDate, eff]));
      keys.forEach((k) => {
        if (!map[k]) map[k] = [];
        map[k].push(e);
      });
    });
    return map;
  }, [events]);

  const noteDates = useMemo(() => {
    const map: Record<string, DailyNote[]> = {};
    notes.forEach((n) => {
      if (!map[n.date]) map[n.date] = [];
      map[n.date].push(n);
    });
    return map;
  }, [notes]);

  const selectedEvents = eventDates[selectedYMD] || [];
  const selectedNotes = noteDates[selectedYMD] || [];

  const goMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const weekdayHeaders = settings.weekStartsOnMonday
    ? ['一', '二', '三', '四', '五', '六', '日']
    : ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.kicker, { color: theme.accent }]}>
            LIFE CALENDAR
          </Text>
          <Text
            style={[
              styles.headerTitle,
              { color: theme.text, fontFamily: theme.headingFont },
            ]}
          >
            {viewYear} 年 {viewMonth + 1} 月
          </Text>
        </View>
        <View style={styles.navGroup}>
          <Pressable
            onPress={() => {
              setViewYear(now.getFullYear());
              setViewMonth(now.getMonth());
              setSelectedYMD(todayStr);
            }}
            style={[
              styles.todayBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Text style={{ color: theme.accent, fontSize: 12, fontWeight: '700' }}>
              今天
            </Text>
          </Pressable>
          <Pressable
            onPress={() => goMonth(-1)}
            style={[
              styles.navBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Ionicons name="chevron-back" size={16} color={theme.text} />
          </Pressable>
          <Pressable
            onPress={() => goMonth(1)}
            style={[
              styles.navBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Ionicons name="chevron-forward" size={16} color={theme.text} />
          </Pressable>
        </View>
      </View>

      {/* Month Grid Card */}
      <View
        style={[
          styles.calendarCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: theme.radiusLg,
          },
        ]}
      >
        <View style={styles.weekRow}>
          {weekdayHeaders.map((w) => (
            <Text key={w} style={[styles.weekCell, { color: theme.textMuted }]}>
              {w}
            </Text>
          ))}
        </View>

        <View style={styles.daysGrid}>
          {cells.map((cell) => {
            const isSelected = cell.ymd === selectedYMD;
            const hasEvent = Boolean(eventDates[cell.ymd]?.length);
            const hasNote = Boolean(noteDates[cell.ymd]?.length);

            return (
              <Pressable
                key={cell.ymd}
                onPress={() => setSelectedYMD(cell.ymd)}
                style={[
                  styles.dayCell,
                  {
                    backgroundColor: isSelected
                      ? theme.accent
                      : cell.isToday
                      ? theme.accentSoft
                      : 'transparent',
                    borderRadius: theme.radiusSm,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    {
                      color: isSelected
                        ? '#FFFFFF'
                        : !cell.inCurrentMonth
                        ? theme.textMuted
                        : cell.isToday
                        ? theme.accent
                        : theme.text,
                      opacity: cell.inCurrentMonth ? 1 : 0.38,
                      fontFamily: theme.numeralFont,
                    },
                  ]}
                >
                  {cell.day}
                </Text>
                <View style={styles.dotRow}>
                  {hasEvent ? (
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: isSelected ? '#FFFFFF' : theme.accent,
                        },
                      ]}
                    />
                  ) : null}
                  {hasNote ? (
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: isSelected ? '#FFFFFF' : theme.success,
                        },
                      ]}
                    />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: theme.accent }]} />
            <Text style={{ fontSize: 11, color: theme.textMuted }}>倒數／紀念日</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: theme.success }]} />
            <Text style={{ fontSize: 11, color: theme.textMuted }}>每日便條</Text>
          </View>
        </View>
      </View>

      {/* Selected Day Agenda */}
      <View style={styles.agendaHeader}>
        <Text style={[styles.agendaDate, { color: theme.text }]}>
          {formatReadableDate(selectedYMD)}
        </Text>
        <View style={styles.quickAddRow}>
          <Pressable
            onPress={() => onAddEventForDate(selectedYMD)}
            style={[
              styles.smallAction,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: theme.accent }}>
              + 倒數
            </Text>
          </Pressable>
          <Pressable
            onPress={() => onAddNoteForDate(selectedYMD)}
            style={[
              styles.smallAction,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: theme.success }}>
              + 便條
            </Text>
          </Pressable>
        </View>
      </View>

      {selectedEvents.length === 0 && selectedNotes.length === 0 ? (
        <View
          style={[
            styles.emptyAgenda,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderRadius: theme.radiusMd,
            },
          ]}
        >
          <Text style={{ color: theme.textMuted, fontSize: 13 }}>
            這一天目前沒有安排倒數事件或便條。
          </Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {selectedEvents.map((ev) => (
            <Pressable
              key={ev.id}
              onPress={() => onSelectEvent(ev)}
              style={[
                styles.agendaItem,
                {
                  backgroundColor: theme.card,
                  borderColor: hexToRgba(ev.accentColor || theme.accent, 0.35),
                  borderRadius: theme.radiusMd,
                },
              ]}
            >
              <Text style={{ fontSize: 18 }}>{ev.emoji || '🎯'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}>
                  {ev.title}
                </Text>
                <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                  {ev.mode === 'countup' ? '正數日 / 紀念日' : '倒數事件'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
            </Pressable>
          ))}

          {selectedNotes.map((note) => {
            const mood = MOOD_META[note.mood] || MOOD_META.focused;
            return (
              <Pressable
                key={note.id}
                onPress={() => onSelectNote(note)}
                style={[
                  styles.agendaItem,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                    borderRadius: theme.radiusMd,
                  },
                ]}
              >
                <Text style={{ fontSize: 18 }}>{mood.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ color: theme.text, fontWeight: '700', fontSize: 14 }}
                  >
                    {note.title}
                  </Text>
                  {note.content ? (
                    <Text
                      style={{ color: theme.textSecondary, fontSize: 12 }}
                      numberOfLines={1}
                    >
                      {note.content}
                    </Text>
                  ) : null}
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={theme.textMuted}
                />
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingHorizontal: 18, paddingTop: 12, gap: 14 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 2,
  },
  headerTitle: { fontSize: 23, fontWeight: '800' },
  navGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  todayBtn: {
    paddingHorizontal: 12,
    height: 34,
    justifyContent: 'center',
    borderWidth: 1,
  },
  navBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  calendarCard: {
    padding: 14,
    borderWidth: 1,
    gap: 10,
  },
  weekRow: { flexDirection: 'row' },
  weekCell: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dayText: { fontSize: 13, fontWeight: '700' },
  dotRow: { flexDirection: 'row', gap: 3, height: 5 },
  dot: { width: 5, height: 5, borderRadius: 99 },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 14,
    paddingTop: 4,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  agendaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  agendaDate: { fontSize: 14, fontWeight: '700' },
  quickAddRow: { flexDirection: 'row', gap: 6 },
  smallAction: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderWidth: 1,
  },
  emptyAgenda: {
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
  },
  agendaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderWidth: 1,
  },
});
