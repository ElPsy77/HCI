import { Feather } from '@expo/vector-icons';
import { useMemo, useRef, useState } from 'react';
import { Image, PanResponder, Platform, Pressable, View, type LayoutChangeEvent } from 'react-native';
import { useTheme } from '../theme/theme';
import { Txt } from './ui';

/**
 * Настоящая карта города из растровых тайлов OpenStreetMap (tile.openstreetmap.org, без ключа).
 * Без нативных модулей: работает в Expo Go, на iOS/Android и в браузере.
 * Перетаскивание пальцем/мышью, кнопки масштаба, метки корпусов.
 */

const TILE = 256;
const MIN_Z = 12;
const MAX_Z = 19;

export type MapMarker = { id: string; lat: number; lon: number; label: string };

function project(lat: number, lon: number, z: number) {
  const size = TILE * 2 ** z;
  const sin = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lon + 180) / 360) * size,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size,
  };
}

/** Максимальный зум, при котором все метки помещаются в окно с запасом. */
function fit(markers: MapMarker[], w: number, h: number) {
  for (let z = 17; z > MIN_Z; z--) {
    const pts = markers.map((m) => project(m.lat, m.lon, z));
    const dx = Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x));
    const dy = Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y));
    if (dx < w * 0.6 && dy < h * 0.55) return z;
  }
  return MIN_Z;
}

function fitCenter(markers: MapMarker[], z: number) {
  const pts = markers.map((m) => project(m.lat, m.lon, z));
  return {
    x: (Math.min(...pts.map((p) => p.x)) + Math.max(...pts.map((p) => p.x))) / 2,
    y: (Math.min(...pts.map((p) => p.y)) + Math.max(...pts.map((p) => p.y))) / 2,
  };
}

export function TileMap({
  markers,
  selected,
  onSelect,
  height = 320,
}: {
  markers: MapMarker[];
  selected?: string;
  onSelect?: (id: string) => void;
  height?: number;
}) {
  const { c, highContrast } = useTheme();
  const [size, setSize] = useState({ w: 0, h: height });
  const [z, setZ] = useState(16);
  const [center, setCenter] = useState<{ x: number; y: number } | null>(null);
  const centerRef = useRef(center);
  centerRef.current = center;
  const start = useRef({ x: 0, y: 0 });

  // Правила OSM: приложение должно представляться своим User-Agent (в браузере это делает сам браузер).
  const headers = Platform.OS === 'web' ? undefined : { 'User-Agent': 'Orbis-IITU-student-app/1.0 (Expo)' };

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height: h } = e.nativeEvent.layout;
    setSize({ w: width, h });
    if (!centerRef.current && width > 0) {
      const fz = fit(markers, width, h);
      setZ(fz);
      setCenter(fitCenter(markers, fz));
    }
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) + Math.abs(g.dy) > 4,
        onMoveShouldSetPanResponderCapture: (_e, g) => Math.abs(g.dx) + Math.abs(g.dy) > 4,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          start.current = centerRef.current ?? { x: 0, y: 0 };
        },
        onPanResponderMove: (_e, g) => {
          setCenter({ x: start.current.x - g.dx, y: start.current.y - g.dy });
        },
      }),
    [],
  );

  const zoom = (dz: number) => {
    const nz = Math.min(MAX_Z, Math.max(MIN_Z, z + dz));
    if (nz === z || !center) return;
    const k = 2 ** (nz - z);
    setCenter({ x: center.x * k, y: center.y * k });
    setZ(nz);
  };

  const reset = () => {
    if (!size.w) return;
    const fz = fit(markers, size.w, size.h);
    setZ(fz);
    setCenter(fitCenter(markers, fz));
  };

  const tiles: { key: string; x: number; y: number; left: number; top: number }[] = [];
  let originX = 0;
  let originY = 0;
  if (center && size.w) {
    originX = center.x - size.w / 2;
    originY = center.y - size.h / 2;
    const n = 2 ** z;
    for (let ty = Math.floor(originY / TILE); ty <= Math.floor((originY + size.h) / TILE); ty++) {
      if (ty < 0 || ty >= n) continue;
      for (let tx = Math.floor(originX / TILE); tx <= Math.floor((originX + size.w) / TILE); tx++) {
        const wx = ((tx % n) + n) % n;
        tiles.push({ key: `${z}/${tx}/${ty}`, x: wx, y: ty, left: tx * TILE - originX, top: ty * TILE - originY });
      }
    }
  }

  const ctrl = {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: c.surface,
    borderWidth: highContrast ? 2 : 1,
    borderColor: c.border,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };

  return (
    <View
      onLayout={onLayout}
      style={{
        height,
        borderRadius: 18,
        overflow: 'hidden',
        backgroundColor: highContrast ? '#111' : '#E8ECF3',
        borderWidth: highContrast ? 2 : 0,
        borderColor: c.border,
      }}
      accessibilityLabel="Карта корпусов МУИТ"
    >
      <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} {...pan.panHandlers}>
        {tiles.map((t) => (
          <Image
            key={t.key}
            source={{ uri: `https://tile.openstreetmap.org/${z}/${t.x}/${t.y}.png`, headers }}
            style={{ position: 'absolute', left: t.left, top: t.top, width: TILE, height: TILE }}
            // @ts-expect-error — свойство только для веба: не перетаскивать картинку мышью
            draggable={false}
          />
        ))}

        {center &&
          markers.map((m) => {
            const p = project(m.lat, m.lon, z);
            const active = m.id === selected;
            const fill = active ? c.primary : c.surface;
            const fg = active ? c.onPrimary : c.text;
            return (
              <Pressable
                key={m.id}
                accessibilityRole="button"
                accessibilityLabel={m.label}
                onPress={() => onSelect?.(m.id)}
                style={{ position: 'absolute', left: p.x - originX - 80, top: p.y - originY - 58, width: 160, alignItems: 'center' }}
              >
                <View
                  style={{
                    backgroundColor: fill,
                    borderRadius: 10,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderWidth: highContrast ? 2 : 1,
                    borderColor: active ? c.primary : c.border,
                    shadowColor: '#000',
                    shadowOpacity: 0.15,
                    shadowRadius: 6,
                    shadowOffset: { width: 0, height: 2 },
                    elevation: 3,
                  }}
                >
                  <Txt size={12} weight="semibold" color={fg} numberOfLines={1}>
                    {m.label}
                  </Txt>
                </View>
                <View style={{ width: 2, height: 12, backgroundColor: c.primary }} />
                <View
                  style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: c.primary, borderWidth: 3, borderColor: highContrast ? '#000' : '#fff' }}
                />
              </Pressable>
            );
          })}
      </View>

      <View style={{ position: 'absolute', right: 10, top: 10, gap: 8 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Приблизить" onPress={() => zoom(1)} style={ctrl}>
          <Feather name="plus" size={18} color={c.text} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Отдалить" onPress={() => zoom(-1)} style={ctrl}>
          <Feather name="minus" size={18} color={c.text} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Показать оба корпуса" onPress={reset} style={ctrl}>
          <Feather name="maximize" size={16} color={c.text} />
        </Pressable>
      </View>

      <View style={{ position: 'absolute', right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.8)', paddingHorizontal: 6, paddingVertical: 2, borderTopLeftRadius: 6 }}>
        <Txt size={9} color="#333">
          © участники OpenStreetMap
        </Txt>
      </View>
    </View>
  );
}
