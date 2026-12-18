import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import type { Box, Floor } from '../data/floors';
import { useTheme } from '../theme/theme';
import { Txt } from './ui';

const PAD = 12;

function bounds(f: Floor) {
  const all: Box[] = [...f.wings, ...(f.arc ? [f.arc] : []), ...(f.ring ? [f.ring] : []), ...f.rooms.map((r) => r.box)];
  return [
    Math.min(...all.map((b) => b[0])),
    Math.min(...all.map((b) => b[1])),
    Math.max(...all.map((b) => b[2])),
    Math.max(...all.map((b) => b[3])),
  ] as Box;
}

/** Схема этажа: крылья здания, атриум, аудитории (нажимаются), лестницы. */
export function FloorPlan({ floor, selected, onSelect }: { floor: Floor; selected?: string; onSelect?: (id: string) => void }) {
  const { c, highContrast } = useTheme();
  const [w, setW] = useState(0);

  const [x0, y0, x1, y1] = bounds(floor);
  const k = w ? (w - PAD * 2) / (x1 - x0) : 0;
  const h = (y1 - y0) * k + PAD * 2;
  const pos = (b: Box) => ({
    position: 'absolute' as const,
    left: PAD + (b[0] - x0) * k,
    top: PAD + (b[1] - y0) * k,
    width: (b[2] - b[0]) * k,
    height: (b[3] - b[1]) * k,
  });

  const corridor = highContrast ? '#1A1A1A' : '#FFFFFF';
  const line = highContrast ? '#FFFFFF' : '#C9D1E0';
  const roomBg = highContrast ? '#000000' : '#E9EEFD';
  const serviceBg = highContrast ? '#262626' : '#EEF1F6';
  const hallBg = highContrast ? '#262626' : '#E3F2EC';

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
      style={{
        height: w ? h : 320,
        backgroundColor: highContrast ? '#000' : '#E8ECF3',
        borderRadius: 18,
        borderWidth: highContrast ? 2 : 0,
        borderColor: c.border,
        overflow: 'hidden',
      }}
      accessibilityLabel={`План ${floor.n} этажа`}
    >
      {w > 0 && (
        <>
          {floor.arc && (
            <View
              style={{
                ...pos(floor.arc),
                backgroundColor: corridor,
                borderTopLeftRadius: (floor.arc[2] - floor.arc[0]) * k,
                borderWidth: 1.5,
                borderColor: line,
              }}
            />
          )}
          {floor.wings.map((b, i) => (
            <View key={`w${i}`} style={{ ...pos(b), backgroundColor: corridor, borderWidth: 1.5, borderColor: line }} />
          ))}
          {/* Внутренние стыки крыльев закрашиваем, чтобы контур читался как одно здание. */}
          {floor.wings.map((b, i) => (
            <View key={`wf${i}`} style={{ ...pos([b[0] + 2, b[1] + 2, b[2] - 2, b[3] - 2]), backgroundColor: corridor }} />
          ))}
          {floor.arc && (
            <View
              style={{
                ...pos([floor.arc[0] + 2, floor.arc[1] + 2, floor.arc[2] - 2, floor.arc[3] - 2]),
                backgroundColor: corridor,
                borderTopLeftRadius: (floor.arc[2] - floor.arc[0]) * k,
              }}
            />
          )}
          {floor.ring && (
            <View
              style={{
                ...pos(floor.ring),
                borderRadius: 999,
                borderWidth: Math.max(6, 26 * k),
                borderColor: corridor,
                backgroundColor: highContrast ? '#000' : '#E8ECF3',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Txt size={10} weight="bold" color={c.secondary} upper>
                Атриум
              </Txt>
            </View>
          )}

          {floor.rooms.map((r, i) => {
            const active = !!r.id && r.id === selected;
            const bg = active ? c.primary : r.kind === 'service' ? serviceBg : r.kind === 'hall' ? hallBg : roomBg;
            const fg = active ? c.onPrimary : r.kind === 'hall' ? c.success : c.text;
            const p = pos(r.box);
            const text = r.id ?? r.label;
            const size = Math.max(7, Math.min(13, p.height * 0.42, (p.width - 4) / (Math.max(3, (text ?? '').length) * 0.68)));
            const content = text ? (
              <Txt size={size} weight={r.id ? 'semibold' : 'medium'} color={fg} center numberOfLines={1}>
                {text}
              </Txt>
            ) : null;
            const style = {
              ...p,
              backgroundColor: bg,
              borderRadius: 4,
              borderWidth: highContrast ? 1.5 : 1,
              borderColor: active ? c.primary : line,
              alignItems: 'center' as const,
              justifyContent: 'center' as const,
              padding: 1,
            };
            return r.id ? (
              <Pressable
                key={r.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`Аудитория ${r.id}`}
                onPress={() => onSelect?.(r.id!)}
                hitSlop={4}
                style={style}
              >
                {content}
              </Pressable>
            ) : (
              <View key={`r${i}`} style={style} accessibilityLabel={r.label}>
                {content}
              </View>
            );
          })}

          {floor.stairs.map(([x, y], i) => {
            const s = Math.max(22, 46 * k);
            return (
              <View
                key={`s${i}`}
                accessibilityLabel="Лестница"
                style={{
                  position: 'absolute',
                  left: PAD + (x - x0) * k - s / 2,
                  top: PAD + (y - y0) * k - s / 2,
                  width: s,
                  height: s,
                  borderRadius: s * 0.28,
                  backgroundColor: highContrast ? c.primary : '#3B5CEB',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MaterialCommunityIcons name="stairs" size={s * 0.68} color={highContrast ? '#000' : '#fff'} />
              </View>
            );
          })}
        </>
      )}
    </View>
  );
}
