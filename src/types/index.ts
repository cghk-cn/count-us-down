export type CountdownMode = 'countdown' | 'countup';

export type RepeatRule = 'none' | 'weekly' | 'monthly' | 'yearly';

export type DisplayUnit = 'days' | 'weeks' | 'months' | 'workdays' | 'percent' | 'hms';

export type CardStylePreset = 'matte' | 'gradient' | 'outline' | 'flip';

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}

export interface CountdownEvent {
  id: string;
  title: string;
  subtitle?: string;
  targetDate: string; // YYYY-MM-DD
  targetTime?: string; // HH:mm (optional)
  startDate?: string; // YYYY-MM-DD (optional, for progress bar)
  mode: CountdownMode;
  repeat: RepeatRule;
  categoryId: string;
  emoji: string;
  accentColor?: string;
  gradientId?: string;
  cardStyle?: CardStylePreset;
  displayUnit: DisplayUnit;
  pinned: boolean;
  milestones: Milestone[];
  note?: string;
  createdAt: string;
}

export type NoteMood =
  | 'focused'
  | 'calm'
  | 'happy'
  | 'energized'
  | 'reflective'
  | 'tired';

export interface NoteCheckItem {
  id: string;
  text: string;
  done: boolean;
}

export interface DailyNote {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  mood: NoteMood;
  tags: string[];
  checklist: NoteCheckItem[];
  pinned: boolean;
  colorAccent?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export type ThemePresetId =
  | 'obsidian'
  | 'oled'
  | 'slate'
  | 'forest'
  | 'warmPaper'
  | 'minimalLight';

export type FontStyleId = 'sans' | 'mono' | 'serif';

export type CornerStyleId = 'sharp' | 'balanced' | 'pill';

export type LayoutMode = 'cards' | 'grid' | 'timeline';

export interface AppSettings {
  themeId: ThemePresetId;
  accentColor: string;
  fontStyle: FontStyleId;
  cornerStyle: CornerStyleId;
  layoutMode: LayoutMode;
  showYearProgress: boolean;
  showLiveSeconds: boolean;
  defaultDisplayUnit: DisplayUnit;
  weekStartsOnMonday: boolean;
  userDisplayName: string;
  dailyPromptEnabled: boolean;
}

export interface AppBackupPayload {
  version: number;
  exportedAt: string;
  events: CountdownEvent[];
  notes: DailyNote[];
  categories: Category[];
  settings: AppSettings;
}

export type TabKey = 'countdown' | 'notes' | 'calendar' | 'studio';
