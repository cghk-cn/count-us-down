import React, { useEffect, useMemo, useRef } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { MinimalTheme } from '../theme/styles';
import { pad2 } from '../utils/dateEngine';

const ITEM_HEIGHT = 36;
const VISIBLE_ITEMS = 3;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;
const PAD_HEIGHT = ITEM_HEIGHT;

interface TimeColProps {
  items: number[];
  selected: number;
  onChange: (val: number) => void;
  theme: MinimalTheme;
  fontScale: number;
  hapticsEnabled: boolean;
}

const TimeCol: React.FC<TimeColProps> = ({
  items,
  selected,
  onChange,
  theme,
  fontScale,
  hapticsEnabled,
}) => {
  const scrollRef = useRef<ScrollView>(null);
  const lastIdx = useRef<number>(-1);

  const selectedIndex = Math.max(0, items.indexOf(selected));

  useEffect(() => {
    if (lastIdx.current !== selectedIndex) {
      lastIdx.current = selectedIndex;
      scrollRef.current?.scrollTo({
        y: selectedIndex * ITEM_HEIGHT,
        animated: false,
      });
    }
  }, [selectedIndex]);

  const handleEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const idx = Math.max(0, Math.min(items.length - 1, Math.round(y / ITEM_HEIGHT)));
    if (idx !== lastIdx.current) {
      lastIdx.current = idx;
      if (hapticsEnabled && Platform.OS !== 'web') {
        Haptics.selectionAsync().catch(() => {});
      }
      onChange(items[idx]);
    }
  };

  return (
    <View style={styles.col}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        nestedScrollEnabled
        onMomentumScrollEnd={handleEnd}
        onScrollEndDrag={(e) => {
          const vel = e.nativeEvent.velocity?.y ?? 0;
          if (Math.abs(vel) < 0.05) handleEnd(e);
        }}
        contentContainerStyle={{ paddingVertical: PAD_HEIGHT }}
      >
        {items.map((v) => {
          const active = v === selected;
          return (
            <View key={v} style={styles.row}>
              <Text
                style={{
                  fontSize: Math.round((active ? 18 : 14) * fontScale),
                  color: active ? theme.text : theme.textMuted,
                  fontFamily: active ? theme.fontBold : theme.fontRegular,
                  fontWeight: theme.isBoldSans ? (active ? '800' : '500') : active ? '600' : '400',
                  opacity: active ? 1 : 0.5,
                  includeFontPadding: false,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {pad2(v)}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

interface TimeWheelPickerProps {
  valueHHmm: string;
  onChangeHHmm: (hhmm: string) => void;
  theme: MinimalTheme;
  fontScale: number;
  hapticsEnabled?: boolean;
}

export const TimeWheelPicker: React.FC<TimeWheelPickerProps> = ({
  valueHHmm,
  onChangeHHmm,
  theme,
  fontScale,
  hapticsEnabled = true,
}) => {
  const [hhStr, mmStr] = valueHHmm.split(':');
  const hour = Math.max(0, Math.min(23, parseInt(hhStr, 10) || 0));
  const minute = Math.max(0, Math.min(59, parseInt(mmStr, 10) || 0));

  const hours = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
  const minutes = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);

  return (
    <View style={styles.wrap}>
      <View
        pointerEvents="none"
        style={[
          styles.centerBand,
          {
            backgroundColor: theme.surfaceAlt,
            borderRadius: theme.isSharp ? 2 : 8,
          },
        ]}
      />
      <TimeCol
        items={hours}
        selected={hour}
        onChange={(h) => onChangeHHmm(`${pad2(h)}:${pad2(minute)}`)}
        theme={theme}
        fontScale={fontScale}
        hapticsEnabled={hapticsEnabled}
      />
      <Text
        style={{
          fontSize: Math.round(18 * fontScale),
          color: theme.text,
          fontFamily: theme.fontBold,
          includeFontPadding: false,
        }}
      >
        :
      </Text>
      <TimeCol
        items={minutes}
        selected={minute}
        onChange={(m) => onChangeHHmm(`${pad2(hour)}:${pad2(m)}`)}
        theme={theme}
        fontScale={fontScale}
        hapticsEnabled={hapticsEnabled}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    height: WHEEL_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    maxWidth: 200,
    alignSelf: 'center',
    width: '100%',
  },
  centerBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: PAD_HEIGHT,
    height: ITEM_HEIGHT,
    opacity: 0.75,
  },
  col: {
    flex: 1,
    height: WHEEL_HEIGHT,
  },
  row: {
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
