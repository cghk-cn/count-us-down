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

const ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 5;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;
const PAD_HEIGHT = ITEM_HEIGHT * 2;

interface WheelColumnProps {
  items: { value: number; label: string }[];
  selectedValue: number;
  onChange: (val: number) => void;
  theme: MinimalTheme;
  fontScale: number;
  hapticsEnabled: boolean;
}

const WheelColumn: React.FC<WheelColumnProps> = ({
  items,
  selectedValue,
  onChange,
  theme,
  fontScale,
  hapticsEnabled,
}) => {
  const scrollRef = useRef<ScrollView>(null);
  const lastIdx = useRef<number>(-1);

  const selectedIndex = Math.max(
    0,
    items.findIndex((it) => it.value === selectedValue)
  );

  useEffect(() => {
    if (lastIdx.current !== selectedIndex) {
      lastIdx.current = selectedIndex;
      scrollRef.current?.scrollTo({
        y: selectedIndex * ITEM_HEIGHT,
        animated: false,
      });
    }
  }, [selectedIndex, items.length]);

  const handleEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const idx = Math.max(0, Math.min(items.length - 1, Math.round(y / ITEM_HEIGHT)));
    if (idx !== lastIdx.current) {
      lastIdx.current = idx;
      if (hapticsEnabled && Platform.OS !== 'web') {
        Haptics.selectionAsync().catch(() => {});
      }
      onChange(items[idx].value);
    }
  };

  return (
    <View style={styles.colWrap}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        nestedScrollEnabled
        onMomentumScrollEnd={handleEnd}
        onScrollEndDrag={(e) => {
          const vel = e.nativeEvent.velocity?.y ?? 0;
          if (Math.abs(vel) < 0.05) {
            handleEnd(e);
          }
        }}
        contentContainerStyle={{ paddingVertical: PAD_HEIGHT }}
      >
        {items.map((item) => {
          const active = item.value === selectedValue;
          return (
            <View key={item.value} style={styles.itemRow}>
              <Text
                style={{
                  fontSize: Math.round((active ? 17 : 14) * fontScale),
                  color: active ? theme.text : theme.textMuted,
                  fontFamily: active ? theme.fontBold : theme.fontRegular,
                  fontWeight: theme.isBoldSans ? (active ? '800' : '500') : active ? '600' : '400',
                  opacity: active ? 1 : 0.55,
                  includeFontPadding: false,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {item.label}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

interface DateWheelPickerProps {
  valueYMD: string;
  onChangeYMD: (ymd: string) => void;
  theme: MinimalTheme;
  fontScale: number;
  hapticsEnabled?: boolean;
  yearSuffix?: string;
  monthSuffix?: string;
  daySuffix?: string;
}

export const DateWheelPicker: React.FC<DateWheelPickerProps> = ({
  valueYMD,
  onChangeYMD,
  theme,
  fontScale,
  hapticsEnabled = true,
  yearSuffix = '',
  monthSuffix = '',
  daySuffix = '',
}) => {
  const parts = valueYMD.split('-').map((n) => parseInt(n, 10));
  const now = new Date();
  const year = parts[0] && parts[0] >= 1950 && parts[0] <= 2100 ? parts[0] : now.getFullYear();
  const month = parts[1] && parts[1] >= 1 && parts[1] <= 12 ? parts[1] : now.getMonth() + 1;
  const maxDay = new Date(year, month, 0).getDate();
  const day = parts[2] && parts[2] >= 1 && parts[2] <= maxDay ? parts[2] : Math.min(now.getDate(), maxDay);

  const years = useMemo(() => {
    const arr = [];
    for (let y = 1970; y <= 2050; y += 1) {
      arr.push({ value: y, label: `${y}${yearSuffix}` });
    }
    return arr;
  }, [yearSuffix]);

  const months = useMemo(() => {
    const arr = [];
    for (let m = 1; m <= 12; m += 1) {
      arr.push({ value: m, label: `${pad2(m)}${monthSuffix}` });
    }
    return arr;
  }, [monthSuffix]);

  const days = useMemo(() => {
    const total = new Date(year, month, 0).getDate();
    const arr = [];
    for (let d = 1; d <= total; d += 1) {
      arr.push({ value: d, label: `${pad2(d)}${daySuffix}` });
    }
    return arr;
  }, [year, month, daySuffix]);

  const emit = (nextY: number, nextM: number, nextD: number) => {
    const limit = new Date(nextY, nextM, 0).getDate();
    const safeD = Math.min(nextD, limit);
    onChangeYMD(`${nextY}-${pad2(nextM)}-${pad2(safeD)}`);
  };

  return (
    <View style={styles.wheelOuter}>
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
      <WheelColumn
        items={years}
        selectedValue={year}
        onChange={(y) => emit(y, month, day)}
        theme={theme}
        fontScale={fontScale}
        hapticsEnabled={hapticsEnabled}
      />
      <WheelColumn
        items={months}
        selectedValue={month}
        onChange={(m) => emit(year, m, day)}
        theme={theme}
        fontScale={fontScale}
        hapticsEnabled={hapticsEnabled}
      />
      <WheelColumn
        items={days}
        selectedValue={day}
        onChange={(d) => emit(year, month, d)}
        theme={theme}
        fontScale={fontScale}
        hapticsEnabled={hapticsEnabled}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wheelOuter: {
    height: WHEEL_HEIGHT,
    flexDirection: 'row',
    position: 'relative',
    overflow: 'hidden',
  },
  centerBand: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: PAD_HEIGHT,
    height: ITEM_HEIGHT,
    opacity: 0.75,
  },
  colWrap: {
    flex: 1,
    height: WHEEL_HEIGHT,
  },
  itemRow: {
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
