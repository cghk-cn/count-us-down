import React, { useState } from 'react';
import {
  Alert,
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
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import {
  AppSettings,
  Category,
  CornerStyleId,
  CountdownEvent,
  DailyNote,
  FontStyleId,
  ThemePresetId,
} from '../types';
import {
  ACCENT_SWATCHES,
  hexToRgba,
  ResolvedTheme,
  THEME_PRESETS,
} from '../theme/presets';
import { buildBackupJson, parseBackupJson } from '../storage/localStore';

interface StudioScreenProps {
  settings: AppSettings;
  categories: Category[];
  events: CountdownEvent[];
  notes: DailyNote[];
  theme: ResolvedTheme;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onAddCategory: (cat: Category) => void;
  onDeleteCategory: (id: string) => void;
  onRestoreBackup: (data: {
    events: CountdownEvent[];
    notes: DailyNote[];
    categories: Category[];
    settings: AppSettings;
  }) => void;
  onResetSampleData: () => void;
}

export const StudioScreen: React.FC<StudioScreenProps> = ({
  settings,
  categories,
  events,
  notes,
  theme,
  onUpdateSettings,
  onAddCategory,
  onDeleteCategory,
  onRestoreBackup,
  onResetSampleData,
}) => {
  const [customHex, setCustomHex] = useState(settings.accentColor);
  const [newCatName, setNewCatName] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('⭐');
  const [newCatColor, setNewCatColor] = useState('#FF6600');
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importRaw, setImportRaw] = useState('');

  const applyCustomHex = () => {
    const clean = customHex.trim();
    if (/^#[0-9A-Fa-f]{6}$/.test(clean)) {
      onUpdateSettings({ accentColor: clean.toUpperCase() });
    } else {
      Alert.alert('色碼格式不正確', '請輸入 6 位 HEX 色碼，例如 #FF6600。');
    }
  };

  const handleAddCat = () => {
    const clean = newCatName.trim();
    if (!clean) return;
    onAddCategory({
      id: `cat-${Date.now()}`,
      name: clean,
      emoji: newCatEmoji.trim() || '⭐',
      color: newCatColor,
    });
    setNewCatName('');
  };

  const handleExportBackup = async () => {
    const json = buildBackupJson({ events, notes, categories, settings });
    await Clipboard.setStringAsync(json);

    if (Platform.OS !== 'web' && FileSystem.documentDirectory) {
      try {
        const path = `${FileSystem.documentDirectory}count-us-down-backup.json`;
        await FileSystem.writeAsStringAsync(path, json, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(path, {
            mimeType: 'application/json',
            dialogTitle: '匯出 Count Us Down 本機備份',
          });
          return;
        }
      } catch {
        // Fallback to clipboard notice below
      }
    }
    Alert.alert('已複製本機備份 JSON', '完整備份資料已複製到剪貼簿，可貼到備忘錄或檔案保存。');
  };

  const handleImportSubmit = () => {
    try {
      const parsed = parseBackupJson(importRaw);
      onRestoreBackup(parsed);
      setImportModalOpen(false);
      setImportRaw('');
      Alert.alert('還原成功', `已匯入 ${parsed.events.length} 個倒數事件與 ${parsed.notes.length} 篇便條。`);
    } catch (err) {
      Alert.alert(
        '匯入失敗',
        err instanceof Error ? err.message : '請確認貼上的是有效的 JSON 備份內容。'
      );
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <Text style={[styles.kicker, { color: theme.accent }]}>
          CUSTOMIZATION STUDIO
        </Text>
        <Text
          style={[
            styles.headerTitle,
            { color: theme.text, fontFamily: theme.headingFont },
          ]}
        >
          外觀自定義與本機資料
        </Text>
      </View>

      {/* Live Preview Mini Card */}
      <View
        style={[
          styles.previewCard,
          {
            backgroundColor: theme.card,
            borderColor: hexToRgba(theme.accent, 0.45),
            borderRadius: theme.radiusLg,
          },
        ]}
      >
        <View style={styles.previewTop}>
          <View
            style={[
              styles.previewBadge,
              {
                backgroundColor: theme.accentSoft,
                borderRadius: theme.radiusPill,
              },
            ]}
          >
            <Text style={{ color: theme.accent, fontSize: 11, fontWeight: '700' }}>
              即時預覽
            </Text>
          </View>
          <Text style={{ color: theme.textMuted, fontSize: 11 }}>
            {THEME_PRESETS[settings.themeId].name} · {settings.accentColor}
          </Text>
        </View>
        <View style={styles.previewMain}>
          <View>
            <Text
              style={{
                color: theme.text,
                fontSize: 17,
                fontWeight: '700',
                fontFamily: theme.headingFont,
              }}
            >
              ✨ {settings.userDisplayName || 'Count Us Down'}
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 2 }}>
              本機離線儲存 · 全域主題與字體即時生效
            </Text>
          </View>
          <Text
            style={{
              color: theme.accent,
              fontSize: 32,
              fontWeight: '800',
              fontFamily: theme.numeralFont,
              fontVariant: ['tabular-nums'],
            }}
          >
            36
          </Text>
        </View>
      </View>

      {/* App Title */}
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: theme.radiusMd,
          },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          主畫面標題
        </Text>
        <TextInput
          value={settings.userDisplayName}
          onChangeText={(t) => onUpdateSettings({ userDisplayName: t })}
          placeholder="例如：Count Us Down 或你的專屬名稱"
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
      </View>

      {/* Theme Presets */}
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: theme.radiusMd,
          },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          主題色系（6 款）
        </Text>
        <View style={styles.themeGrid}>
          {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((id) => {
            const preset = THEME_PRESETS[id];
            const active = settings.themeId === id;
            return (
              <Pressable
                key={id}
                onPress={() =>
                  onUpdateSettings({
                    themeId: id,
                    accentColor: preset.defaultAccent,
                  })
                }
                style={[
                  styles.themeTile,
                  {
                    backgroundColor: preset.bg,
                    borderColor: active ? theme.accent : preset.borderStrong,
                    borderWidth: active ? 2 : 1,
                    borderRadius: theme.radiusSm,
                  },
                ]}
              >
                <View style={styles.themeDots}>
                  <View
                    style={[
                      styles.miniDot,
                      { backgroundColor: preset.card },
                    ]}
                  />
                  <View
                    style={[
                      styles.miniDot,
                      { backgroundColor: preset.defaultAccent },
                    ]}
                  />
                </View>
                <Text
                  style={{
                    color: preset.text,
                    fontSize: 12,
                    fontWeight: '700',
                    marginTop: 6,
                  }}
                >
                  {preset.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.subLabel, { color: theme.textSecondary }]}>
          全域點綴色（或自訂 HEX）
        </Text>
        <View style={styles.swatchRow}>
          {ACCENT_SWATCHES.map((sw) => {
            const active =
              settings.accentColor.toUpperCase() === sw.hex.toUpperCase();
            return (
              <Pressable
                key={sw.hex}
                onPress={() => {
                  setCustomHex(sw.hex);
                  onUpdateSettings({ accentColor: sw.hex });
                }}
                style={[
                  styles.swatch,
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
        <View style={styles.hexRow}>
          <TextInput
            value={customHex}
            onChangeText={setCustomHex}
            placeholder="#FF6600"
            placeholderTextColor={theme.textMuted}
            autoCapitalize="characters"
            style={[
              styles.input,
              {
                flex: 1,
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                borderRadius: theme.radiusSm,
                fontFamily: theme.numeralFont,
                marginBottom: 0,
              },
            ]}
          />
          <Pressable
            onPress={applyCustomHex}
            style={[
              styles.hexBtn,
              {
                backgroundColor: theme.accent,
                borderRadius: theme.radiusSm,
              },
            ]}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>
              套用色碼
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Typography & Corner Radius */}
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: theme.radiusMd,
          },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          數字字體與圓角風格
        </Text>
        <View style={styles.chipWrap}>
          {(
            [
              { id: 'mono', label: '等寬終端' },
              { id: 'sans', label: '現代無襯線' },
              { id: 'serif', label: '雜誌襯線' },
            ] as { id: FontStyleId; label: string }[]
          ).map((f) => {
            const active = settings.fontStyle === f.id;
            return (
              <Pressable
                key={f.id}
                onPress={() => onUpdateSettings({ fontStyle: f.id })}
                style={[
                  styles.pillBtn,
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
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.chipWrap, { marginTop: 8 }]}>
          {(
            [
              { id: 'sharp', label: '銳利方角' },
              { id: 'balanced', label: '標準圓角' },
              { id: 'pill', label: '柔和圓潤' },
            ] as { id: CornerStyleId; label: string }[]
          ).map((c) => {
            const active = settings.cornerStyle === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => onUpdateSettings({ cornerStyle: c.id })}
                style={[
                  styles.pillBtn,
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
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Display Toggles */}
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: theme.radiusMd,
          },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          細節開關
        </Text>
        {[
          {
            label: '顯示年度進度條',
            val: settings.showYearProgress,
            key: 'showYearProgress' as const,
          },
          {
            label: '置頂卡片顯示即時跳秒',
            val: settings.showLiveSeconds,
            key: 'showLiveSeconds' as const,
          },
          {
            label: '每日便條顯示靈感引導句',
            val: settings.dailyPromptEnabled,
            key: 'dailyPromptEnabled' as const,
          },
          {
            label: '月曆以週一作為每週開始',
            val: settings.weekStartsOnMonday,
            key: 'weekStartsOnMonday' as const,
          },
        ].map((row) => (
          <View key={row.key} style={styles.toggleRow}>
            <Text style={{ color: theme.text, fontSize: 14 }}>{row.label}</Text>
            <Switch
              value={row.val}
              onValueChange={(v) => onUpdateSettings({ [row.key]: v })}
              trackColor={{ false: theme.borderStrong, true: theme.accent }}
              thumbColor="#FFFFFF"
            />
          </View>
        ))}
      </View>

      {/* Custom Categories */}
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: theme.radiusMd,
          },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          自訂生活分類
        </Text>
        <View style={styles.chipWrap}>
          {categories.map((cat) => (
            <View
              key={cat.id}
              style={[
                styles.catChip,
                {
                  backgroundColor: hexToRgba(cat.color, 0.16),
                  borderColor: cat.color,
                  borderRadius: theme.radiusPill,
                },
              ]}
            >
              <Text style={{ color: cat.color, fontSize: 12, fontWeight: '600' }}>
                {cat.emoji} {cat.name}
              </Text>
              {categories.length > 1 ? (
                <Pressable
                  onPress={() => onDeleteCategory(cat.id)}
                  hitSlop={6}
                >
                  <Ionicons name="close" size={13} color={cat.color} />
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>
        <View style={styles.hexRow}>
          <TextInput
            value={newCatEmoji}
            onChangeText={setNewCatEmoji}
            style={[
              styles.input,
              {
                width: 48,
                textAlign: 'center',
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.text,
                borderRadius: theme.radiusSm,
                marginBottom: 0,
              },
            ]}
          />
          <TextInput
            value={newCatName}
            onChangeText={setNewCatName}
            placeholder="新分類名稱（例如：健身、朋友）"
            placeholderTextColor={theme.textMuted}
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
            onPress={handleAddCat}
            style={[
              styles.hexBtn,
              {
                backgroundColor: theme.accent,
                borderRadius: theme.radiusSm,
              },
            ]}
          >
            <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>
              新增
            </Text>
          </Pressable>
        </View>
        <View style={styles.swatchRow}>
          {ACCENT_SWATCHES.slice(0, 7).map((sw) => (
            <Pressable
              key={sw.hex}
              onPress={() => setNewCatColor(sw.hex)}
              style={[
                styles.swatch,
                {
                  width: 22,
                  height: 22,
                  backgroundColor: sw.hex,
                  borderWidth: newCatColor === sw.hex ? 2 : 0,
                  borderColor: '#FFFFFF',
                },
              ]}
            />
          ))}
        </View>
      </View>

      {/* Local Storage & Backup */}
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            borderRadius: theme.radiusMd,
          },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          本機儲存與 JSON 備份
        </Text>
        <Text style={{ color: theme.textSecondary, fontSize: 12, lineHeight: 18 }}>
          所有資料 100% 儲存在本機裝置內，不上傳任何伺服器。目前共保存{' '}
          {events.length} 個倒數事件、{notes.length} 篇每日便條、
          {categories.length} 個分類。
        </Text>

        <View style={styles.backupBtnRow}>
          <Pressable
            onPress={handleExportBackup}
            style={[
              styles.backupBtn,
              {
                backgroundColor: theme.accent,
                borderRadius: theme.radiusSm,
              },
            ]}
          >
            <Ionicons name="download-outline" size={16} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>
              匯出 JSON 備份
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setImportModalOpen(true)}
            style={[
              styles.backupBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.borderStrong,
                borderWidth: 1,
                borderRadius: theme.radiusSm,
              },
            ]}
          >
            <Ionicons name="push-outline" size={16} color={theme.text} />
            <Text style={{ color: theme.text, fontWeight: '700', fontSize: 13 }}>
              匯入還原
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() =>
            Alert.alert(
              '重設為範例資料',
              '這會覆蓋目前的事件與便條並恢復預設範例，確定繼續？',
              [
                { text: '取消', style: 'cancel' },
                {
                  text: '確定重設',
                  style: 'destructive',
                  onPress: onResetSampleData,
                },
              ]
            )
          }
          style={[
            styles.resetBtn,
            {
              borderColor: hexToRgba(theme.danger, 0.35),
              borderRadius: theme.radiusSm,
            },
          ]}
        >
          <Text style={{ color: theme.danger, fontSize: 12, fontWeight: '600' }}>
            重設為初始範例資料
          </Text>
        </Pressable>
      </View>

      {/* Import Backup Modal */}
      <Modal
        visible={importModalOpen}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={[styles.modalContainer, { backgroundColor: theme.bg }]}>
          <View
            style={[styles.modalHeader, { borderBottomColor: theme.border }]}
          >
            <Pressable onPress={() => setImportModalOpen(false)}>
              <Text style={{ color: theme.textSecondary, fontSize: 15 }}>
                取消
              </Text>
            </Pressable>
            <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700' }}>
              匯入 JSON 備份
            </Text>
            <Pressable onPress={handleImportSubmit}>
              <Text
                style={{
                  color: theme.accent,
                  fontSize: 15,
                  fontWeight: '700',
                }}
              >
                還原
              </Text>
            </Pressable>
          </View>
          <View style={{ padding: 18, flex: 1 }}>
            <TextInput
              value={importRaw}
              onChangeText={setImportRaw}
              placeholder="在此貼上先前匯出的 JSON 備份文字..."
              placeholderTextColor={theme.textMuted}
              multiline
              style={[
                styles.importTextarea,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  color: theme.text,
                  borderRadius: theme.radiusMd,
                  fontFamily: theme.numeralFont,
                },
              ]}
            />
          </View>
        </View>
      </Modal>

      <View style={{ height: 36 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingHorizontal: 18, paddingTop: 12, gap: 14 },
  kicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 2,
  },
  headerTitle: { fontSize: 23, fontWeight: '800' },
  previewCard: {
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  previewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewBadge: { paddingHorizontal: 9, paddingVertical: 3 },
  previewMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionCard: {
    padding: 16,
    borderWidth: 1,
    gap: 10,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700' },
  subLabel: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  themeTile: {
    width: '31.3%',
    padding: 10,
  },
  themeDots: { flexDirection: 'row', gap: 5 },
  miniDot: { width: 12, height: 12, borderRadius: 99 },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
  },
  swatch: { width: 28, height: 28, borderRadius: 99 },
  hexRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  hexBtn: {
    paddingHorizontal: 14,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pillBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderWidth: 1,
  },
  backupBtnRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  backupBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  resetBtn: {
    alignItems: 'center',
    paddingVertical: 10,
    borderWidth: 1,
    marginTop: 2,
  },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  importTextarea: {
    flex: 1,
    borderWidth: 1,
    padding: 14,
    fontSize: 12,
    textAlignVertical: 'top',
  },
});
