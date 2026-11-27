import { AestheticThemeId, FontSizePreset } from '../types';

export interface MinimalTheme {
  id: AestheticThemeId;
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  hairline: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentText: string;
  badgeBg: string;
  badgeText: string;
  countupBg: string;
  countupText: string;
  posterHeaderBg: string;
  posterHeaderText: string;
  posterBodyBg: string;
  posterBodyText: string;
  posterSubText: string;
  danger: string;
  // Tactile rounded soft-fill action buttons
  btnSoftBg: string;
  btnSoftText: string;
  btnSaveBg: string;
  btnSaveText: string;
  btnDangerBg: string;
  btnDangerText: string;
  // Typography
  fontRegular: string | undefined;
  fontMedium: string | undefined;
  fontBold: string | undefined;
  isBoldSans: boolean;
  isSharp: boolean;
  useSoftShadow: boolean;
}

const SONGTI_REG = 'NotoSerifSC_400Regular';
const SONGTI_SEMI = 'NotoSerifSC_700Bold';
const SONGTI_BOLD = 'NotoSerifSC_700Bold';

export const MINIMAL_THEMES: Record<AestheticThemeId, MinimalTheme> = {
  japanese: {
    id: 'japanese',
    isDark: false,
    bg: '#F7F5F0',
    surface: '#FDFCF9',
    surfaceAlt: '#EFECE4',
    hairline: 'rgba(35,33,30,0.09)',
    text: '#23211E',
    textSecondary: '#66615A',
    textMuted: '#9B958C',
    accent: '#7D634B',
    accentText: '#FFFFFF',
    badgeBg: '#EAE4DA',
    badgeText: '#5C4734',
    countupBg: '#E6ECE6',
    countupText: '#3B5C47',
    posterHeaderBg: '#7D634B',
    posterHeaderText: '#FAF8F4',
    posterBodyBg: '#FDFCF9',
    posterBodyText: '#23211E',
    posterSubText: '#8C857B',
    danger: '#B84A39',
    btnSoftBg: '#ECE8DF',
    btnSoftText: '#4F4942',
    btnSaveBg: '#E5DDD1',
    btnSaveText: '#5C4734',
    btnDangerBg: '#F4E3E0',
    btnDangerText: '#B84A39',
    fontRegular: SONGTI_REG,
    fontMedium: SONGTI_SEMI,
    fontBold: SONGTI_BOLD,
    isBoldSans: false,
    isSharp: false,
    useSoftShadow: false,
  },
  korean: {
    id: 'korean',
    isDark: false,
    bg: '#FAF8F5',
    surface: '#FFFFFF',
    surfaceAlt: '#F3EFEA',
    hairline: 'rgba(62,54,48,0.06)',
    text: '#2C2623',
    textSecondary: '#7D736C',
    textMuted: '#B0A69F',
    accent: '#9E8576',
    accentText: '#FFFFFF',
    badgeBg: '#F4EDE8',
    badgeText: '#846A5B',
    countupBg: '#EDF3EE',
    countupText: '#5A7D65',
    posterHeaderBg: '#B79F90',
    posterHeaderText: '#FFFFFF',
    posterBodyBg: '#FFFFFF',
    posterBodyText: '#2C2623',
    posterSubText: '#9C918A',
    danger: '#C8645B',
    btnSoftBg: '#F1ECE6',
    btnSoftText: '#6A6059',
    btnSaveBg: '#EFE5DE',
    btnSaveText: '#7D6354',
    btnDangerBg: '#F9E8E6',
    btnDangerText: '#C8645B',
    fontRegular: SONGTI_REG,
    fontMedium: SONGTI_SEMI,
    fontBold: SONGTI_BOLD,
    isBoldSans: false,
    isSharp: false,
    useSoftShadow: true,
  },
  freshGreen: {
    id: 'freshGreen',
    isDark: false,
    bg: '#F2F7F4',
    surface: '#FFFFFF',
    surfaceAlt: '#E6F0EA',
    hairline: 'rgba(24,44,37,0.08)',
    text: '#182C25',
    textSecondary: '#547065',
    textMuted: '#89A398',
    accent: '#2D8A5B',
    accentText: '#FFFFFF',
    badgeBg: '#DFF0E7',
    badgeText: '#1F6E47',
    countupBg: '#E5EEF5',
    countupText: '#2B6282',
    posterHeaderBg: '#2D8A5B',
    posterHeaderText: '#F6FBF8',
    posterBodyBg: '#FFFFFF',
    posterBodyText: '#182C25',
    posterSubText: '#6F8B7F',
    danger: '#C94E4E',
    btnSoftBg: '#E4EFE9',
    btnSoftText: '#3A574C',
    btnSaveBg: '#D6ECE0',
    btnSaveText: '#1C6B43',
    btnDangerBg: '#F7E5E5',
    btnDangerText: '#C94E4E',
    fontRegular: SONGTI_REG,
    fontMedium: SONGTI_SEMI,
    fontBold: SONGTI_BOLD,
    isBoldSans: false,
    isSharp: false,
    useSoftShadow: true,
  },
  neon: {
    id: 'neon',
    isDark: true,
    bg: '#09090B',
    surface: '#131317',
    surfaceAlt: '#1D1D23',
    hairline: 'rgba(255,255,255,0.12)',
    text: '#F5F5F7',
    textSecondary: '#A1A1AA',
    textMuted: '#63636E',
    accent: '#D9FF00',
    accentText: '#09090B',
    badgeBg: '#D9FF00',
    badgeText: '#09090B',
    countupBg: '#24242C',
    countupText: '#E4E4E7',
    posterHeaderBg: '#16161B',
    posterHeaderText: '#D9FF00',
    posterBodyBg: '#0E0E12',
    posterBodyText: '#F5F5F7',
    posterSubText: '#8A8A96',
    danger: '#FF3B5C',
    btnSoftBg: '#22222A',
    btnSoftText: '#D4D4D8',
    btnSaveBg: 'rgba(217,255,0,0.16)',
    btnSaveText: '#D9FF00',
    btnDangerBg: 'rgba(255,59,92,0.18)',
    btnDangerText: '#FF5C77',
    fontRegular: undefined,
    fontMedium: undefined,
    fontBold: undefined,
    isBoldSans: true,
    isSharp: true,
    useSoftShadow: false,
  },
  pureMono: {
    id: 'pureMono',
    isDark: false,
    bg: '#FFFFFF',
    surface: '#FAFAFA',
    surfaceAlt: '#F2F2F2',
    hairline: 'rgba(0,0,0,0.08)',
    text: '#111111',
    textSecondary: '#666666',
    textMuted: '#A3A3A3',
    accent: '#111111',
    accentText: '#FFFFFF',
    badgeBg: '#111111',
    badgeText: '#FFFFFF',
    countupBg: '#EFEFEF',
    countupText: '#333333',
    posterHeaderBg: '#111111',
    posterHeaderText: '#FFFFFF',
    posterBodyBg: '#FFFFFF',
    posterBodyText: '#111111',
    posterSubText: '#888888',
    danger: '#D93025',
    btnSoftBg: '#F0F0F0',
    btnSoftText: '#333333',
    btnSaveBg: '#E6E6E6',
    btnSaveText: '#111111',
    btnDangerBg: '#FCE8E6',
    btnDangerText: '#D93025',
    fontRegular: SONGTI_REG,
    fontMedium: SONGTI_SEMI,
    fontBold: SONGTI_BOLD,
    isBoldSans: false,
    isSharp: true,
    useSoftShadow: false,
  },
};

export function getFontScale(preset: FontSizePreset): number {
  switch (preset) {
    case 'medium':
      return 1.14;
    case 'large':
      return 1.28;
    case 'small':
    default:
      return 1.0;
  }
}
