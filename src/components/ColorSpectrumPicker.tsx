import React, { useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MinimalTheme } from '../theme/styles';

interface ColorSpectrumPickerProps {
  value?: string;
  onChange: (hex?: string) => void;
  theme: MinimalTheme;
  fontScale: number;
  autoLabel: string;
  whiteLabel: string;
  blackLabel: string;
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToHueRatio(hex?: string): number | null {
  if (!hex) return null;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return null;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return null; // greyscale (black/white)
  let h = 0;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return h / 360;
}

export const ColorSpectrumPicker: React.FC<ColorSpectrumPickerProps> = ({
  value,
  onChange,
  theme,
  fontScale,
  autoLabel,
  whiteLabel,
  blackLabel,
}) => {
  const [barWidth, setBarWidth] = useState(260);
  const barWidthRef = useRef(260);
  const barPageXRef = useRef(0);
  const barRef = useRef<View>(null);

  const hueRatio = useMemo(() => hexToHueRatio(value), [value]);

  const updateFromPageX = (pageX: number) => {
    const localX = pageX - barPageXRef.current;
    const ratio = Math.max(0, Math.min(1, localX / Math.max(barWidthRef.current, 1)));
    const hex = hslToHex(ratio * 359, 0.9, 0.52);
    onChange(hex);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const pageX = evt.nativeEvent.pageX;
        barRef.current?.measureInWindow((x) => {
          barPageXRef.current = x;
          updateFromPageX(pageX);
        });
      },
      onPanResponderMove: (evt) => {
        updateFromPageX(evt.nativeEvent.pageX);
      },
    })
  ).current;

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setBarWidth(w);
    barWidthRef.current = w;
    barRef.current?.measureInWindow((x) => {
      barPageXRef.current = x;
    });
  };

  const isAuto = !value;
  const isWhite = value?.toUpperCase() === '#FFFFFF';
  const isBlack = value?.toUpperCase() === '#000000';

  return (
    <View style={styles.wrap}>
      {/* Standalone Auto, White, Black buttons + current color badge */}
      <View style={styles.topRow}>
        <Pressable
          onPress={() => onChange(undefined)}
          style={[
            styles.presetPill,
            {
              backgroundColor: isAuto ? theme.badgeBg : theme.btnSoftBg,
            },
          ]}
        >
          <Text
            style={{
              fontSize: Math.round(12 * fontScale),
              color: isAuto ? theme.badgeText : theme.btnSoftText,
              fontFamily: isAuto ? theme.fontBold : theme.fontRegular,
              includeFontPadding: false,
            }}
          >
            {autoLabel}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onChange('#FFFFFF')}
          style={[
            styles.bwBtn,
            {
              backgroundColor: '#FFFFFF',
              borderColor: isWhite ? theme.accent : 'rgba(0,0,0,0.18)',
              borderWidth: isWhite ? 2.5 : 1,
            },
          ]}
        >
          <Text
            style={{
              fontSize: Math.round(11 * fontScale),
              color: '#111111',
              fontFamily: theme.fontMedium,
              includeFontPadding: false,
            }}
          >
            {whiteLabel}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onChange('#000000')}
          style={[
            styles.bwBtn,
            {
              backgroundColor: '#000000',
              borderColor: isBlack ? theme.accent : 'rgba(255,255,255,0.22)',
              borderWidth: isBlack ? 2.5 : 1,
            },
          ]}
        >
          <Text
            style={{
              fontSize: Math.round(11 * fontScale),
              color: '#FFFFFF',
              fontFamily: theme.fontMedium,
              includeFontPadding: false,
            }}
          >
            {blackLabel}
          </Text>
        </Pressable>

        <View style={{ flex: 1 }} />

        {value ? (
          <View style={styles.previewChip}>
            <View
              style={[
                styles.previewDot,
                {
                  backgroundColor: value,
                  borderColor: theme.hairline,
                },
              ]}
            />
            <Text
              style={{
                fontSize: Math.round(11 * fontScale),
                color: theme.textMuted,
                fontVariant: ['tabular-nums'],
                includeFontPadding: false,
              }}
            >
              {value}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Horizontal Draggable Full Hue Spectrum Bar */}
      <View
        ref={barRef}
        onLayout={handleLayout}
        {...panResponder.panHandlers}
        style={styles.barContainer}
      >
        <LinearGradient
          colors={[
            '#FF2A2A',
            '#FFB800',
            '#D4FF00',
            '#00E676',
            '#00D4FF',
            '#2979FF',
            '#A855F7',
            '#FF2A9D',
            '#FF2A2A',
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.spectrumBar}
        />
        {hueRatio !== null && value ? (
          <View
            pointerEvents="none"
            style={[
              styles.thumb,
              {
                left: Math.max(0, Math.min(barWidth - 24, hueRatio * barWidth - 12)),
                backgroundColor: value,
              },
            ]}
          />
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  presetPill: {
    paddingHorizontal: 13,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bwBtn: {
    paddingHorizontal: 13,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewDot: {
    width: 16,
    height: 16,
    borderRadius: 99,
    borderWidth: 1,
  },
  barContainer: {
    height: 34,
    justifyContent: 'center',
    position: 'relative',
  },
  spectrumBar: {
    height: 16,
    borderRadius: 999,
    width: '100%',
  },
  thumb: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 99,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
});
