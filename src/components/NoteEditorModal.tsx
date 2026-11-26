import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DailyNote, NoteCheckItem, NoteMood } from '../types';
import {
  ACCENT_SWATCHES,
  hexToRgba,
  MOOD_META,
  ResolvedTheme,
} from '../theme/presets';
import { getDailyPrompt, todayYMD } from '../utils/dateEngine';

interface NoteEditorModalProps {
  visible: boolean;
  initialNote?: DailyNote | null;
  defaultDate?: string;
  showPrompt: boolean;
  theme: ResolvedTheme;
  onClose: () => void;
  onSave: (note: DailyNote) => void;
  onDelete?: (id: string) => void;
}

const SUGGESTED_TAGS = ['日常', '靈感', '待辦', '探店', '運動', '閱讀', '心情'];

export const NoteEditorModal: React.FC<NoteEditorModalProps> = ({
  visible,
  initialNote,
  defaultDate,
  showPrompt,
  theme,
  onClose,
  onSave,
  onDelete,
}) => {
  const [date, setDate] = useState(defaultDate || todayYMD());
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<NoteMood>('focused');
  const [tags, setTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const [checklist, setChecklist] = useState<NoteCheckItem[]>([]);
  const [newCheckText, setNewCheckText] = useState('');
  const [pinned, setPinned] = useState(false);
  const [colorAccent, setColorAccent] = useState<string>('');

  useEffect(() => {
    if (!visible) return;
    if (initialNote) {
      setDate(initialNote.date);
      setTitle(initialNote.title);
      setContent(initialNote.content);
      setMood(initialNote.mood);
      setTags(initialNote.tags || []);
      setChecklist(initialNote.checklist || []);
      setPinned(initialNote.pinned);
      setColorAccent(initialNote.colorAccent || '');
    } else {
      setDate(defaultDate || todayYMD());
      setTitle('');
      setContent('');
      setMood('focused');
      setTags(['日常']);
      setChecklist([]);
      setPinned(false);
      setColorAccent('');
    }
    setCustomTag('');
    setNewCheckText('');
  }, [visible, initialNote, defaultDate]);

  const toggleTag = (t: string) => {
    setTags((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const addCustomTag = () => {
    const clean = customTag.trim();
    if (!clean) return;
    if (!tags.includes(clean)) setTags((prev) => [...prev, clean]);
    setCustomTag('');
  };

  const addCheckItem = () => {
    const clean = newCheckText.trim();
    if (!clean) return;
    setChecklist((prev) => [
      ...prev,
      { id: `chk-${Date.now()}-${Math.random()}`, text: clean, done: false },
    ]);
    setNewCheckText('');
  };

  const handleSave = () => {
    if (!title.trim() && !content.trim() && checklist.length === 0) {
      Alert.alert('便條內容是空的', '至少寫一句話、標題或一項清單再儲存喔。');
      return;
    }
    const nowIso = new Date().toISOString();
    const note: DailyNote = {
      id: initialNote?.id || `note-${Date.now()}`,
      date: /^\d{4}-\d{2}-\d{2}$/.test(date.trim()) ? date.trim() : todayYMD(),
      title: title.trim() || `${date} 隨手記`,
      content: content.trim(),
      mood,
      tags,
      checklist,
      pinned,
      colorAccent: colorAccent || undefined,
      createdAt: initialNote?.createdAt || nowIso,
      updatedAt: nowIso,
    };
    onSave(note);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.container, { backgroundColor: theme.bg }]}
      >
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Pressable onPress={onClose} hitSlop={10}>
            <Text style={[styles.headerAction, { color: theme.textSecondary }]}>
              取消
            </Text>
          </Pressable>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {initialNote ? '編輯每日便條' : '寫一張便條'}
          </Text>
          <Pressable onPress={handleSave} hitSlop={10}>
            <Text
              style={[
                styles.headerAction,
                { color: theme.accent, fontWeight: '700' },
              ]}
            >
              儲存
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollBody}
          keyboardShouldPersistTaps="handled"
        >
          {/* Date */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            日期與狀態
          </Text>
          <TextInput
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                borderRadius: theme.radiusSm,
                fontFamily: theme.numeralFont,
              },
            ]}
          />

          {/* Mood pills */}
          <View style={styles.chipWrap}>
            {(Object.keys(MOOD_META) as NoteMood[]).map((mKey) => {
              const meta = MOOD_META[mKey];
              const active = mood === mKey;
              return (
                <Pressable
                  key={mKey}
                  onPress={() => setMood(mKey)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? hexToRgba(meta.color, 0.2)
                        : theme.surface,
                      borderColor: active ? meta.color : theme.border,
                      borderRadius: theme.radiusPill,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: active ? meta.color : theme.textSecondary,
                    }}
                  >
                    {meta.emoji} {meta.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Title & Body */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            便條內容
          </Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="標題（選填，留空將自動以日期命名）"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                borderRadius: theme.radiusSm,
                fontWeight: '700',
              },
            ]}
          />
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder={
              showPrompt ? getDailyPrompt(date) : '寫下今天的想法、靈感或生活紀錄...'
            }
            placeholderTextColor={theme.textMuted}
            multiline
            numberOfLines={5}
            style={[
              styles.input,
              styles.textarea,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                borderRadius: theme.radiusSm,
              },
            ]}
          />

          {/* Mini checklist inside note */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            今日小清單（可勾選）
          </Text>
          <View style={styles.rowTwo}>
            <TextInput
              value={newCheckText}
              onChangeText={setNewCheckText}
              placeholder="新增一項今日小任務..."
              placeholderTextColor={theme.textMuted}
              onSubmitEditing={addCheckItem}
              style={[
                styles.input,
                {
                  flex: 1,
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.text,
                  borderRadius: theme.radiusSm,
                  marginBottom: 0,
                },
              ]}
            />
            <Pressable
              onPress={addCheckItem}
              style={[
                styles.addBtn,
                {
                  backgroundColor: theme.accent,
                  borderRadius: theme.radiusSm,
                },
              ]}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
            </Pressable>
          </View>

          {checklist.map((item) => (
            <View
              key={item.id}
              style={[
                styles.checkRow,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  borderRadius: theme.radiusSm,
                },
              ]}
            >
              <Pressable
                onPress={() =>
                  setChecklist((prev) =>
                    prev.map((c) =>
                      c.id === item.id ? { ...c, done: !c.done } : c
                    )
                  )
                }
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}
              >
                <Ionicons
                  name={item.done ? 'checkbox' : 'square-outline'}
                  size={18}
                  color={item.done ? theme.success : theme.textMuted}
                />
                <Text
                  style={{
                    color: item.done ? theme.textMuted : theme.text,
                    textDecorationLine: item.done ? 'line-through' : 'none',
                    fontSize: 14,
                  }}
                >
                  {item.text}
                </Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  setChecklist((prev) => prev.filter((c) => c.id !== item.id))
                }
              >
                <Ionicons name="close" size={16} color={theme.textMuted} />
              </Pressable>
            </View>
          ))}

          {/* Tags */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            標籤
          </Text>
          <View style={styles.chipWrap}>
            {Array.from(new Set([...SUGGESTED_TAGS, ...tags])).map((t) => {
              const active = tags.includes(t);
              return (
                <Pressable
                  key={t}
                  onPress={() => toggleTag(t)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.surface,
                      borderColor: active ? theme.accent : theme.border,
                      borderRadius: theme.radiusPill,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: active ? theme.accent : theme.textSecondary,
                    }}
                  >
                    #{t}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={[styles.rowTwo, { marginTop: 4 }]}>
            <TextInput
              value={customTag}
              onChangeText={setCustomTag}
              placeholder="自訂新標籤..."
              placeholderTextColor={theme.textMuted}
              onSubmitEditing={addCustomTag}
              style={[
                styles.input,
                {
                  flex: 1,
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.text,
                  borderRadius: theme.radiusSm,
                  marginBottom: 0,
                },
              ]}
            />
            <Pressable
              onPress={addCustomTag}
              style={[
                styles.addBtn,
                {
                  backgroundColor: theme.surface,
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: theme.radiusSm,
                },
              ]}
            >
              <Text style={{ color: theme.accent, fontWeight: '700', fontSize: 12 }}>
                加入
              </Text>
            </Pressable>
          </View>

          {/* Left bar accent color */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            便條色標
          </Text>
          <View style={styles.swatchRow}>
            <Pressable
              onPress={() => setColorAccent('')}
              style={[
                styles.swatchAuto,
                {
                  backgroundColor: theme.surface,
                  borderColor: colorAccent === '' ? theme.accent : theme.border,
                },
              ]}
            >
              <Text style={{ color: theme.textSecondary, fontSize: 11 }}>
                跟隨心情
              </Text>
            </Pressable>
            {ACCENT_SWATCHES.slice(0, 7).map((sw) => (
              <Pressable
                key={sw.hex}
                onPress={() => setColorAccent(sw.hex)}
                style={[
                  styles.swatchCircle,
                  {
                    backgroundColor: sw.hex,
                    borderWidth: colorAccent === sw.hex ? 2.5 : 0,
                    borderColor: '#FFFFFF',
                  },
                ]}
              />
            ))}
          </View>

          <View
            style={[
              styles.switchRow,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderRadius: theme.radiusSm,
              },
            ]}
          >
            <Text style={{ color: theme.text, fontSize: 14, fontWeight: '600' }}>
              置頂這張便條
            </Text>
            <Switch
              value={pinned}
              onValueChange={setPinned}
              trackColor={{ false: theme.borderStrong, true: theme.accent }}
              thumbColor="#FFFFFF"
            />
          </View>

          {initialNote && onDelete ? (
            <Pressable
              onPress={() => {
                Alert.alert('刪除便條', '確定要刪除這張便條嗎？', [
                  { text: '取消', style: 'cancel' },
                  {
                    text: '刪除',
                    style: 'destructive',
                    onPress: () => {
                      onDelete(initialNote.id);
                      onClose();
                    },
                  },
                ]);
              }}
              style={[
                styles.deleteBtn,
                {
                  borderColor: hexToRgba(theme.danger, 0.4),
                  borderRadius: theme.radiusSm,
                },
              ]}
            >
              <Ionicons name="trash-outline" size={16} color={theme.danger} />
              <Text style={{ color: theme.danger, fontWeight: '600' }}>
                刪除此便條
              </Text>
            </Pressable>
          ) : null}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 16, fontWeight: '700' },
  headerAction: { fontSize: 15 },
  scrollBody: { padding: 18, gap: 10 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 2,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    marginBottom: 4,
  },
  textarea: {
    minHeight: 118,
    textAlignVertical: 'top',
    lineHeight: 22,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  rowTwo: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  addBtn: {
    paddingHorizontal: 14,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
  },
  swatchAuto: {
    paddingHorizontal: 10,
    height: 28,
    borderRadius: 99,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchCircle: { width: 26, height: 26, borderRadius: 99 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderWidth: 1,
    marginTop: 10,
  },
});
