import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  BackHandler,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { NotoSerifSC_400Regular } from '@expo-google-fonts/noto-serif-sc/400Regular';
import { NotoSerifSC_700Bold } from '@expo-google-fonts/noto-serif-sc/700Bold';
import { NotoSansSC_700Bold } from '@expo-google-fonts/noto-sans-sc/700Bold';
import { NotoSansSC_900Black } from '@expo-google-fonts/noto-sans-sc/900Black';
import {
  AppSettings,
  CountdownEvent,
  DailyNote,
  TabKey,
} from './src/types';
import { DEFAULT_SETTINGS } from './src/data/seedData';
import {
  loadAllLocalData,
  saveAllLocalData,
  saveEvents,
  saveNotes,
  saveSettings,
} from './src/storage/localStore';
import {
  applyFontStyle,
  getFontScale,
  MINIMAL_THEMES,
} from './src/theme/styles';
import { TRANSLATIONS } from './src/i18n/translations';
import { syncAllEventNotifications } from './src/utils/notifications';
import { nextDisplayUnit } from './src/utils/dateEngine';
import {
  configureDynamicAppIcon,
  stopDynamicAppIcon,
} from './src/utils/dynamicIcon';
import { checkGithubUpdate, UpdateCheckResult } from './src/utils/updater';
import { CountdownScreen } from './src/screens/CountdownScreen';
import { DailyNotesScreen } from './src/screens/DailyNotesScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { EventDetailModal } from './src/components/EventDetailModal';
import { EventEditorModal } from './src/components/EventEditorModal';
import { NoteEditorModal } from './src/components/NoteEditorModal';
import { NoteShareModal } from './src/components/NoteShareModal';

const TAB_KEYS: TabKey[] = ['countdown', 'notes', 'settings'];

function MainApp() {
  const { width } = useWindowDimensions();
  const pagerRef = useRef<ScrollView>(null);

  const [fontsLoaded] = useFonts({
    NotoSerifSC_400Regular,
    NotoSerifSC_700Bold,
    NotoSansSC_700Bold,
    NotoSansSC_900Black,
  });

  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [events, setEvents] = useState<CountdownEvent[]>([]);
  const [notes, setNotes] = useState<DailyNote[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [updateInfo, setUpdateInfo] = useState<UpdateCheckResult | null>(null);

  const [detailEventId, setDetailEventId] = useState<string | null>(null);
  const [returnToDetailId, setReturnToDetailId] = useState<string | null>(null);
  const [eventEditorOpen, setEventEditorOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CountdownEvent | null>(null);

  const [noteEditorOpen, setNoteEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<DailyNote | null>(null);
  const [noteDefaultDate, setNoteDefaultDate] = useState<string | undefined>(
    undefined
  );
  const [sharingNote, setSharingNote] = useState<DailyNote | null>(null);
  const [pagerLocked, setPagerLocked] = useState(false);

  const tapHaptic = () => {
    if (settings.hapticsEnabled && Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
  };

  useEffect(() => {
    loadAllLocalData().then((data) => {
      setEvents(data.events);
      setNotes(data.notes);
      setSettings(data.settings);
      setLoading(false);
    });
  }, []);

  // Silent GitHub release check on startup
  useEffect(() => {
    checkGithubUpdate()
      .then((res) => setUpdateInfo(res))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (loading) return;
    void configureDynamicAppIcon(settings.autoDynamicIcon);

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void configureDynamicAppIcon(settings.autoDynamicIcon);
      }
    });
    return () => {
      sub.remove();
      stopDynamicAppIcon();
    };
  }, [loading, settings.autoDynamicIcon]);

  useEffect(() => {
    if (loading) return;
    syncAllEventNotifications(
      events,
      settings.notificationsEnabled,
      settings.language
    ).catch(() => {});
  }, [loading, events, settings.notificationsEnabled, settings.language]);

  const closeEventEditor = () => {
    setEventEditorOpen(false);
    if (returnToDetailId) {
      setDetailEventId(returnToDetailId);
      setReturnToDetailId(null);
    }
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sharingNote) {
        setSharingNote(null);
        return true;
      }
      if (eventEditorOpen) {
        closeEventEditor();
        return true;
      }
      if (noteEditorOpen) {
        setNoteEditorOpen(false);
        return true;
      }
      if (detailEventId) {
        setDetailEventId(null);
        return true;
      }
      if (activeIndex !== 0) {
        goToTab(0);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [
    sharingNote,
    eventEditorOpen,
    returnToDetailId,
    noteEditorOpen,
    detailEventId,
    activeIndex,
  ]);

  const theme = useMemo(() => {
    const base = MINIMAL_THEMES[settings.themeId] ?? MINIMAL_THEMES.japanese;
    return applyFontStyle(base, settings.fontStyle);
  }, [settings.themeId, settings.fontStyle]);

  const fontScale = useMemo(
    () => getFontScale(settings.fontSize),
    [settings.fontSize]
  );

  const t = useMemo(
    () => TRANSLATIONS[settings.language] ?? TRANSLATIONS['zh-HK'],
    [settings.language]
  );

  const detailEvent = useMemo(
    () => events.find((e) => e.id === detailEventId) || null,
    [events, detailEventId]
  );

  const goToTab = (idx: number) => {
    tapHaptic();
    setActiveIndex(idx);
    pagerRef.current?.scrollTo({ x: idx * width, animated: true });
  };

  const handlePagerEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / Math.max(width, 1));
    if (idx >= 0 && idx < TAB_KEYS.length && idx !== activeIndex) {
      tapHaptic();
      setActiveIndex(idx);
    }
  };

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
    tapHaptic();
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
    tapHaptic();
    setReturnToDetailId(null);
    setDetailEventId(null);
    setEventEditorOpen(false);
    updateEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const handleTogglePinEvent = (id: string) => {
    tapHaptic();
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

  const handleCycleDisplayUnit = (id: string) => {
    tapHaptic();
    updateEvents((prev) =>
      prev.map((e) =>
        e.id === id
          ? { ...e, displayUnit: nextDisplayUnit(e.displayUnit) }
          : e
      )
    );
  };

  const handleSaveNote = (saved: DailyNote) => {
    tapHaptic();
    updateNotes((prev) => {
      const exists = prev.some((n) => n.id === saved.id);
      return exists
        ? prev.map((n) => (n.id === saved.id ? saved : n))
        : [saved, ...prev];
    });
  };

  const handleQuickCreateNote = (dateYMD: string, text: string) => {
    tapHaptic();
    const nowIso = new Date().toISOString();
    updateNotes((prev) => [
      {
        id: `note-${Date.now()}`,
        date: dateYMD,
        content: text,
        pinned: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      ...prev,
    ]);
  };

  const handleDeleteNote = (id: string) => {
    tapHaptic();
    updateNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    const nextHaptics = patch.hapticsEnabled ?? settings.hapticsEnabled;
    if (nextHaptics && Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next).catch(() => {});
      return next;
    });
  };

  const handleRestoreBackup = (data: {
    events: CountdownEvent[];
    notes: DailyNote[];
    settings: AppSettings;
  }) => {
    setEvents(data.events);
    setNotes(data.notes);
    setSettings(data.settings);
    saveAllLocalData(data).catch(() => {});
  };

  const handleClearAllData = () => {
    handleRestoreBackup({
      events: [],
      notes: [],
      settings,
    });
  };

  if (loading || !fontsLoaded) {
    return (
      <View style={[styles.loadingWrap, { backgroundColor: theme.bg }]}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  const tabs: {
    key: TabKey;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
    showDot?: boolean;
  }[] = [
    {
      key: 'countdown',
      label: t.tabCountdown,
      icon: 'calendar-clear-outline',
      activeIcon: 'calendar-clear',
    },
    {
      key: 'notes',
      label: t.tabNotes,
      icon: 'create-outline',
      activeIcon: 'create',
    },
    {
      key: 'settings',
      label: t.tabSettings,
      icon: 'options-outline',
      activeIcon: 'options',
      showDot: Boolean(updateInfo?.hasUpdate),
    },
  ];

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.bg }]}
      edges={['top', 'left', 'right']}
    >
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />

      <ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        bounces={false}
        overScrollMode="never"
        scrollEnabled={!pagerLocked}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handlePagerEnd}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        <View style={{ width, flex: 1 }}>
          <CountdownScreen
            events={events}
            theme={theme}
            fontScale={fontScale}
            hapticsEnabled={settings.hapticsEnabled}
            t={t}
            lang={settings.language}
            onSelectEvent={(ev) => setDetailEventId(ev.id)}
            onDeleteEvent={handleDeleteEvent}
            onSwipeStateChange={setPagerLocked}
            onAddEvent={() => {
              setReturnToDetailId(null);
              setEditingEvent(null);
              setEventEditorOpen(true);
            }}
          />
        </View>

        <View style={{ width, flex: 1 }}>
          <DailyNotesScreen
            notes={notes}
            theme={theme}
            fontScale={fontScale}
            hapticsEnabled={settings.hapticsEnabled}
            t={t}
            lang={settings.language}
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
            onShareNote={(note) => setSharingNote(note)}
          />
        </View>

        <View style={{ width, flex: 1 }}>
          <SettingsScreen
            settings={settings}
            events={events}
            notes={notes}
            theme={theme}
            fontScale={fontScale}
            t={t}
            updateInfo={updateInfo}
            onUpdateInfoChange={setUpdateInfo}
            onUpdateSettings={handleUpdateSettings}
            onRestoreBackup={handleRestoreBackup}
            onClearAllData={handleClearAllData}
          />
        </View>
      </ScrollView>

      <SafeAreaView
        edges={['bottom']}
        style={[
          styles.tabBarWrap,
          {
            backgroundColor: theme.bg,
            borderTopColor: theme.hairline,
          },
        ]}
      >
        <View style={styles.tabBar}>
          {tabs.map((tab, idx) => {
            const active = activeIndex === idx;
            return (
              <Pressable
                key={tab.key}
                onPress={() => goToTab(idx)}
                style={styles.tabItem}
              >
                <View style={styles.iconWrap}>
                  <Ionicons
                    name={active ? tab.activeIcon : tab.icon}
                    size={20}
                    color={active ? theme.accent : theme.textMuted}
                  />
                  {tab.showDot ? <View style={styles.tabRedDot} /> : null}
                </View>
                <Text
                  style={{
                    fontSize: Math.round(11 * fontScale),
                    color: active ? theme.accent : theme.textMuted,
                    fontFamily: active ? theme.fontBold : theme.fontRegular,
                    fontWeight: theme.fontBold ? undefined : (active ? '600' : '400'),
                    includeFontPadding: false,
                  }}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>

      <EventDetailModal
        visible={Boolean(detailEvent)}
        event={detailEvent}
        theme={theme}
        fontScale={fontScale}
        t={t}
        lang={settings.language}
        onClose={() => setDetailEventId(null)}
        onEdit={() => {
          if (!detailEvent) return;
          const target = detailEvent;
          setReturnToDetailId(target.id);
          setDetailEventId(null);
          setEditingEvent(target);
          setEventEditorOpen(true);
        }}
        onTogglePin={() => {
          if (detailEvent) handleTogglePinEvent(detailEvent.id);
        }}
        onCycleDisplayUnit={() => {
          if (detailEvent) handleCycleDisplayUnit(detailEvent.id);
        }}
      />

      <EventEditorModal
        visible={eventEditorOpen}
        initialEvent={editingEvent}
        globalNotificationsEnabled={settings.notificationsEnabled}
        hapticsEnabled={settings.hapticsEnabled}
        theme={theme}
        fontScale={fontScale}
        t={t}
        onClose={closeEventEditor}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
      />

      <NoteEditorModal
        visible={noteEditorOpen}
        initialNote={editingNote}
        defaultDate={noteDefaultDate}
        hapticsEnabled={settings.hapticsEnabled}
        theme={theme}
        fontScale={fontScale}
        t={t}
        onClose={() => setNoteEditorOpen(false)}
        onSave={handleSaveNote}
        onDelete={handleDeleteNote}
        onShare={(note) => setSharingNote(note)}
      />

      <NoteShareModal
        visible={Boolean(sharingNote)}
        note={sharingNote}
        theme={theme}
        fontScale={fontScale}
        t={t}
        lang={settings.language}
        onClose={() => setSharingNote(null)}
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
  tabBarWrap: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tabBar: {
    flexDirection: 'row',
    paddingVertical: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    position: 'relative',
  },
  tabRedDot: {
    position: 'absolute',
    top: -1,
    right: -4,
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: '#EF4444',
  },
});
