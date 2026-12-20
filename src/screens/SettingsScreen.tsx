import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import {
  AestheticThemeId,
  AppSettings,
  CountdownEvent,
  DailyNote,
  FontSizePreset,
  FontStylePreset,
  LanguageCode,
} from '../types';
import { MINIMAL_THEMES, MinimalTheme } from '../theme/styles';
import { Translations } from '../i18n/translations';
import { buildBackupJson, parseBackupJson } from '../storage/localStore';
import { requestNotificationPermission } from '../utils/notifications';
import { DAY_ICON_ASSETS } from '../utils/dynamicIcon';
import {
  APP_VERSION,
  checkGithubUpdate,
  openUpdateDownload,
  UpdateCheckResult,
} from '../utils/updater';

interface SettingsScreenProps {
  settings: AppSettings;
  events: CountdownEvent[];
  notes: DailyNote[];
  theme: MinimalTheme;
  fontScale: number;
  t: Translations;
  updateInfo: UpdateCheckResult | null;
  onUpdateInfoChange: (info: UpdateCheckResult | null) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRestoreBackup: (data: {
    events: CountdownEvent[];
    notes: DailyNote[];
    settings: AppSettings;
  }) => void;
  onClearAllData: () => void;
}

const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'zh-HK', label: '繁體中文' },
  { code: 'zh-CN', label: '简体中文' },
  { code: 'en', label: 'English' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  events,
  notes,
  theme,
  fontScale,
  t,
  updateInfo,
  onUpdateInfoChange,
  onUpdateSettings,
  onRestoreBackup,
  onClearAllData,
}) => {
  const insets = useSafeAreaInsets();
  const [importOpen, setImportOpen] = useState(false);
  const [importRaw, setImportRaw] = useState('');
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const todayDay = new Date().getDate();

  const fontSizeOptions: { id: FontSizePreset; label: string }[] = [
    { id: 'small', label: t.fontSmall },
    { id: 'medium', label: t.fontMedium },
    { id: 'large', label: t.fontLarge },
  ];

  const fontStyleOptions: { id: FontStylePreset; label: string }[] = [
    { id: 'system', label: t.fontStyleSystem },
    { id: 'songti', label: t.fontStyleSongti },
    { id: 'boldSans', label: t.fontStyleBoldSans },
  ];

  const themeRows: {
    id: AestheticThemeId;
    name: string;
    desc: string;
  }[] = [
    { id: 'japanese', name: t.themeJapanese, desc: t.themeJapaneseDesc },
    { id: 'korean', name: t.themeKorean, desc: t.themeKoreanDesc },
    { id: 'freshGreen', name: t.themeFreshGreen, desc: t.themeFreshGreenDesc },
    { id: 'calmSea', name: t.themeCalmSea, desc: t.themeCalmSeaDesc },
    { id: 'softPink', name: t.themeSoftPink, desc: t.themeSoftPinkDesc },
    { id: 'neon', name: t.themeNeon, desc: t.themeNeonDesc },
    { id: 'pureMono', name: t.themePureMono, desc: t.themePureMonoDesc },
  ];

  const handleToggleGlobalNotif = async (nextVal: boolean) => {
    if (!nextVal) {
      onUpdateSettings({ notificationsEnabled: false });
      return;
    }
    const granted = await requestNotificationPermission();
    if (!granted) {
      Alert.alert(t.notifPermDenied);
      return;
    }
    onUpdateSettings({ notificationsEnabled: true });
  };

  const handleCheckUpdate = async () => {
    if (checkingUpdate) return;
    try {
      setCheckingUpdate(true);
      const res = await checkGithubUpdate();
      onUpdateInfoChange(res);
      if (res.hasUpdate) {
        Alert.alert(
          t.updateAvailableTitle(res.latestVersion),
          res.releaseNotes || `v${res.currentVersion} → v${res.latestVersion}`,
          [
            { text: t.cancel, style: 'cancel' },
            {
              text: t.downloadNewVersion,
              onPress: () => {
                openUpdateDownload(res.downloadUrl).catch(() => {});
              },
            },
          ]
        );
      } else {
        Alert.alert(t.upToDateTitle, t.upToDateMsg(res.currentVersion));
      }
    } catch {
      Alert.alert(t.checkUpdateRow, t.updateCheckFailed);
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleExport = async () => {
    const json = buildBackupJson({ events, notes, settings });
    await Clipboard.setStringAsync(json);

    if (Platform.OS !== 'web' && FileSystem.documentDirectory) {
      try {
        const path = `${FileSystem.documentDirectory}count-us-down-backup.json`;
        await FileSystem.writeAsStringAsync(path, json, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(path, { mimeType: 'application/json' });
          return;
        }
      } catch {
        // Fallback to clipboard alert
      }
    }
    Alert.alert(t.exportSuccess);
  };

  const handleImport = () => {
    try {
      const parsed = parseBackupJson(importRaw);
      onRestoreBackup(parsed);
      setImportOpen(false);
      setImportRaw('');
      Alert.alert(t.importSuccess);
    } catch {
      Alert.alert(t.importFailed);
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Text
        style={{
          fontSize: Math.round(22 * fontScale),
          lineHeight: Math.round(30 * fontScale),
          color: theme.text,
          fontFamily: theme.fontBold,
          fontWeight: theme.isBoldSans ? '900' : '600',
          letterSpacing: 0.4,
          marginBottom: 14,
          includeFontPadding: false,
        }}
      >
        {t.settingsTitle}
      </Text>

      {/* Language Switcher */}
      <Text
        style={[
          styles.sectionHeader,
          {
            color: theme.textMuted,
            fontFamily: theme.fontRegular,
            fontSize: Math.round(12 * fontScale),
            includeFontPadding: false,
          },
        ]}
      >
        {t.languageSection}
      </Text>
      <View style={[styles.tabRow, { borderBottomColor: theme.hairline }]}>
        {LANGUAGES.map((item) => {
          const active = settings.language === item.code;
          return (
            <Pressable
              key={item.code}
              onPress={() => onUpdateSettings({ language: item.code })}
              style={[
                styles.tabBtn,
                active && {
                  borderBottomWidth: 2,
                  borderBottomColor: theme.accent,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: Math.round(14 * fontScale),
                  fontFamily: active ? theme.fontBold : theme.fontRegular,
                  fontWeight: theme.isBoldSans
                    ? active
                      ? '800'
                      : '500'
                    : active
                    ? '600'
                    : '400',
                  color: active ? theme.text : theme.textMuted,
                  includeFontPadding: false,
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Font Size Switcher */}
      <Text
        style={[
          styles.sectionHeader,
          {
            color: theme.textMuted,
            fontFamily: theme.fontRegular,
            fontSize: Math.round(12 * fontScale),
            includeFontPadding: false,
          },
        ]}
      >
        {t.fontSizeSection}
      </Text>
      <View style={[styles.tabRow, { borderBottomColor: theme.hairline }]}>
        {fontSizeOptions.map((item) => {
          const active = settings.fontSize === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => onUpdateSettings({ fontSize: item.id })}
              style={[
                styles.tabBtn,
                active && {
                  borderBottomWidth: 2,
                  borderBottomColor: theme.accent,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: Math.round(14 * fontScale),
                  fontFamily: active ? theme.fontBold : theme.fontRegular,
                  fontWeight: theme.isBoldSans
                    ? active
                      ? '800'
                      : '500'
                    : active
                    ? '600'
                    : '400',
                  color: active ? theme.text : theme.textMuted,
                  includeFontPadding: false,
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Font Style Switcher */}
      <Text
        style={[
          styles.sectionHeader,
          {
            color: theme.textMuted,
            fontFamily: theme.fontRegular,
            fontSize: Math.round(12 * fontScale),
            includeFontPadding: false,
          },
        ]}
      >
        {t.fontStyleSection}
      </Text>
      <View style={[styles.tabRow, { borderBottomColor: theme.hairline }]}>
        {fontStyleOptions.map((item) => {
          const active = (settings.fontStyle ?? 'songti') === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => onUpdateSettings({ fontStyle: item.id })}
              style={[
                styles.tabBtn,
                active && {
                  borderBottomWidth: 2,
                  borderBottomColor: theme.accent,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: Math.round(14 * fontScale),
                  fontFamily:
                    item.id === 'songti'
                      ? 'NotoSerifSC_700Bold'
                      : item.id === 'boldSans'
                      ? 'NotoSansSC_900Black'
                      : undefined,
                  fontWeight:
                    item.id === 'boldSans'
                      ? '900'
                      : active
                      ? '600'
                      : '400',
                  color: active ? theme.text : theme.textMuted,
                  includeFontPadding: false,
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Compact Minimal Aesthetic Themes */}
      <Text
        style={[
          styles.sectionHeader,
          {
            color: theme.textMuted,
            fontFamily: theme.fontRegular,
            fontSize: Math.round(12 * fontScale),
            includeFontPadding: false,
          },
        ]}
      >
        {t.themeSection}
      </Text>
      <View>
        {themeRows.map((row) => {
          const preset = MINIMAL_THEMES[row.id];
          const active = settings.themeId === row.id;
          return (
            <Pressable
              key={row.id}
              onPress={() => onUpdateSettings({ themeId: row.id })}
              style={[styles.themeRow, { borderBottomColor: theme.hairline }]}
            >
              <View
                style={[
                  styles.swatchOuter,
                  {
                    backgroundColor: preset.bg,
                    borderColor: preset.hairline,
                  },
                ]}
              >
                <View
                  style={[
                    styles.swatchInner,
                    { backgroundColor: preset.accent },
                  ]}
                />
              </View>

              <View style={styles.themeTextCol}>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: Math.round(14 * fontScale),
                    lineHeight: Math.round(20 * fontScale),
                    fontFamily: active ? theme.fontBold : theme.fontRegular,
                    fontWeight: theme.isBoldSans
                      ? active
                        ? '800'
                        : '500'
                      : active
                      ? '600'
                      : '400',
                    color: theme.text,
                    includeFontPadding: false,
                  }}
                >
                  {row.name}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: Math.round(11.5 * fontScale),
                    lineHeight: Math.round(16 * fontScale),
                    color: theme.textMuted,
                    fontFamily: theme.fontRegular,
                    marginTop: 1,
                    includeFontPadding: false,
                  }}
                >
                  {row.desc}
                </Text>
              </View>

              <View style={styles.checkWrap}>
                {active ? (
                  <Ionicons name="checkmark" size={18} color={theme.accent} />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Notifications & Haptics */}
      <Text
        style={[
          styles.sectionHeader,
          {
            color: theme.textMuted,
            fontFamily: theme.fontRegular,
            fontSize: Math.round(12 * fontScale),
            includeFontPadding: false,
          },
        ]}
      >
        {t.notifSection}
      </Text>
      <View style={[styles.switchRow, { borderBottomColor: theme.hairline }]}>
        <View style={{ flex: 1, paddingRight: 14 }}>
          <Text
            style={{
              fontSize: Math.round(14 * fontScale),
              lineHeight: Math.round(20 * fontScale),
              color: theme.text,
              fontFamily: theme.fontMedium,
              includeFontPadding: false,
            }}
          >
            {t.notifGlobalRow}
          </Text>
          <Text
            style={{
              fontSize: Math.round(11.5 * fontScale),
              lineHeight: Math.round(17 * fontScale),
              color: theme.textMuted,
              fontFamily: theme.fontRegular,
              marginTop: 2,
              includeFontPadding: false,
            }}
          >
            {t.notifGlobalDesc}
          </Text>
        </View>
        <Switch
          value={settings.notificationsEnabled}
          onValueChange={handleToggleGlobalNotif}
          trackColor={{ false: theme.surfaceAlt, true: theme.accent }}
          thumbColor="#FFFFFF"
        />
      </View>

      <View style={[styles.switchRow, { borderBottomColor: theme.hairline }]}>
        <View style={{ flex: 1, paddingRight: 14 }}>
          <Text
            style={{
              fontSize: Math.round(14 * fontScale),
              lineHeight: Math.round(20 * fontScale),
              color: theme.text,
              fontFamily: theme.fontMedium,
              includeFontPadding: false,
            }}
          >
            {t.hapticsRow}
          </Text>
          <Text
            style={{
              fontSize: Math.round(11.5 * fontScale),
              lineHeight: Math.round(17 * fontScale),
              color: theme.textMuted,
              fontFamily: theme.fontRegular,
              marginTop: 2,
              includeFontPadding: false,
            }}
          >
            {t.hapticsDesc}
          </Text>
        </View>
        <Switch
          value={settings.hapticsEnabled}
          onValueChange={(v) => onUpdateSettings({ hapticsEnabled: v })}
          trackColor={{ false: theme.surfaceAlt, true: theme.accent }}
          thumbColor="#FFFFFF"
        />
      </View>

      {/* Dynamic Date App Icon */}
      <Text
        style={[
          styles.sectionHeader,
          {
            color: theme.textMuted,
            fontFamily: theme.fontRegular,
            fontSize: Math.round(12 * fontScale),
            includeFontPadding: false,
          },
        ]}
      >
        {t.dynamicIconSection}
      </Text>
      <View style={[styles.switchRow, { borderBottomColor: theme.hairline }]}>
        <Image
          source={DAY_ICON_ASSETS[todayDay]}
          style={styles.dayIconPreview}
        />
        <View style={{ flex: 1, paddingHorizontal: 12 }}>
          <Text
            style={{
              fontSize: Math.round(14 * fontScale),
              lineHeight: Math.round(20 * fontScale),
              color: theme.text,
              fontFamily: theme.fontMedium,
              includeFontPadding: false,
            }}
          >
            {t.dynamicIconRow}
          </Text>
        </View>
        <Switch
          value={settings.autoDynamicIcon}
          onValueChange={(v) => onUpdateSettings({ autoDynamicIcon: v })}
          trackColor={{ false: theme.surfaceAlt, true: theme.accent }}
          thumbColor="#FFFFFF"
        />
      </View>

      {/* GitHub Update Checker */}
      <Text
        style={[
          styles.sectionHeader,
          {
            color: theme.textMuted,
            fontFamily: theme.fontRegular,
            fontSize: Math.round(12 * fontScale),
            includeFontPadding: false,
          },
        ]}
      >
        {t.updateSection}
      </Text>
      <Pressable
        onPress={handleCheckUpdate}
        style={[styles.actionRow, { borderBottomColor: theme.hairline }]}
      >
        <View style={styles.updateLeft}>
          <Text
            numberOfLines={1}
            style={{
              fontSize: Math.round(14 * fontScale),
              lineHeight: Math.round(20 * fontScale),
              color: theme.text,
              fontFamily: theme.fontRegular,
              includeFontPadding: false,
            }}
          >
            {checkingUpdate ? t.checkingUpdate : t.checkUpdateRow}
          </Text>
          {updateInfo?.hasUpdate ? <View style={styles.redDot} /> : null}
        </View>
        <View style={styles.updateRight}>
          {checkingUpdate ? (
            <ActivityIndicator size="small" color={theme.accent} />
          ) : (
            <>
              <Text
                style={{
                  fontSize: Math.round(12 * fontScale),
                  color: updateInfo?.hasUpdate ? '#EF4444' : theme.textMuted,
                  fontFamily: theme.fontRegular,
                  includeFontPadding: false,
                }}
              >
                {updateInfo?.hasUpdate
                  ? t.updateAvailableBadge(updateInfo.latestVersion)
                  : `v${APP_VERSION}`}
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={theme.textMuted}
              />
            </>
          )}
        </View>
      </Pressable>

      {/* Local Storage Backup */}
      <Text
        style={[
          styles.sectionHeader,
          {
            color: theme.textMuted,
            fontFamily: theme.fontRegular,
            fontSize: Math.round(12 * fontScale),
            includeFontPadding: false,
          },
        ]}
      >
        {t.backupSection}
      </Text>
      <Text
        style={{
          fontSize: Math.round(12.5 * fontScale),
          lineHeight: Math.round(19 * fontScale),
          color: theme.textSecondary,
          fontFamily: theme.fontRegular,
          marginBottom: 6,
          includeFontPadding: false,
        }}
      >
        {t.backupDesc}
      </Text>

      <Pressable
        onPress={handleExport}
        style={[styles.actionRow, { borderBottomColor: theme.hairline }]}
      >
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            paddingRight: 12,
            fontSize: Math.round(14 * fontScale),
            lineHeight: Math.round(20 * fontScale),
            color: theme.text,
            fontFamily: theme.fontRegular,
            includeFontPadding: false,
          }}
        >
          {t.exportBackup}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
      </Pressable>

      <Pressable
        onPress={() => setImportOpen(true)}
        style={[styles.actionRow, { borderBottomColor: theme.hairline }]}
      >
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            paddingRight: 12,
            fontSize: Math.round(14 * fontScale),
            lineHeight: Math.round(20 * fontScale),
            color: theme.text,
            fontFamily: theme.fontRegular,
            includeFontPadding: false,
          }}
        >
          {t.importBackup}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
      </Pressable>

      <Pressable
        onPress={() =>
          Alert.alert(t.clearConfirmTitle, t.clearConfirmMsg, [
            { text: t.cancel, style: 'cancel' },
            {
              text: t.clearAllData,
              style: 'destructive',
              onPress: onClearAllData,
            },
          ])
        }
        style={[styles.compactResetPill, { backgroundColor: theme.btnDangerBg }]}
      >
        <Text
          style={{
            fontSize: Math.round(13 * fontScale),
            color: theme.btnDangerText,
            fontFamily: theme.fontMedium,
            includeFontPadding: false,
          }}
        >
          {t.clearAllData}
        </Text>
      </Pressable>

      {/* Import Modal */}
      <Modal
        visible={importOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setImportOpen(false)}
      >
        <View
          style={[
            styles.modalContainer,
            {
              backgroundColor: theme.bg,
              paddingTop: Math.max(insets.top, 20) + 12,
            },
          ]}
        >
          <View
            style={[styles.modalHeader, { borderBottomColor: theme.hairline }]}
          >
            <Pressable
              onPress={() => setImportOpen(false)}
              style={[styles.circleBackBtn, { backgroundColor: theme.btnSoftBg }]}
            >
              <Ionicons name="chevron-back" size={18} color={theme.btnSoftText} />
            </Pressable>
            <Text
              style={{
                color: theme.text,
                fontSize: Math.round(15 * fontScale),
                fontFamily: theme.fontBold,
                includeFontPadding: false,
              }}
            >
              {t.importBackup}
            </Text>
            <Pressable
              onPress={handleImport}
              style={[styles.googlePillBtn, { backgroundColor: theme.btnSaveBg }]}
            >
              <Text
                style={{
                  color: theme.btnSaveText,
                  fontSize: Math.round(13 * fontScale),
                  fontFamily: theme.fontBold,
                  includeFontPadding: false,
                }}
              >
                {t.restore}
              </Text>
            </Pressable>
          </View>
          <View style={{ padding: 22, flex: 1 }}>
            <TextInput
              value={importRaw}
              onChangeText={setImportRaw}
              placeholder={t.importPlaceholder}
              placeholderTextColor={theme.textMuted}
              multiline
              style={[
                styles.importInput,
                {
                  color: theme.text,
                  backgroundColor: theme.surface,
                  fontSize: Math.round(13 * fontScale),
                },
              ]}
            />
          </View>
        </View>
      </Modal>

      <View style={{ height: 48 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 22,
    paddingTop: 14,
  },
  sectionHeader: {
    letterSpacing: 0.6,
    marginTop: 18,
    marginBottom: 6,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 28,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tabBtn: {
    paddingVertical: 10,
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  themeTextCol: {
    flex: 1,
    justifyContent: 'center',
  },
  checkWrap: {
    width: 22,
    alignItems: 'flex-end',
  },
  swatchOuter: {
    width: 24,
    height: 24,
    borderRadius: 99,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchInner: {
    width: 10,
    height: 10,
    borderRadius: 99,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dayIconPreview: {
    width: 40,
    height: 40,
    borderRadius: 9,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  updateLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  updateRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  redDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: '#EF4444',
  },
  compactResetPill: {
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 9,
    borderRadius: 999,
    marginTop: 18,
  },
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  circleBackBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googlePillBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  importInput: {
    flex: 1,
    padding: 14,
    textAlignVertical: 'top',
    borderRadius: 10,
  },
});
