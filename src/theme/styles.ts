import { AestheticThemeId, FontSizePreset, FontStylePreset } from '../types';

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
  monthsBg: string;
  monthsText: string;
  yearsMonthsBg: string;
  yearsMonthsText: string;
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

const BOLD_SANS_REG = 'NotoSansSC_700Bold';
const BOLD_SANS_MED = 'NotoSansSC_700Bold';
const BOLD_SANS_BLACK = 'NotoSansSC_900Black';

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
    monthsBg: '#ECE6D6',
    monthsText: '#6F5A2E',
    yearsMonthsBg: '#EFE2DC',
    yearsMonthsText: '#7C4E3E',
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
    monthsBg: '#F3ECE0',
    monthsText: '#866D49',
    yearsMonthsBg: '#F2E8EA',
    yearsMonthsText: '#8A606A',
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
    monthsBg: '#DFEFEF',
    monthsText: '#1E6B6B',
    yearsMonthsBg: '#E7F0DD',
    yearsMonthsText: '#4A6E26',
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
  calmSea: {
    id: 'calmSea',
    isDark: false,
    bg: '#F1F7FA',
    surface: '#FFFFFF',
    surfaceAlt: '#E3EFF5',
    hairline: 'rgba(23,44,58,0.08)',
    text: '#172C3A',
    textSecondary: '#526C7B',
    textMuted: '#87A1AF',
    accent: '#2D7FA8',
    accentText: '#FFFFFF',
    badgeBg: '#DDEEF7',
    badgeText: '#1E6486',
    monthsBg: '#DFEEF0',
    monthsText: '#1F6973',
    yearsMonthsBg: '#E4E8F6',
    yearsMonthsText: '#3B538F',
    countupBg: '#E5EEF5',
    countupText: '#2B6282',
    posterHeaderBg: '#2D7FA8',
    posterHeaderText: '#F5FAFC',
    posterBodyBg: '#FFFFFF',
    posterBodyText: '#172C3A',
    posterSubText: '#6B8796',
    danger: '#C94E4E',
    btnSoftBg: '#E3EFF5',
    btnSoftText: '#385468',
    btnSaveBg: '#D8EAF4',
    btnSaveText: '#1B6385',
    btnDangerBg: '#F7E5E5',
    btnDangerText: '#C94E4E',
    fontRegular: SONGTI_REG,
    fontMedium: SONGTI_SEMI,
    fontBold: SONGTI_BOLD,
    isBoldSans: false,
    isSharp: false,
    useSoftShadow: true,
  },
  softPink: {
    id: 'softPink',
    isDark: false,
    bg: '#FDF4F6',
    surface: '#FFFFFF',
    surfaceAlt: '#F8E7EC',
    hairline: 'rgba(72,35,48,0.08)',
    text: '#38232B',
    textSecondary: '#795F68',
    textMuted: '#AD909A',
    accent: '#C46A85',
    accentText: '#FFFFFF',
    badgeBg: '#F9E3EA',
    badgeText: '#9E4A66',
    monthsBg: '#F7E4E1',
    monthsText: '#9E5348',
    yearsMonthsBg: '#F1E3F5',
    yearsMonthsText: '#7F4C8F',
    countupBg: '#F7E9ED',
    countupText: '#A4506A',
    posterHeaderBg: '#C46A85',
    posterHeaderText: '#FEF8FA',
    posterBodyBg: '#FFFFFF',
    posterBodyText: '#38232B',
    posterSubText: '#8E707A',
    danger: '#C94E4E',
    btnSoftBg: '#F7E7EC',
    btnSoftText: '#6B4D57',
    btnSaveBg: '#F6DDE6',
    btnSaveText: '#A24864',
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
    monthsBg: '#A6FF00',
    monthsText: '#09090B',
    yearsMonthsBg: '#FFE600',
    yearsMonthsText: '#09090B',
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
    fontRegular: BOLD_SANS_REG,
    fontMedium: BOLD_SANS_MED,
    fontBold: BOLD_SANS_BLACK,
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
    monthsBg: '#333333',
    monthsText: '#FFFFFF',
    yearsMonthsBg: '#555555',
    yearsMonthsText: '#FFFFFF',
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

export function applyFontStyle(
  base: MinimalTheme,
  fontStyle?: FontStylePreset
): MinimalTheme {
  if (fontStyle === 'system') {
    return {
      ...base,
      fontRegular: undefined,
      fontMedium: undefined,
      fontBold: undefined,
      isBoldSans: false,
    };
  }
  if (fontStyle === 'boldSans') {
    return {
      ...base,
      fontRegular: BOLD_SANS_REG,
      fontMedium: BOLD_SANS_MED,
      fontBold: BOLD_SANS_BLACK,
      isBoldSans: true,
    };
  }
  if (fontStyle === 'songti') {
    return {
      ...base,
      fontRegular: SONGTI_REG,
      fontMedium: SONGTI_SEMI,
      fontBold: SONGTI_BOLD,
      isBoldSans: false,
    };
  }
  return base;
}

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
