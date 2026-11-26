import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import {
  AppSettings,
  Category,
  CountdownEvent,
  DailyNote,
  LayoutMode,
  TabKey,
} from './src/types';
import {
  createSeedEvents,
  createSeedNotes,
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
} from './src/data/seedData';
import {
  loadAllLocalData,
  saveAllLocalData,
  saveCategories,
  saveEvents,
  saveNotes,
  saveSettings,
} from './src/storage/localStore';
import { resolveTheme } from './src/theme/presets';
import {
  CountdownScreen,
  UNIT_CYCLE_ORDER,
} from './src/screens/CountdownScreen';
import { DailyNotesScreen } from './src/screens/DailyNotesScreen';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { StudioScreen } from './src/screens/StudioScreen';
import { EventEditorModal } from './src/components/EventEditorModal';
import { EventDetailModal } from './src/components/EventDetailModal';
import { NoteEditorModal } from './src/components/NoteEditorModal';

function triggerHaptic() {
  if (Platform.OS !== 'web') {
    Haptics.selectionAsync().catch(() => {});
  }
}

function MainApp() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('countdown');
  const [events, setEvents] = useState<CountdownEvent[]>([]);
  const [notes, setNotes] = useState<DailyNote[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [now, setNow] = useState<Date>(() => new Date());

  // Modals state
  const [detailEventId, setDetailEventId] = useState<string | null>(null);
  const [eventEditorOpen, setEventEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CountdownEvent | null>(null);
  const [eventDefaultDate, setEventDefaultDate] = useState<string | undefined>(
    undefined
  );

  const [noteEditorOpen, setNoteEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<DailyNote | null>(null);
  const [noteDefaultDate, setNoteDefaultDate] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    loadAllLocalData().then((data) => {
      setEvents(data.events);
      setNotes(data.notes);
      setCategories(data.categories);
      setSettings(data.settings);
      setLoading(false);
    });
  }, []);

  // 1-second clock for live countdown ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const theme = useMemo(() => resolveTheme(settings), [settings]);

  const detailEvent = useMemo(
    () => events.find((e) => e.id === detailEventId) || null,
    [events, detailEventId]
  );

  const detailCategory = useMemo(
    () =>
      detailEvent
        ? categories.find((c) => c.id === detailEvent.categoryId)
        : undefined,
    [detailEvent, categories]
  );

  // Handlers
  const updateEvents = (updater: (prev: CountdownEvent[]) => CountdownEvent[]) => {
    setEvents((prev) => {
      const next = updater(prev);
      saveEvents(next).catch(() => {});
      return next;
    });
  };

  const updateNotes = (updater: (prev: DailyNote[]) => DailyNote[]) => {
    setNotes((prev) => {
      const next = updater(prev);
      saveNotes(next).catch(() => {});
      return next;
    });
  };

  const handleSaveEvent = (saved: CountdownEvent) => {
    triggerHaptic();
    updateEvents((prev) => {
      const cleaned = saved.pinned
        ? prev.map((e) => (e.id === saved.id ? e : { ...e, pinned: false }))
        : prev;
      const exists = cleaned.some((e) => e.id === saved.id);
      return exists
        ? cleaned.map((e) => (e.id === saved.id ? saved : e))
        : [saved, ...cleaned];
    });
  };

  const handleDeleteEvent = (id: string) => {
    triggerHaptic();
    setDetailEventId(null);
    updateEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const handleTogglePinEvent = (id: string) => {
    triggerHaptic();
    updateEvents((prev) => {
      const target = prev.find((e) => e.id === id);
      const nextPinned = !target?.pinned;
      return prev.map((e) =>
        e.id === id
          ? { ...e, pinned: nextPinned }
          : nextPinned
          ? { ...e, pinned: false }
          : e
      );
    });
  };

  const handleToggleMilestone = (eventId: string, milestoneId: string) => {
    triggerHaptic();
    updateEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? {
              ...e,
              milestones: e.milestones.map((m) =>
                m.id === milestoneId ? { ...m, done: !m.done } : m
              ),
            }
          : e
      )
    );
  };

  const handleCycleEventUnit = (eventId: string) => {
    triggerHaptic();
    updateEvents((prev) =>
      prev.map((e) => {
        if (e.id !== eventId) return e;
        const idx = UNIT_CYCLE_ORDER.indexOf(e.displayUnit);
        const nextUnit = UNIT_CYCLE_ORDER[(idx + 1) % UNIT_CYCLE_ORDER.length];
        return { ...e, displayUnit: nextUnit };
      })
    );
  };

  const handleSaveNote = (saved: DailyNote) => {
    triggerHaptic();
    updateNotes((prev) => {
      const exists = prev.some((n) => n.id === saved.id);
      return exists
        ? prev.map((n) => (n.id === saved.id ? saved : n))
        : [saved, ...prev];
    });
  };

  const handleQuickCreateNote = (dateYMD: string, text: string) => {
    triggerHaptic();
    const nowIso = new Date().toISOString();
    const quick: DailyNote = {
      id: `note-${Date.now()}`,
      date: dateYMD,
      title: text.length > 22 ? `${text.slice(0, 22)}...` : text,
      content: text,
      mood: 'focused',
      tags: ['隨手記'],
      checklist: [],
      pinned: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    updateNotes((prev) => [quick, ...prev]);
  };

  const handleDeleteNote = (id: string) => {
    triggerHaptic();
    updateNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleToggleNoteChecklist = (noteId: string, itemId: string) => {
    triggerHaptic();
    updateNotes((prev) =>
      prev.map((n) =>
        n.id === noteId
          ? {
              ...n,
              checklist: n.checklist.map((c) =>
                c.id === itemId ? { ...c, done: !c.done } : c
              ),
              updatedAt: new Date().toISOString(),
            }
          : n
      )
    );
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next).catch(() => {});
      return next;
    });
  };

  const handleChangeLayout = (layoutMode: LayoutMode) => {
    triggerHaptic();
    handleUpdateSettings({ layoutMode });
  };

  const handleAddCategory = (cat: Category) => {
    triggerHaptic();
    setCategories((prev) => {
      const next = [...prev, cat];
      saveCategories(next).catch(() => {});
      return next;
    });
  };

  const handleDeleteCategory = (id: string) => {
    triggerHaptic();
    setCategories((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveCategories(next).catch(() => {});
      return next;
    });
  };

  const handleRestoreBackup = (data: {
    events: CountdownEvent[];
    notes: DailyNote[];
    categories: Category[];
    settings: AppSettings;
  }) => {
    setEvents(data.events);
    setNotes(data.notes);
    setCategories(data.categories);
    setSettings(data.settings);
    saveAllLocalData(data).catch(() => {});
  };

  const handleResetSampleData = () => {
    const fresh = {
      events: createSeedEvents(),
      notes: createSeedNotes(),
      categories: DEFAULT_CATEGORIES,
      settings: DEFAULT_SETTINGS,
    };
    handleRestoreBackup(fresh);
  };

  if (loading) {
    return (
      <View
        style={[
          styles.loadingWrap,
          { backgroundColor: theme.bg },
        ]}
      >
        <ActivityIndicator color={theme.accent} size="large" />
      </View>
    );
  }

  const tabs: {
    key: TabKey;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
  }[] = [
    {
      key: 'countdown',
      label: '倒數',
      icon: 'hourglass-outline',
      activeIcon: 'hourglass',
    },
    {
      key: 'notes',
      label: '便條',
      icon: 'document-text-outline',
      activeIcon: 'document-text',
    },
    {
      key: 'calendar',
      label: '日曆',
      icon: 'calendar-outline',
      activeIcon: 'calendar',
    },
    {
      key: 'studio',
      label: '自定義',
      icon: 'color-palette-outline',
      activeIcon: 'color-palette',
    },
  ];

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.bg }]}
      edges={['top', 'left', 'right']}
    >
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />

      <View style={styles.content}>
        {activeTab === 'countdown' ? (
          <CountdownScreen
            events={events}
            categories={categories}
            settings={settings}
            theme={theme}
            now={now}
            onSelectEvent={(ev) => setDetailEventId(ev.id)}
            onAddEvent={() => {
              setEditingEvent(null);
              setEventDefaultDate(undefined);
              setEventEditorOpen(true);
            }}
            onCycleEventUnit={handleCycleEventUnit}
            onChangeLayout={handleChangeLayout}
          />
        ) : null}

        {activeTab === 'notes' ? (
          <DailyNotesScreen
            notes={notes}
            events={events}
            settings={settings}
            theme={theme}
            onAddNote={(dateYMD) => {
              setEditingNote(null);
              setNoteDefaultDate(dateYMD);
              setNoteEditorOpen(true);
            }}
            onQuickCreateNote={handleQuickCreateNote}
            onEditNote={(note) => {
              setEditingNote(note);
              setNoteDefaultDate(note.date);
              setNoteEditorOpen(true);
            }}
            onToggleChecklistItem={handleToggleNoteChecklist}
          />
        ) : null}

        {activeTab === 'calendar' ? (
          <CalendarScreen
            events={events}
            notes={notes}
            settings={settings}
            theme={theme}
            onSelectEvent={(ev) => setDetailEventId(ev.id)}
            onSelectNote={(note) => {
              setEditingNote(note);
              setNoteDefaultDate(note.date);
              setNoteEditorOpen(true);
            }}
            onAddEventForDate={(ymd) => {
              setEditingEvent(null);
              setEventDefaultDate(ymd);
              setEventEditorOpen(true);
            }}
            onAddNoteForDate={(ymd) => {
              setEditingNote(null);
              setNoteDefaultDate(ymd);
              setNoteEditorOpen(true);
            }}
          />
        ) : null}

        {activeTab === 'studio' ? (
          <StudioScreen
            settings={settings}
            categories={categories}
            events={events}
            notes={notes}
            theme={theme}
            onUpdateSettings={handleUpdateSettings}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
            onRestoreBackup={handleRestoreBackup}
            onResetSampleData={handleResetSampleData}
          />
        ) : null}
      </View>

      {/* Bottom Tab Bar */}
      <SafeAreaView
        edges={['bottom']}
        style={[
          styles.tabBarWrap,
          {
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
          },
        ]}
      >
        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => {
                  triggerHaptic();
                  setActiveTab(tab.key);
                }}
                style={[
                  styles.tabItem,
                  active && {
                    backgroundColor: theme.accentSoft,
                    borderRadius: theme.radiusPill,
                  },
                ]}
              >
                <Ionicons
                  name={active ? tab.activeIcon : tab.icon}
                  size={20}
                  color={active ? theme.accent : theme.textMuted}
                />
                <Text
                  style={[
                    styles.tabLabel,
                    {
                      color: active ? theme.accent : theme.textMuted,
                      fontWeight: active ? '700' : '500',
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>

      {/* Modals */}
      <EventDetailModal
        visible={Boolean(detailEvent)}
        event={detailEvent}
        category={detailCategory}
        theme={theme}
        now={now}
        onClose={() => setDetailEventId(null)}
        onEdit={() => {
          if (!detailEvent) return;
          const target = detailEvent;
          setDetailEventId(null);
          setEditingEvent(target);
          setEventEditorOpen(true);
        }}
        onTogglePin={() => {
          if (detailEvent) handleTogglePinEvent(detailEvent.id);
        }}
        onToggleMilestone={(msId) => {
          if (detailEvent) handleToggleMilestone(detailEvent.id, msId);
        }}
      />

      <EventEditorModal
        visible={eventEditorOpen}
        initialEvent={editingEvent}
        defaultDate={eventDefaultDate}
        categories={categories}
        theme={theme}
        onClose={() => setEventEditorOpen(false)}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
      />

      <NoteEditorModal
        visible={noteEditorOpen}
        initialNote={editingNote}
        defaultDate={noteDefaultDate}
        showPrompt={settings.dailyPromptEnabled}
        theme={theme}
        onClose={() => setNoteEditorOpen(false)}
        onSave={handleSaveNote}
        onDelete={handleDeleteNote}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1 },
  tabBarWrap: {
    borderTopWidth: 1,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
  },
  tabLabel: {
    fontSize: 12,
  },
});
