import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { DailyNote, LanguageCode } from '../types';
import { MinimalTheme } from '../theme/styles';
import { formatLocalizedDate, Translations } from '../i18n/translations';

interface NoteShareModalProps {
  visible: boolean;
  note: DailyNote | null;
  theme: MinimalTheme;
  fontScale: number;
  t: Translations;
  lang: LanguageCode;
  onClose: () => void;
}

export const NoteShareModal: React.FC<NoteShareModalProps> = ({
  visible,
  note,
  theme,
  fontScale,
  t,
  lang,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const cardRef = useRef<View>(null);
  const [capturing, setCapturing] = useState(false);

  if (!note) return null;

  const handleShare = async () => {
    if (Platform.OS === 'web') {
      Alert.alert(t.shareNotAvailable);
      return;
    }
    try {
      setCapturing(true);
      const uri = await captureRef(cardRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      const ok = await Sharing.isAvailableAsync();
      if (!ok) {
        Alert.alert(t.shareNotAvailable);
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        UTI: 'public.png',
        dialogTitle: note.title || note.date,
      });
    } catch {
      Alert.alert(t.shareFailed);
    } finally {
      setCapturing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.bg,
            paddingTop: Math.max(insets.top, 20) + 12,
            paddingBottom: Math.max(insets.bottom, 20) + 12,
          },
        ]}
      >
        <View style={styles.topBar}>
          <Pressable
            onPress={onClose}
            hitSlop={10}
            style={[styles.circleBackBtn, { backgroundColor: theme.btnSoftBg }]}
          >
            <Ionicons name="chevron-back" size={18} color={theme.btnSoftText} />
          </Pressable>
          <Text
            style={{
              fontSize: Math.round(15 * fontScale),
              color: theme.text,
              fontFamily: theme.fontBold,
              includeFontPadding: false,
            }}
          >
            {t.notesTitle}
          </Text>
          <View style={{ width: 34 }} />
        </View>

        {/* Scrollable stage with auto-height card matching text length */}
        <ScrollView
          contentContainerStyle={styles.scrollStage}
          showsVerticalScrollIndicator={false}
        >
          <View
            ref={cardRef}
            collapsable={false}
            style={[
              styles.autoFrame,
              {
                backgroundColor: theme.bg,
                borderRadius: theme.isSharp ? 2 : 14,
              },
            ]}
          >
            <View
              style={[
                styles.notePoster,
                {
                  backgroundColor: theme.posterBodyBg,
                  borderRadius: theme.isSharp ? 2 : 12,
                  shadowColor: '#000',
                  shadowOpacity: theme.isDark ? 0.45 : 0.08,
                  shadowRadius: 18,
                  shadowOffset: { width: 0, height: 8 },
                  elevation: 4,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: Math.round(12 * fontScale),
                  color: theme.accent,
                  fontFamily: theme.fontMedium,
                  marginBottom: 12,
                  includeFontPadding: false,
                }}
              >
                {formatLocalizedDate(note.date, lang)}
              </Text>

              {note.title ? (
                <Text
                  style={{
                    fontSize: Math.round(18 * fontScale),
                    lineHeight: Math.round(26 * fontScale),
                    color: theme.posterBodyText,
                    fontFamily: theme.fontBold,
                    fontWeight: theme.isBoldSans ? '800' : '600',
                    marginBottom: 10,
                    includeFontPadding: false,
                  }}
                >
                  {note.title}
                </Text>
              ) : null}

              <Text
                style={{
                  fontSize: Math.round(15 * fontScale),
                  lineHeight: Math.round(25 * fontScale),
                  color: theme.textSecondary,
                  fontFamily: theme.fontRegular,
                  includeFontPadding: false,
                }}
              >
                {note.content}
              </Text>
            </View>
          </View>
        </ScrollView>

        <Pressable
          onPress={handleShare}
          disabled={capturing}
          style={({ pressed }) => [
            styles.shareBtn,
            {
              backgroundColor: theme.accent,
              opacity: pressed || capturing ? 0.85 : 1,
            },
          ]}
        >
          {capturing ? (
            <ActivityIndicator color={theme.accentText} size="small" />
          ) : (
            <Ionicons name="share-outline" size={18} color={theme.accentText} />
          )}
          <Text
            style={{
              fontSize: Math.round(14 * fontScale),
              color: theme.accentText,
              fontFamily: theme.fontMedium,
              fontWeight: theme.isBoldSans ? '800' : '600',
              includeFontPadding: false,
            }}
          >
            {t.shareNoteImage}
          </Text>
        </Pressable>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 22,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  circleBackBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollStage: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
  autoFrame: {
    width: '100%',
    maxWidth: 348,
    padding: 22,
  },
  notePoster: {
    width: '100%',
    paddingVertical: 24,
    paddingHorizontal: 22,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 999,
    marginTop: 8,
  },
});
