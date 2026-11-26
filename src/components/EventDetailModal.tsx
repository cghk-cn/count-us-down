import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Category, CountdownEvent } from '../types';
import { hexToRgba, ResolvedTheme } from '../theme/presets';
import {
  computeCountdownMetrics,
  formatReadableDate,
  pad2,
} from '../utils/dateEngine';

interface EventDetailModalProps {
  visible: boolean;
  event: CountdownEvent | null;
  category?: Category;
  theme: ResolvedTheme;
  now: Date;
  onClose: () => void;
  onEdit: () => void;
  onTogglePin: () => void;
  onToggleMilestone: (milestoneId: string) => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  visible,
  event,
  category,
  theme,
  now,
  onClose,
  onEdit,
  onTogglePin,
  onToggleMilestone,
}) => {
  if (!event) return null;
  const metrics = computeCountdownMetrics(event, now);
  const accent = event.accentColor || category?.color || theme.accent;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Pressable onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={24} color={theme.textSecondary} />
          </Pressable>
          <View style={styles.headerActions}>
            <Pressable
              onPress={onTogglePin}
              style={[
                styles.iconPill,
                {
                  backgroundColor: event.pinned
                    ? hexToRgba(accent, 0.2)
                    : theme.surface,
                  borderColor: event.pinned ? accent : theme.border,
                  borderRadius: theme.radiusPill,
                },
              ]}
            >
              <Ionicons
                name={event.pinned ? 'pin' : 'pin-outline'}
                size={15}
                color={event.pinned ? accent : theme.textSecondary}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: event.pinned ? accent : theme.textSecondary,
                }}
              >
                {event.pinned ? '已置頂' : '置頂'}
              </Text>
            </Pressable>
            <Pressable
              onPress={onEdit}
              style={[
                styles.iconPill,
                {
                  backgroundColor: theme.accent,
                  borderColor: theme.accent,
                  borderRadius: theme.radiusPill,
                },
              ]}
            >
              <Ionicons name="create-outline" size={15} color="#FFFFFF" />
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>
                編輯
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          {/* Big hero card */}
          <View
            style={[
              styles.heroPanel,
              {
                backgroundColor: theme.card,
                borderColor: hexToRgba(accent, 0.35),
                borderRadius: theme.radiusLg,
              },
            ]}
          >
            <Text style={styles.bigEmoji}>{event.emoji || '🎯'}</Text>
            <Text
              style={[
                styles.title,
                { color: theme.text, fontFamily: theme.headingFont },
              ]}
            >
              {event.title}
            </Text>
            {event.subtitle ? (
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                {event.subtitle}
              </Text>
            ) : null}
            <Text style={[styles.dateText, { color: theme.textMuted }]}>
              {formatReadableDate(metrics.effectiveDateStr)}
              {event.targetTime ? ` · ${event.targetTime}` : ''}
            </Text>

            <View style={styles.bigCountWrap}>
              <Text style={[styles.statusBadge, { color: accent }]}>
                {metrics.statusLabel}
              </Text>
              <Text
                style={[
                  styles.bigNumber,
                  {
                    color: theme.text,
                    fontFamily: theme.numeralFont,
                    fontVariant: ['tabular-nums'],
                  },
                ]}
              >
                {metrics.absDays}
              </Text>
              <Text style={[styles.bigUnit, { color: theme.textSecondary }]}>
                天
              </Text>
            </View>

            {/* Live HH:MM:SS */}
            <View
              style={[
                styles.clockStrip,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  borderRadius: theme.radiusSm,
                },
              ]}
            >
              <Text
                style={[
                  styles.clockText,
                  {
                    color: theme.text,
                    fontFamily: theme.numeralFont,
                    fontVariant: ['tabular-nums'],
                  },
                ]}
              >
                {pad2(metrics.hours)} 時 : {pad2(metrics.minutes)} 分 :{' '}
                {pad2(metrics.seconds)} 秒
              </Text>
            </View>
          </View>

          {/* Multi-unit breakdown */}
          <View style={styles.statsGrid}>
            {[
              { label: '工作日', value: `${metrics.workdays} 天` },
              {
                label: '週數換算',
                value: `${metrics.weeks} 週 ${metrics.remDaysAfterWeeks} 天`,
              },
              {
                label: '月數換算',
                value: `${metrics.months} 月 ${metrics.remDaysAfterMonths} 天`,
              },
              {
                label: '時間進度',
                value:
                  metrics.progressPercent !== null
                    ? `${metrics.progressPercent}%`
                    : '未設起始日',
              },
            ].map((item) => (
              <View
                key={item.label}
                style={[
                  styles.statBox,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                    borderRadius: theme.radiusMd,
                  },
                ]}
              >
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                  {item.label}
                </Text>
                <Text
                  style={[
                    styles.statValue,
                    {
                      color: theme.text,
                      fontFamily: theme.numeralFont,
                      fontVariant: ['tabular-nums'],
                    },
                  ]}
                >
                  {item.value}
                </Text>
              </View>
            ))}
          </View>

          {/* Milestones */}
          {event.milestones.length > 0 ? (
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
                階段里程碑（點擊切換完成）
              </Text>
              {event.milestones.map((ms) => (
                <Pressable
                  key={ms.id}
                  onPress={() => onToggleMilestone(ms.id)}
                  style={[
                    styles.milestoneItem,
                    { borderBottomColor: theme.border },
                  ]}
                >
                  <Ionicons
                    name={ms.done ? 'checkmark-circle' : 'ellipse-outline'}
                    size={20}
                    color={ms.done ? theme.success : theme.textMuted}
                  />
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 14,
                      color: ms.done ? theme.textMuted : theme.text,
                      textDecorationLine: ms.done ? 'line-through' : 'none',
                    }}
                  >
                    {ms.title}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          {/* Note */}
          {event.note ? (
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
                事件備註
              </Text>
              <Text style={[styles.noteBody, { color: theme.textSecondary }]}>
                {event.note}
              </Text>
            </View>
          ) : null}
        </ScrollView>
      </View>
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
  headerActions: { flexDirection: 'row', gap: 8 },
  iconPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  body: { padding: 18, gap: 14 },
  heroPanel: {
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
  },
  bigEmoji: { fontSize: 36, marginBottom: 8 },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  subtitle: { fontSize: 13, marginTop: 4, textAlign: 'center' },
  dateText: { fontSize: 12, marginTop: 6 },
  bigCountWrap: {
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 14,
  },
  statusBadge: { fontSize: 12, fontWeight: '700', marginBottom: 2 },
  bigNumber: { fontSize: 60, fontWeight: '800', letterSpacing: -2 },
  bigUnit: { fontSize: 14, fontWeight: '600' },
  clockStrip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderWidth: 1,
  },
  clockText: { fontSize: 14, fontWeight: '700', letterSpacing: 0.6 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statBox: {
    width: '48.3%',
    padding: 14,
    borderWidth: 1,
    gap: 4,
  },
  statLabel: { fontSize: 11, fontWeight: '600' },
  statValue: { fontSize: 16, fontWeight: '700' },
  sectionCard: {
    padding: 16,
    borderWidth: 1,
    gap: 8,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  noteBody: { fontSize: 14, lineHeight: 22 },
});
