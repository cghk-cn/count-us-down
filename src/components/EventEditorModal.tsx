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
import {
  CardStylePreset,
  Category,
  CountdownEvent,
  CountdownMode,
  DisplayUnit,
  Milestone,
  RepeatRule,
} from '../types';
import {
  ACCENT_SWATCHES,
  CARD_GRADIENTS,
  hexToRgba,
  ResolvedTheme,
} from '../theme/presets';
import { addDays, formatYMD, todayYMD } from '../utils/dateEngine';

interface EventEditorModalProps {
  visible: boolean;
  initialEvent?: CountdownEvent | null;
  defaultDate?: string;
  categories: Category[];
  theme: ResolvedTheme;
  onClose: () => void;
  onSave: (event: CountdownEvent) => void;
  onDelete?: (id: string) => void;
}

const EMOJI_CHOICES = [
  '🎯',
  '✨',
  '✈️',
  '🎂',
  '📚',
  '🏠',
  '🏃',
  '🎆',
  '☕',
  '🎵',
  '🌿',
  '💍',
  '🏖️',
  '🎓',
];

const REPEAT_OPTIONS: { id: RepeatRule; label: string }[] = [
  { id: 'none', label: '一次性' },
  { id: 'weekly', label: '每週' },
  { id: 'monthly', label: '每月' },
  { id: 'yearly', label: '每年' },
];

const UNIT_OPTIONS: { id: DisplayUnit; label: string }[] = [
  { id: 'days', label: '天數' },
  { id: 'workdays', label: '工作日' },
  { id: 'weeks', label: '週+天' },
  { id: 'months', label: '月+天' },
  { id: 'percent', label: '進度%' },
  { id: 'hms', label: '時分秒' },
];

const CARD_STYLE_OPTIONS: { id: CardStylePreset; label: string }[] = [
  { id: 'matte', label: '霧面純色' },
  { id: 'gradient', label: '低調漸層' },
  { id: 'outline', label: '極簡線框' },
  { id: 'flip', label: '翻頁數字' },
];

export const EventEditorModal: React.FC<EventEditorModalProps> = ({
  visible,
  initialEvent,
  defaultDate,
  categories,
  theme,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [mode, setMode] = useState<CountdownMode>('countdown');
  const [targetDate, setTargetDate] = useState(defaultDate || todayYMD());
  const [targetTime, setTargetTime] = useState('');
  const [startDate, setStartDate] = useState('');
  const [repeat, setRepeat] = useState<RepeatRule>('none');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'life');
  const [displayUnit, setDisplayUnit] = useState<DisplayUnit>('days');
  const [cardStyle, setCardStyle] = useState<CardStylePreset>('matte');
  const [gradientId, setGradientId] = useState<string>('none');
  const [accentColor, setAccentColor] = useState<string>('');
  const [pinned, setPinned] = useState(false);
  const [note, setNote] = useState('');
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [newMilestone, setNewMilestone] = useState('');

  useEffect(() => {
    if (!visible) return;
    if (initialEvent) {
      setTitle(initialEvent.title);
      setSubtitle(initialEvent.subtitle || '');
      setEmoji(initialEvent.emoji || '🎯');
      setMode(initialEvent.mode);
      setTargetDate(initialEvent.targetDate);
      setTargetTime(initialEvent.targetTime || '');
      setStartDate(initialEvent.startDate || '');
      setRepeat(initialEvent.repeat);
      setCategoryId(initialEvent.categoryId || categories[0]?.id || 'life');
      setDisplayUnit(initialEvent.displayUnit);
      setCardStyle(initialEvent.cardStyle || 'matte');
      setGradientId(initialEvent.gradientId || 'none');
      setAccentColor(initialEvent.accentColor || '');
      setPinned(initialEvent.pinned);
      setNote(initialEvent.note || '');
      setMilestones(initialEvent.milestones || []);
    } else {
      setTitle('');
      setSubtitle('');
      setEmoji('🎯');
      setMode('countdown');
      setTargetDate(defaultDate || formatYMD(addDays(new Date(), 30)));
      setTargetTime('');
      setStartDate(todayYMD());
      setRepeat('none');
      setCategoryId(categories[0]?.id || 'life');
      setDisplayUnit('days');
      setCardStyle('gradient');
      setGradientId('ember');
      setAccentColor('');
      setPinned(false);
      setNote('');
      setMilestones([]);
    }
    setNewMilestone('');
  }, [visible, initialEvent, defaultDate, categories]);

  const handleAddMilestone = () => {
    const trimmed = newMilestone.trim();
    if (!trimmed) return;
    setMilestones((prev) => [
      ...prev,
      { id: `ms-${Date.now()}-${Math.random()}`, title: trimmed, done: false },
    ]);
    setNewMilestone('');
  };

  const handleSubmit = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      Alert.alert('請輸入事件名稱', '幫這個倒數或紀念日取個標題吧。');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate.trim())) {
      Alert.alert('日期格式不正確', '請使用 YYYY-MM-DD 格式，例如 2027-01-01。');
      return;
    }

    const saved: CountdownEvent = {
      id: initialEvent?.id || `evt-${Date.now()}`,
      title: cleanTitle,
      subtitle: subtitle.trim() || undefined,
      emoji,
      mode,
      targetDate: targetDate.trim(),
      targetTime: targetTime.trim() || undefined,
      startDate: startDate.trim() || undefined,
      repeat,
      categoryId,
      displayUnit,
      cardStyle,
      gradientId,
      accentColor: accentColor || undefined,
      pinned,
      milestones,
      note: note.trim() || undefined,
      createdAt: initialEvent?.createdAt || todayYMD(),
    };
    onSave(saved);
    onClose();
  };

  const quickDates = [
    { label: '+7 天', val: formatYMD(addDays(new Date(), 7)) },
    { label: '+30 天', val: formatYMD(addDays(new Date(), 30)) },
    { label: '+90 天', val: formatYMD(addDays(new Date(), 90)) },
    { label: '明年元旦', val: `${new Date().getFullYear() + 1}-01-01` },
  ];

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
            {initialEvent ? '編輯倒數日' : '新增倒數日'}
          </Text>
          <Pressable onPress={handleSubmit} hitSlop={10}>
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
          {/* Mode Switch */}
          <View
            style={[
              styles.segmented,
              {
                backgroundColor: theme.surface,
                borderRadius: theme.radiusPill,
                borderColor: theme.border,
              },
            ]}
          >
            {(
              [
                { id: 'countdown', label: '倒數日 (還有幾天)' },
                { id: 'countup', label: '正數日 / 紀念日 (已過幾天)' },
              ] as const
            ).map((opt) => {
              const active = mode === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setMode(opt.id)}
                  style={[
                    styles.segItem,
                    {
                      backgroundColor: active ? theme.accent : 'transparent',
                      borderRadius: theme.radiusPill,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segText,
                      { color: active ? '#FFFFFF' : theme.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Emoji Picker */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            圖示與名稱
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.emojiRow}
          >
            {EMOJI_CHOICES.map((em) => {
              const active = emoji === em;
              return (
                <Pressable
                  key={em}
                  onPress={() => setEmoji(em)}
                  style={[
                    styles.emojiChip,
                    {
                      backgroundColor: active
                        ? hexToRgba(theme.accent, 0.2)
                        : theme.surface,
                      borderColor: active ? theme.accent : theme.border,
                      borderRadius: theme.radiusSm,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 19 }}>{em}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="事件標題（例如：日本旅行、生日、交功課）"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                borderRadius: theme.radiusSm,
              },
            ]}
          />
          <TextInput
            value={subtitle}
            onChangeText={setSubtitle}
            placeholder="副標題或地點（選填）"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                borderRadius: theme.radiusSm,
              },
            ]}
          />

          {/* Date section */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            目標日期與進度起點
          </Text>
          <View style={styles.rowTwo}>
            <View style={{ flex: 1.4 }}>
              <Text style={[styles.miniLabel, { color: theme.textMuted }]}>
                目標日期 (YYYY-MM-DD)
              </Text>
              <TextInput
                value={targetDate}
                onChangeText={setTargetDate}
                placeholder="2027-01-01"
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
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.miniLabel, { color: theme.textMuted }]}>
                時間 (選填 HH:mm)
              </Text>
              <TextInput
                value={targetTime}
                onChangeText={setTargetTime}
                placeholder="09:00"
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
            </View>
          </View>

          <View style={styles.chipWrap}>
            {quickDates.map((q) => (
              <Pressable
                key={q.label}
                onPress={() => setTargetDate(q.val)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    borderRadius: theme.radiusPill,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: theme.textSecondary }]}>
                  {q.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {mode === 'countdown' ? (
            <View style={styles.rowTwo}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.miniLabel, { color: theme.textMuted }]}>
                  起始日（填寫後會顯示進度條）
                </Text>
                <TextInput
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="留空則不顯示進度條"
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
              </View>
              <Pressable
                onPress={() => setStartDate(todayYMD())}
                style={[
                  styles.inlineBtn,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    borderRadius: theme.radiusSm,
                    marginTop: 18,
                  },
                ]}
              >
                <Text style={{ color: theme.accent, fontWeight: '600', fontSize: 12 }}>
                  設為今天
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* Category */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            生活分類
          </Text>
          <View style={styles.chipWrap}>
            {categories.map((cat) => {
              const active = categoryId === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setCategoryId(cat.id)}
                  style={[
                    styles.chip,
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
                      styles.chipText,
                      { color: active ? cat.color : theme.textSecondary },
                    ]}
                  >
                    {cat.emoji} {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Repeat & Unit */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            重複週期與顯示單位
          </Text>
          <View style={styles.chipWrap}>
            {REPEAT_OPTIONS.map((r) => {
              const active = repeat === r.id;
              return (
                <Pressable
                  key={r.id}
                  onPress={() => setRepeat(r.id)}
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
                    style={[
                      styles.chipText,
                      { color: active ? theme.accent : theme.textSecondary },
                    ]}
                  >
                    {r.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.chipWrap, { marginTop: 8 }]}>
            {UNIT_OPTIONS.map((u) => {
              const active = displayUnit === u.id;
              return (
                <Pressable
                  key={u.id}
                  onPress={() => setDisplayUnit(u.id)}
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
                    style={[
                      styles.chipText,
                      { color: active ? theme.accent : theme.textSecondary },
                    ]}
                  >
                    {u.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Per-card appearance customization */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            卡片專屬視覺自定義
          </Text>
          <View style={styles.chipWrap}>
            {CARD_STYLE_OPTIONS.map((cs) => {
              const active = cardStyle === cs.id;
              return (
                <Pressable
                  key={cs.id}
                  onPress={() => setCardStyle(cs.id)}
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
                    style={[
                      styles.chipText,
                      { color: active ? theme.accent : theme.textSecondary },
                    ]}
                  >
                    {cs.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {cardStyle === 'gradient' ? (
            <View style={[styles.chipWrap, { marginTop: 8 }]}>
              {CARD_GRADIENTS.filter((g) => g.id !== 'none').map((g) => {
                const active = gradientId === g.id;
                return (
                  <Pressable
                    key={g.id}
                    onPress={() => setGradientId(g.id)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: g.colors[0],
                        borderColor: active ? theme.accent : theme.borderStrong,
                        borderRadius: theme.radiusPill,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: '#F8FAFC' }]}>
                      {g.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <Text style={[styles.miniLabel, { color: theme.textMuted, marginTop: 10 }]}>
            卡片點綴色（留空跟隨分類／全域主題）
          </Text>
          <View style={styles.swatchRow}>
            <Pressable
              onPress={() => setAccentColor('')}
              style={[
                styles.swatchAuto,
                {
                  backgroundColor: theme.surface,
                  borderColor: accentColor === '' ? theme.accent : theme.border,
                },
              ]}
            >
              <Text style={{ color: theme.textSecondary, fontSize: 11 }}>自動</Text>
            </Pressable>
            {ACCENT_SWATCHES.map((sw) => {
              const active = accentColor === sw.hex;
              return (
                <Pressable
                  key={sw.hex}
                  onPress={() => setAccentColor(sw.hex)}
                  style={[
                    styles.swatchCircle,
                    {
                      backgroundColor: sw.hex,
                      borderWidth: active ? 2.5 : 0,
                      borderColor: '#FFFFFF',
                    },
                  ]}
                />
              );
            })}
          </View>

          {/* Milestones */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            階段里程碑（子任務）
          </Text>
          <View style={styles.rowTwo}>
            <TextInput
              value={newMilestone}
              onChangeText={setNewMilestone}
              placeholder="新增里程碑，例如：訂機票、買禮物"
              placeholderTextColor={theme.textMuted}
              onSubmitEditing={handleAddMilestone}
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
              onPress={handleAddMilestone}
              style={[
                styles.inlineBtn,
                {
                  backgroundColor: theme.accent,
                  borderColor: theme.accent,
                  borderRadius: theme.radiusSm,
                },
              ]}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
          {milestones.map((ms) => (
            <View
              key={ms.id}
              style={[
                styles.milestoneRow,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  borderRadius: theme.radiusSm,
                },
              ]}
            >
              <Pressable
                onPress={() =>
                  setMilestones((prev) =>
                    prev.map((m) => (m.id === ms.id ? { ...m, done: !m.done } : m))
                  )
                }
                style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}
              >
                <Ionicons
                  name={ms.done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={18}
                  color={ms.done ? theme.success : theme.textMuted}
                />
                <Text
                  style={{
                    color: ms.done ? theme.textMuted : theme.text,
                    textDecorationLine: ms.done ? 'line-through' : 'none',
                    fontSize: 14,
                  }}
                >
                  {ms.title}
                </Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  setMilestones((prev) => prev.filter((m) => m.id !== ms.id))
                }
              >
                <Ionicons name="close" size={16} color={theme.textMuted} />
              </Pressable>
            </View>
          ))}

          {/* Note & Pin */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            備註與置頂
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="寫下提醒、心情或準備清單..."
            placeholderTextColor={theme.textMuted}
            multiline
            numberOfLines={3}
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
            <View>
              <Text style={[styles.switchTitle, { color: theme.text }]}>
                設為置頂焦點事件
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                顯示在主畫面最上方並啟用大字倒數
              </Text>
            </View>
            <Switch
              value={pinned}
              onValueChange={setPinned}
              trackColor={{ false: theme.borderStrong, true: theme.accent }}
              thumbColor="#FFFFFF"
            />
          </View>

          {initialEvent && onDelete ? (
            <Pressable
              onPress={() => {
                Alert.alert('刪除倒數日', `確定要刪除「${initialEvent.title}」嗎？`, [
                  { text: '取消', style: 'cancel' },
                  {
                    text: '刪除',
                    style: 'destructive',
                    onPress: () => {
                      onDelete(initialEvent.id);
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
                刪除此事件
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
  segmented: {
    flexDirection: 'row',
    padding: 4,
    borderWidth: 1,
  },
  segItem: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
  },
  segText: { fontSize: 12, fontWeight: '700' },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 2,
    letterSpacing: 0.4,
  },
  miniLabel: { fontSize: 11, marginBottom: 4 },
  emojiRow: { gap: 8, paddingVertical: 4 },
  emojiChip: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    marginBottom: 6,
  },
  textarea: {
    minHeight: 78,
    textAlignVertical: 'top',
  },
  rowTwo: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  inlineBtn: {
    paddingHorizontal: 14,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  swatchAuto: {
    paddingHorizontal: 10,
    height: 28,
    borderRadius: 99,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchCircle: {
    width: 26,
    height: 26,
    borderRadius: 99,
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  switchTitle: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderWidth: 1,
    marginTop: 12,
  },
});
