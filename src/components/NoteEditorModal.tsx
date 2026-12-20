import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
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
import { Ionicons } from '@expo/vector-icons';
import { DailyNote } from '../types';
import { MinimalTheme } from '../theme/styles';
import { Translations } from '../i18n/translations';
import { todayYMD } from '../utils/dateEngine';
import { DateWheelPicker } from './DateWheelPicker';

interface NoteEditorModalProps {
  visible: boolean;
  initialNote?: DailyNote | null;
  defaultDate?: string;
  hapticsEnabled: boolean;
  theme: MinimalTheme;
  fontScale: number;
  t: Translations;
  onClose: () => void;
  onSave: (note: DailyNote) => void;
  onDelete?: (id: string) => void;
  onShare?: (note: DailyNote) => void;
}

export const NoteEditorModal: React.FC<NoteEditorModalProps> = ({
  visible,
  initialNote,
  defaultDate,
  hapticsEnabled,
  theme,
  fontScale,
  t,
  onClose,
  onSave,
  onDelete,
  onShare,
}) => {
  const insets = useSafeAreaInsets();
  const [date, setDate] = useState(defaultDate || todayYMD());
  const [showWheel, setShowWheel] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);

  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    translateY.setValue(0);
    setShowWheel(false);
    if (initialNote) {
      setDate(initialNote.date);
      setTitle(initialNote.title || '');
      setContent(initialNote.content);
      setPinned(initialNote.pinned);
    } else {
      setDate(defaultDate || todayYMD());
      setTitle('');
      setContent('');
      setPinned(false);
    }
  }, [visible, initialNote, defaultDate, translateY]);

  const headerPan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 10 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 80 || g.vy > 0.6) {
          Animated.timing(translateY, {
            toValue: 400,
            duration: 160,
            useNativeDriver: true,
          }).start(() => onClose());
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const handleSave = () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert(t.noteEmptyAlert);
      return;
    }
    const nowIso = new Date().toISOString();
    onSave({
      id: initialNote?.id || `note-${Date.now()}`,
      date,
      title: title.trim() || undefined,
      content: content.trim(),
      pinned,
      createdAt: initialNote?.createdAt || nowIso,
      updatedAt: nowIso,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <Animated.View
        style={[
          styles.container,
          {
            backgroundColor: theme.bg,
            paddingTop: Math.max(insets.top, 20) + 10,
            transform: [{ translateY }],
          },
        ]}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <View {...headerPan.panHandlers}>
            <View style={styles.handleWrap}>
              <View style={[styles.handle, { backgroundColor: theme.hairline }]} />
            </View>
            <View style={[styles.header, { borderBottomColor: theme.hairline }]}>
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
                  fontWeight: theme.fontBold ? undefined : ('600'),
                  includeFontPadding: false,
                }}
              >
                {initialNote ? t.editNote : t.addNote}
              </Text>

              <View style={styles.rightActions}>
                {initialNote && onShare ? (
                  <Pressable
                    onPress={() => {
                      const draft: DailyNote = {
                        ...initialNote,
                        date,
                        title: title.trim() || undefined,
                        content: content.trim(),
                        pinned,
                      };
                      onClose();
                      onShare(draft);
                    }}
                    hitSlop={8}
                    style={[styles.circleBackBtn, { backgroundColor: theme.btnSoftBg }]}
                  >
                    <Ionicons
                      name="share-outline"
                      size={17}
                      color={theme.btnSoftText}
                    />
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={handleSave}
                  hitSlop={8}
                  style={[styles.googlePillBtn, { backgroundColor: theme.btnSaveBg }]}
                >
                  <Text
                    style={{
                      fontSize: Math.round(13 * fontScale),
                      color: theme.btnSaveText,
                      fontFamily: theme.fontBold,
                      fontWeight: theme.fontBold ? undefined : ('600'),
                      includeFontPadding: false,
                    }}
                  >
                    {t.save}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={[
              styles.body,
              { paddingBottom: Math.max(insets.bottom, 24) + 32 },
            ]}
            keyboardShouldPersistTaps="handled"
          >
            <Pressable
              onPress={() => setShowWheel((v) => !v)}
              style={[styles.dateRow, { borderBottomColor: theme.hairline }]}
            >
              <Text
                style={{
                  fontSize: Math.round(13 * fontScale),
                  color: theme.textMuted,
                  fontFamily: theme.fontRegular,
                  includeFontPadding: false,
                }}
              >
                {t.dateLabel}
              </Text>
              <Text
                style={{
                  fontSize: Math.round(14 * fontScale),
                  color: theme.accent,
                  fontFamily: theme.fontMedium,
                  fontWeight: theme.fontBold ? undefined : ('600'),
                  fontVariant: ['tabular-nums'],
                  includeFontPadding: false,
                }}
              >
                {date}
              </Text>
            </Pressable>

            {showWheel ? (
              <View
                style={[styles.wheelBox, { borderBottomColor: theme.hairline }]}
              >
                <DateWheelPicker
                  valueYMD={date}
                  onChangeYMD={setDate}
                  theme={theme}
                  fontScale={fontScale}
                  hapticsEnabled={hapticsEnabled}
                  yearSuffix={t.yearSuffix}
                  monthSuffix={t.monthSuffix}
                  daySuffix={t.daySuffix}
                />
              </View>
            ) : null}

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={t.noteTitlePlaceholder}
              placeholderTextColor={theme.textMuted}
              style={[
                styles.titleInput,
                {
                  color: theme.text,
                  fontFamily: theme.fontBold,
                  fontWeight: theme.fontBold ? undefined : ('600'),
                  fontSize: Math.round(20 * fontScale),
                },
              ]}
            />
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder={t.noteBodyPlaceholder}
              placeholderTextColor={theme.textMuted}
              multiline
              style={[
                styles.bodyInput,
                {
                  color: theme.text,
                  fontFamily: theme.fontRegular,
                  fontSize: Math.round(15 * fontScale),
                  lineHeight: Math.round(25 * fontScale),
                },
              ]}
            />

            <View style={[styles.switchRow, { borderTopColor: theme.hairline }]}>
              <Text
                style={{
                  fontSize: Math.round(15 * fontScale),
                  color: theme.text,
                  fontFamily: theme.fontMedium,
                  includeFontPadding: false,
                }}
              >
                {t.pinToTop}
              </Text>
              <Switch
                value={pinned}
                onValueChange={setPinned}
                trackColor={{ false: theme.surfaceAlt, true: theme.accent }}
                thumbColor="#FFFFFF"
              />
            </View>

            {initialNote && onDelete ? (
              <Pressable
                onPress={() =>
                  Alert.alert(t.deleteConfirmTitle, t.deleteConfirmMsg, [
                    { text: t.cancel, style: 'cancel' },
                    {
                      text: t.delete,
                      style: 'destructive',
                      onPress: () => {
                        onDelete(initialNote.id);
                        onClose();
                      },
                    },
                  ])
                }
                style={[
                  styles.compactDangerPill,
                  { backgroundColor: theme.btnDangerBg },
                ]}
              >
                <Text
                  style={{
                    color: theme.btnDangerText,
                    fontSize: Math.round(13 * fontScale),
                    fontFamily: theme.fontBold,
                    fontWeight: theme.fontBold ? undefined : ('600'),
                    includeFontPadding: false,
                  }}
                >
                  {t.delete}
                </Text>
              </Pressable>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  handleWrap: {
    alignItems: 'center',
    paddingBottom: 8,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 99,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  body: { paddingHorizontal: 22, paddingTop: 10 },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  wheelBox: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  titleInput: {
    paddingTop: 18,
    paddingBottom: 10,
  },
  bodyInput: {
    minHeight: 180,
    textAlignVertical: 'top',
    paddingBottom: 20,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  compactDangerPill: {
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingVertical: 9,
    borderRadius: 999,
    marginTop: 12,
  },
});
