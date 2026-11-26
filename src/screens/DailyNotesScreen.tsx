import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppSettings, CountdownEvent, DailyNote } from '../types';
import { hexToRgba, MOOD_META, ResolvedTheme } from '../theme/presets';
import {
  addDays,
  formatYMD,
  getDailyPrompt,
  getEffectiveTargetDate,
  todayYMD,
} from '../utils/dateEngine';

interface DailyNotesScreenProps {
  notes: DailyNote[];
  events: CountdownEvent[];
  settings: AppSettings;
  theme: ResolvedTheme;
  onAddNote: (dateYMD: string) => void;
  onQuickCreateNote: (dateYMD: string, text: string) => void;
  onEditNote: (note: DailyNote) => void;
  onToggleChecklistItem: (noteId: string, itemId: string) => void;
}

export const DailyNotesScreen: React.FC<DailyNotesScreenProps> = ({
  notes,
  events,
  settings,
  theme,
  onAddNote,
  onQuickCreateNote,
  onEditNote,
  onToggleChecklistItem,
}) => {
  const todayStr = todayYMD();
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [showAllDates, setShowAllDates] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [quickInput, setQuickInput] = useState<string>('');

  // Build 7-day strip: 4 days ago .. today .. +2 days ahead
  const dateStrip = useMemo(() => {
    const base = new Date();
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(base, i - 4);
      const ymd = formatYMD(d);
      return {
        ymd,
        dayNum: d.getDate(),
        dow: weekdays[d.getDay()],
        isToday: ymd === todayStr,
      };
    });
  }, [todayStr]);

  const datesWithNotes = useMemo(() => {
    const set = new Set<string>();
    notes.forEach((n) => set.add(n.date));
    return set;
  }, [notes]);

  const eventsOnSelectedDate = useMemo(() => {
    if (showAllDates) return [];
    const now = new Date();
    return events.filter((e) => {
      const eff = formatYMD(getEffectiveTargetDate(e, now));
      return eff === selectedDate || e.targetDate === selectedDate;
    });
  }, [events, selectedDate, showAllDates]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes
      .filter((n) => {
        if (!showAllDates && !q && n.date !== selectedDate) return false;
        if (q) {
          const hay =
            `${n.title} ${n.content} ${n.tags.join(' ')} ${n.checklist
              .map((c) => c.text)
              .join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [notes, selectedDate, showAllDates, searchQuery]);

  const handleQuickSubmit = () => {
    const trimmed = quickInput.trim();
    if (!trimmed) return;
    onQuickCreateNote(selectedDate, trimmed);
    setQuickInput('');
    if (showAllDates) setShowAllDates(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.kicker, { color: theme.accent }]}>DAILY NOTES</Text>
          <Text
            style={[
              styles.headerTitle,
              { color: theme.text, fontFamily: theme.headingFont },
            ]}
          >
            每日便條
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setShowAllDates((v) => !v)}
            style={[
              styles.modeBtn,
              {
                backgroundColor: showAllDates ? theme.accentSoft : theme.surface,
                borderColor: showAllDates ? theme.accent : theme.border,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: '600',
                color: showAllDates ? theme.accent : theme.textSecondary,
              }}
            >
              {showAllDates ? '全部紀錄' : '按日檢視'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => onAddNote(selectedDate)}
            style={[
              styles.addPill,
              {
                backgroundColor: theme.accent,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Ionicons name="create-outline" size={16} color="#FFFFFF" />
            <Text style={styles.addPillText}>寫便條</Text>
          </Pressable>
        </View>
      </View>

      {/* Search bar */}
      <View
        style={[
          styles.searchBar,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderRadius: theme.radiusPill,
          },
        ]}
      >
        <Ionicons name="search" size={16} color={theme.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="搜尋便條、標籤或待辦..."
          placeholderTextColor={theme.textMuted}
          style={[styles.searchInput, { color: theme.text }]}
        />
        {searchQuery ? (
          <Pressable onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={16} color={theme.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* 7-Day Date Strip */}
      {!showAllDates && !searchQuery ? (
        <View style={styles.dateStripRow}>
          {dateStrip.map((d) => {
            const active = selectedDate === d.ymd;
            const hasNote = datesWithNotes.has(d.ymd);
            return (
              <Pressable
                key={d.ymd}
                onPress={() => setSelectedDate(d.ymd)}
                style={[
                  styles.dayPill,
                  {
                    backgroundColor: active ? theme.accent : theme.surface,
                    borderColor: active
                      ? theme.accent
                      : d.isToday
                      ? hexToRgba(theme.accent, 0.5)
                      : theme.border,
                    borderRadius: theme.radiusMd,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dayDow,
                    { color: active ? '#FFFFFF' : theme.textMuted },
                  ]}
                >
                  {d.isToday ? '今' : d.dow}
                </Text>
                <Text
                  style={[
                    styles.dayNum,
                    {
                      color: active ? '#FFFFFF' : theme.text,
                      fontFamily: theme.numeralFont,
                    },
                  ]}
                >
                  {d.dayNum}
                </Text>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: hasNote
                        ? active
                          ? '#FFFFFF'
                          : theme.accent
                        : 'transparent',
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Quick 1-line Capture */}
      <View
        style={[
          styles.quickCaptureBox,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: theme.radiusMd,
          },
        ]}
      >
        <TextInput
          value={quickInput}
          onChangeText={setQuickInput}
          onSubmitEditing={handleQuickSubmit}
          placeholder={
            settings.dailyPromptEnabled
              ? `隨手記：${getDailyPrompt(selectedDate)}`
              : '快速寫下一句今日便條，按送出即儲存...'
          }
          placeholderTextColor={theme.textMuted}
          style={[styles.quickInput, { color: theme.text }]}
        />
        <Pressable
          onPress={handleQuickSubmit}
          disabled={!quickInput.trim()}
          style={[
            styles.quickSendBtn,
            {
              backgroundColor: quickInput.trim()
                ? theme.accent
                : theme.surface,
              borderRadius: theme.radiusSm,
            },
          ]}
        >
          <Ionicons
            name="arrow-up"
            size={16}
            color={quickInput.trim() ? '#FFFFFF' : theme.textMuted}
          />
        </Pressable>
      </View>

      {/* Linked Countdown Events on Selected Date */}
      {eventsOnSelectedDate.length > 0 ? (
        <View
          style={[
            styles.linkedBanner,
            {
              backgroundColor: theme.accentSoft,
              borderColor: hexToRgba(theme.accent, 0.35),
              borderRadius: theme.radiusMd,
            },
          ]}
        >
          <Ionicons name="sparkles-outline" size={16} color={theme.accent} />
          <Text style={[styles.linkedText, { color: theme.text }]}>
            這天的倒數事件：
            {eventsOnSelectedDate
              .map((e) => `${e.emoji || ''} ${e.title}`)
              .join('、')}
          </Text>
        </View>
      ) : null}

      {/* Note Feed */}
      {filteredNotes.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderRadius: theme.radiusMd,
            },
          ]}
        >
          <Ionicons name="document-text-outline" size={28} color={theme.textMuted} />
          <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>
            {searchQuery
              ? '找不到符合條件的便條'
              : `${selectedDate} 還沒有便條`}
          </Text>
          <Pressable
            onPress={() => onAddNote(selectedDate)}
            style={[
              styles.emptyCta,
              {
                backgroundColor: theme.accentSoft,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Text style={{ color: theme.accent, fontWeight: '700', fontSize: 13 }}>
              + 寫一張今天的便條
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {filteredNotes.map((note) => {
            const moodMeta = MOOD_META[note.mood] || MOOD_META.focused;
            const barColor = note.colorAccent || moodMeta.color;
            return (
              <Pressable
                key={note.id}
                onPress={() => onEditNote(note)}
                style={({ pressed }) => [
                  styles.noteCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                    borderRadius: theme.radiusMd,
                    opacity: pressed ? 0.94 : 1,
                  },
                ]}
              >
                <View style={[styles.noteBar, { backgroundColor: barColor }]} />
                <View style={styles.noteContent}>
                  <View style={styles.noteMetaRow}>
                    <View style={styles.rowCenter}>
                      <View
                        style={[
                          styles.moodBadge,
                          {
                            backgroundColor: hexToRgba(moodMeta.color, 0.16),
                            borderRadius: theme.radiusPill,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: '600',
                            color: moodMeta.color,
                          }}
                        >
                          {moodMeta.emoji} {moodMeta.label}
                        </Text>
                      </View>
                      {note.pinned ? (
                        <Ionicons name="pin" size={12} color={theme.accent} />
                      ) : null}
                    </View>
                    <Text
                      style={[
                        styles.noteDate,
                        {
                          color: theme.textMuted,
                          fontFamily: theme.numeralFont,
                        },
                      ]}
                    >
                      {note.date}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.noteTitle,
                      { color: theme.text, fontFamily: theme.headingFont },
                    ]}
                  >
                    {note.title}
                  </Text>

                  {note.content ? (
                    <Text
                      style={[styles.noteBody, { color: theme.textSecondary }]}
                    >
                      {note.content}
                    </Text>
                  ) : null}

                  {note.checklist.length > 0 ? (
                    <View style={styles.checklistWrap}>
                      {note.checklist.map((item) => (
                        <Pressable
                          key={item.id}
                          onPress={() => onToggleChecklistItem(note.id, item.id)}
                          hitSlop={6}
                          style={styles.checkItemRow}
                        >
                          <Ionicons
                            name={item.done ? 'checkbox' : 'square-outline'}
                            size={17}
                            color={item.done ? theme.success : theme.textMuted}
                          />
                          <Text
                            style={{
                              flex: 1,
                              fontSize: 13,
                              color: item.done ? theme.textMuted : theme.text,
                              textDecorationLine: item.done
                                ? 'line-through'
                                : 'none',
                            }}
                          >
                            {item.text}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}

                  {note.tags.length > 0 ? (
                    <View style={styles.tagRow}>
                      {note.tags.map((t) => (
                        <View
                          key={t}
                          style={[
                            styles.tagPill,
                            {
                              backgroundColor: theme.surface,
                              borderRadius: theme.radiusPill,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              fontSize: 11,
                              color: theme.textMuted,
                              fontWeight: '600',
                            }}
                          >
                            #{t}
                          </Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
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
  kicker: {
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
  modeBtn: {
    paddingHorizontal: 12,
    height: 36,
    justifyContent: 'center',
    borderWidth: 1,
  },
  addPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    height: 36,
  },
  addPillText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: 40,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  dateStripRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderWidth: 1,
    gap: 3,
  },
  dayDow: { fontSize: 10, fontWeight: '600' },
  dayNum: { fontSize: 15, fontWeight: '800' },
  dayDot: { width: 5, height: 5, borderRadius: 99, marginTop: 1 },
  quickCaptureBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 8,
    borderWidth: 1,
    gap: 8,
  },
  quickInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 6,
  },
  quickSendBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  linkedText: { fontSize: 12, fontWeight: '600', flex: 1 },
  emptyCard: {
    padding: 32,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
  },
  emptyTitle: { fontSize: 14 },
  emptyCta: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginTop: 4,
  },
  noteCard: {
    flexDirection: 'row',
    borderWidth: 1,
    overflow: 'hidden',
  },
  noteBar: { width: 4 },
  noteContent: {
    flex: 1,
    padding: 14,
    gap: 8,
  },
  noteMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  moodBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  noteDate: { fontSize: 11 },
  noteTitle: { fontSize: 16, fontWeight: '700' },
  noteBody: { fontSize: 14, lineHeight: 21 },
  checklistWrap: { gap: 7, marginTop: 2 },
  checkItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  tagPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
});
