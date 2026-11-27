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
import { DailyNote, LanguageCode } from '../types';
import { MinimalTheme } from '../theme/styles';
import { formatLocalizedDate, Translations } from '../i18n/translations';
import { addDays, formatYMD, todayYMD } from '../utils/dateEngine';
import { DateWheelPicker } from '../components/DateWheelPicker';

interface DailyNotesScreenProps {
  notes: DailyNote[];
  theme: MinimalTheme;
  fontScale: number;
  hapticsEnabled: boolean;
  t: Translations;
  lang: LanguageCode;
  onAddNote: (dateYMD: string) => void;
  onQuickCreateNote: (dateYMD: string, text: string) => void;
  onEditNote: (note: DailyNote) => void;
  onShareNote: (note: DailyNote) => void;
}

export const DailyNotesScreen: React.FC<DailyNotesScreenProps> = ({
  notes,
  theme,
  fontScale,
  hapticsEnabled,
  t,
  lang,
  onAddNote,
  onQuickCreateNote,
  onEditNote,
  onShareNote,
}) => {
  const todayStr = todayYMD();
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [showAll, setShowAll] = useState(false);
  const [showWheel, setShowWheel] = useState(false);
  const [quickText, setQuickText] = useState('');

  const dateStrip = useMemo(() => {
    const base = new Date();
    const dows =
      lang === 'en'
        ? ['S', 'M', 'T', 'W', 'T', 'F', 'S']
        : ['日', '一', '二', '三', '四', '五', '六'];
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(base, i - 5);
      const ymd = formatYMD(d);
      return {
        ymd,
        day: d.getDate(),
        dow: dows[d.getDay()],
        isToday: ymd === todayStr,
      };
    });
  }, [todayStr, lang]);

  const noteDateSet = useMemo(() => {
    const set = new Set<string>();
    notes.forEach((n) => set.add(n.date));
    return set;
  }, [notes]);

  const visibleNotes = useMemo(() => {
    return notes
      .filter((n) => (showAll ? true : n.date === selectedDate))
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [notes, showAll, selectedDate]);

  const handleQuickSubmit = () => {
    const trimmed = quickText.trim();
    if (!trimmed) return;
    onQuickCreateNote(selectedDate, trimmed);
    setQuickText('');
    if (showAll) setShowAll(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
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
          {t.notesTitle}
        </Text>
        <View style={styles.headerRight}>
          <Pressable
            onPress={() => setShowAll((v) => !v)}
            hitSlop={8}
            style={[styles.softPill, { backgroundColor: theme.btnSoftBg }]}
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
              {showAll ? t.viewToday : t.viewAll}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => onAddNote(selectedDate)}
            hitSlop={8}
            style={[styles.addBtn, { backgroundColor: theme.btnSoftBg }]}
          >
            <Ionicons name="add" size={22} color={theme.btnSoftText} />
          </Pressable>
        </View>
      </View>

      {/* Date selector row + collapsible vertical wheel */}
      {!showAll ? (
        <>
          <Pressable
            onPress={() => setShowWheel((v) => !v)}
            style={styles.dateHeaderRow}
          >
            <Text
              style={{
                fontSize: Math.round(13 * fontScale),
                color: theme.accent,
                fontFamily: theme.fontMedium,
                fontWeight: theme.isBoldSans ? '700' : '600',
                includeFontPadding: false,
              }}
            >
              {formatLocalizedDate(selectedDate, lang)}
            </Text>
            <Ionicons
              name={showWheel ? 'chevron-up' : 'chevron-down'}
              size={15}
              color={theme.accent}
            />
          </Pressable>

          {showWheel ? (
            <View
              style={[styles.wheelWrap, { borderBottomColor: theme.hairline }]}
            >
              <DateWheelPicker
                valueYMD={selectedDate}
                onChangeYMD={setSelectedDate}
                theme={theme}
                fontScale={fontScale}
                hapticsEnabled={hapticsEnabled}
                yearSuffix={t.yearSuffix}
                monthSuffix={t.monthSuffix}
                daySuffix={t.daySuffix}
              />
            </View>
          ) : (
            <View
              style={[styles.dateStrip, { borderBottomColor: theme.hairline }]}
            >
              {dateStrip.map((d) => {
                const active = selectedDate === d.ymd;
                const hasNote = noteDateSet.has(d.ymd);
                return (
                  <Pressable
                    key={d.ymd}
                    onPress={() => setSelectedDate(d.ymd)}
                    style={styles.dayCol}
                  >
                    <Text
                      style={{
                        fontSize: Math.round(11 * fontScale),
                        color: active ? theme.accent : theme.textMuted,
                        fontFamily: theme.fontRegular,
                        includeFontPadding: false,
                      }}
                    >
                      {d.dow}
                    </Text>
                    <Text
                      style={{
                        fontSize: Math.round(16 * fontScale),
                        color: active ? theme.text : theme.textSecondary,
                        fontFamily: active ? theme.fontBold : theme.fontRegular,
                        fontWeight: theme.isBoldSans
                          ? active
                            ? '800'
                            : '500'
                          : active
                          ? '700'
                          : '400',
                        fontVariant: ['tabular-nums'],
                        includeFontPadding: false,
                      }}
                    >
                      {d.day}
                    </Text>
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: active
                            ? theme.accent
                            : hasNote
                            ? theme.textMuted
                            : 'transparent',
                        },
                      ]}
                    />
                  </Pressable>
                );
              })}
            </View>
          )}
        </>
      ) : null}

      {/* Minimal Underline Quick Capture */}
      <View style={[styles.quickRow, { borderBottomColor: theme.hairline }]}>
        <TextInput
          value={quickText}
          onChangeText={setQuickText}
          onSubmitEditing={handleQuickSubmit}
          placeholder={t.quickNotePlaceholder}
          placeholderTextColor={theme.textMuted}
          style={[
            styles.quickInput,
            {
              color: theme.text,
              fontFamily: theme.fontRegular,
              fontSize: Math.round(15 * fontScale),
            },
          ]}
        />
        {quickText.trim() ? (
          <Pressable onPress={handleQuickSubmit} hitSlop={10}>
            <Ionicons name="arrow-up-circle" size={26} color={theme.accent} />
          </Pressable>
        ) : null}
      </View>

      {/* Clean Journal Entries with Share Icon */}
      {visibleNotes.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text
            style={{
              color: theme.textMuted,
              fontSize: Math.round(14 * fontScale),
              fontFamily: theme.fontRegular,
              includeFontPadding: false,
            }}
          >
            {showAll ? t.emptyNotesAll : t.emptyNotesToday}
          </Text>
        </View>
      ) : (
        <View style={styles.feed}>
          {visibleNotes.map((note) => (
            <Pressable
              key={note.id}
              onPress={() => onEditNote(note)}
              style={({ pressed }) => [
                styles.noteItem,
                {
                  borderBottomColor: theme.hairline,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <View style={styles.noteMeta}>
                <Text
                  style={{
                    fontSize: Math.round(12 * fontScale),
                    color: theme.textMuted,
                    fontFamily: theme.fontRegular,
                    includeFontPadding: false,
                  }}
                >
                  {formatLocalizedDate(note.date, lang)}
                </Text>
                <View style={styles.noteRightMeta}>
                  {note.pinned ? (
                    <Text
                      style={{
                        fontSize: Math.round(11 * fontScale),
                        color: theme.accent,
                        fontFamily: theme.fontMedium,
                        includeFontPadding: false,
                      }}
                    >
                      {t.pinnedTag}
                    </Text>
                  ) : null}
                  <Pressable
                    onPress={() => onShareNote(note)}
                    hitSlop={10}
                    style={styles.shareIconBtn}
                  >
                    <Ionicons
                      name="share-outline"
                      size={16}
                      color={theme.textMuted}
                    />
                  </Pressable>
                </View>
              </View>
              {note.title ? (
                <Text
                  style={{
                    fontSize: Math.round(16 * fontScale),
                    color: theme.text,
                    fontFamily: theme.fontBold,
                    fontWeight: theme.isBoldSans ? '800' : '600',
                    includeFontPadding: false,
                  }}
                >
                  {note.title}
                </Text>
              ) : null}
              {note.content ? (
                <Text
                  style={{
                    fontSize: Math.round(15 * fontScale),
                    lineHeight: Math.round(24 * fontScale),
                    color: theme.textSecondary,
                    fontFamily: theme.fontRegular,
                    includeFontPadding: false,
                  }}
                >
                  {note.content}
                </Text>
              ) : null}
            </Pressable>
          ))}
        </View>
      )}

      <View style={{ height: 44 }} />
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
    marginBottom: 14,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  softPill: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 999,
    justifyContent: 'center',
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  wheelWrap: {
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dateStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 99,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  quickInput: {
    flex: 1,
    paddingVertical: 4,
  },
  feed: {
    marginTop: 6,
  },
  noteItem: {
    paddingVertical: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  noteMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noteRightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  shareIconBtn: {
    padding: 2,
  },
  emptyWrap: {
    paddingVertical: 64,
    alignItems: 'center',
  },
});
