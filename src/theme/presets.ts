import { Platform } from 'react-native';
import { AppSettings, CornerStyleId, FontStyleId, NoteMood, ThemePresetId } from '../types';

export interface ThemePalette {
  id: ThemePresetId;
  name: string;
  isDark: boolean;
  bg: string;
  surface: string;
  card: string;
  cardElevated: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  defaultAccent: string;
  success: string;
  danger: string;
  warning: string;
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePalette> = {
  obsidian: {
    id: 'obsidian',
    name: '黑曜橘',
    isDark: true,
    bg: '#0B0E14',
    surface: '#121620',
    card: '#171C28',
    cardElevated: '#1F2636',
    border: 'rgba(255,255,255,0.08)',
    borderStrong: 'rgba(255,255,255,0.16)',
    text: '#F3F5F8',
    textSecondary: '#A4AEC0',
    textMuted: '#687387',
    defaultAccent: '#FF6600',
    success: '#00C087',
    danger: '#F45B69',
    warning: '#F59E0B',
  },
  oled: {
    id: 'oled',
    name: '極致純黑',
    isDark: true,
    bg: '#000000',
    surface: '#0C0C0E',
    card: '#141418',
    cardElevated: '#1D1D24',
    border: 'rgba(255,255,255,0.09)',
    borderStrong: 'rgba(255,255,255,0.18)',
    text: '#FFFFFF',
    textSecondary: '#A1A1AA',
    textMuted: '#63636E',
    defaultAccent: '#FF6600',
    success: '#10B981',
    danger: '#EF4444',
    warning: '#F59E0B',
  },
  slate: {
    id: 'slate',
    name: '深岩藍',
    isDark: true,
    bg: '#0F172A',
    surface: '#162036',
    card: '#1E293B',
    cardElevated: '#27354D',
    border: 'rgba(148,163,184,0.14)',
    borderStrong: 'rgba(148,163,184,0.28)',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    defaultAccent: '#38BDF8',
    success: '#34D399',
    danger: '#FB7185',
    warning: '#FBBF24',
  },
  forest: {
    id: 'forest',
    name: '暮林深綠',
    isDark: true,
    bg: '#0B1310',
    surface: '#111D18',
    card: '#172720',
    cardElevated: '#20352C',
    border: 'rgba(167,243,208,0.10)',
    borderStrong: 'rgba(167,243,208,0.22)',
    text: '#ECFDF5',
    textSecondary: '#9EC5B4',
    textMuted: '#618274',
    defaultAccent: '#10B981',
    success: '#34D399',
    danger: '#F87171',
    warning: '#FBBF24',
  },
  warmPaper: {
    id: 'warmPaper',
    name: '暖紙手帳',
    isDark: false,
    bg: '#F6F3EC',
    surface: '#EFECE3',
    card: '#FFFFFF',
    cardElevated: '#FAF8F3',
    border: 'rgba(28,25,23,0.08)',
    borderStrong: 'rgba(28,25,23,0.18)',
    text: '#1C1917',
    textSecondary: '#57534E',
    textMuted: '#8C857B',
    defaultAccent: '#EA580C',
    success: '#059669',
    danger: '#DC2626',
    warning: '#D97706',
  },
  minimalLight: {
    id: 'minimalLight',
    name: '極簡純白',
    isDark: false,
    bg: '#F8FAFC',
    surface: '#F1F5F9',
    card: '#FFFFFF',
    cardElevated: '#FFFFFF',
    border: 'rgba(15,23,42,0.08)',
    borderStrong: 'rgba(15,23,42,0.16)',
    text: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#94A3B8',
    defaultAccent: '#FF6600',
    success: '#059669',
    danger: '#E11D48',
    warning: '#D97706',
  },
};

export const ACCENT_SWATCHES = [
  { name: '終端橘', hex: '#FF6600' },
  { name: '翡翠綠', hex: '#00C087' },
  { name: '晴空藍', hex: '#3B82F6' },
  { name: '冰川青', hex: '#06B6D4' },
  { name: '珊瑚紅', hex: '#F43F5E' },
  { name: '琥珀金', hex: '#F59E0B' },
  { name: '暮光紫', hex: '#8B5CF6' },
  { name: '櫻花粉', hex: '#EC4899' },
  { name: '霧銀灰', hex: '#94A3B8' },
  { name: '萊姆綠', hex: '#84CC16' },
];

export interface CardGradientPreset {
  id: string;
  name: string;
  colors: [string, string];
}

export const CARD_GRADIENTS: CardGradientPreset[] = [
  { id: 'none', name: '純色霧面', colors: ['transparent', 'transparent'] },
  { id: 'ember', name: '餘燼橘', colors: ['#2C1710', '#141720'] },
  { id: 'midnight', name: '午夜藍', colors: ['#122238', '#111622'] },
  { id: 'emerald', name: '深林綠', colors: ['#0F2922', '#111720'] },
  { id: 'plum', name: '暗夜紫', colors: ['#241733', '#131622'] },
  { id: 'crimson', name: '酒紅暮', colors: ['#2D141C', '#141620'] },
  { id: 'amber', name: '暖琥珀', colors: ['#2B2110', '#141720'] },
  { id: 'steel', name: '冷鋼灰', colors: ['#222938', '#131720'] },
];

export const MOOD_META: Record<
  NoteMood,
  { label: string; emoji: string; color: string }
> = {
  focused: { label: '專注', emoji: '🎯', color: '#FF6600' },
  calm: { label: '平靜', emoji: '🌿', color: '#00C087' },
  happy: { label: '開心', emoji: '☀️', color: '#F59E0B' },
  energized: { label: '充實', emoji: '⚡', color: '#3B82F6' },
  reflective: { label: '靈感', emoji: '✨', color: '#8B5CF6' },
  tired: { label: '放空', emoji: '🌙', color: '#94A3B8' },
};

export interface ResolvedTheme extends ThemePalette {
  accent: string;
  accentSoft: string;
  radiusSm: number;
  radiusMd: number;
  radiusLg: number;
  radiusPill: number;
  numeralFont?: string;
  headingFont?: string;
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(255,102,0,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function getRadii(cornerStyle: CornerStyleId) {
  switch (cornerStyle) {
    case 'sharp':
      return { radiusSm: 6, radiusMd: 10, radiusLg: 12, radiusPill: 8 };
    case 'pill':
      return { radiusSm: 14, radiusMd: 22, radiusLg: 28, radiusPill: 999 };
    case 'balanced':
    default:
      return { radiusSm: 10, radiusMd: 16, radiusLg: 20, radiusPill: 999 };
  }
}

export function getFonts(fontStyle: FontStyleId): {
  numeralFont?: string;
  headingFont?: string;
} {
  if (fontStyle === 'mono') {
    const mono = Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'monospace',
    });
    return { numeralFont: mono, headingFont: mono };
  }
  if (fontStyle === 'serif') {
    const serif = Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'Georgia',
    });
    return { numeralFont: serif, headingFont: serif };
  }
  return { numeralFont: undefined, headingFont: undefined };
}

export function resolveTheme(settings: AppSettings): ResolvedTheme {
  const base = THEME_PRESETS[settings.themeId] ?? THEME_PRESETS.obsidian;
  const accent = settings.accentColor || base.defaultAccent;
  const radii = getRadii(settings.cornerStyle);
  const fonts = getFonts(settings.fontStyle);
  return {
    ...base,
    accent,
    accentSoft: hexToRgba(accent, base.isDark ? 0.16 : 0.12),
    ...radii,
    ...fonts,
  };
}
