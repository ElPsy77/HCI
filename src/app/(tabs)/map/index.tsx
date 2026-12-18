import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Button, Card, Header, Hint, Screen, SectionTitle, Select, Txt } from '../../../components/ui';
import { buildings } from '../../../data/campus';
import { findRoom } from '../../../data/mock';
import { useTheme } from '../../../theme/theme';

type Cell = { id: string; label: string; kind: 'room' | 'lift' | 'stairs' };
const floors: Record<string, { top: Cell[]; bottom: Cell[] }> = {
  '2 этаж': {
    top: [
      { id: '201', label: '201', kind: 'room' },
      { id: '202', label: '202', kind: 'room' },
      { id: '207', label: '207', kind: 'room' },
      { id: 'lift', label: 'Лифт', kind: 'lift' },
    ],
    bottom: [
      { id: 'stairs', label: 'Лестница', kind: 'stairs' },
      { id: '218', label: '218', kind: 'room' },
      { id: '219', label: '219', kind: 'room' },
      { id: '220', label: '220', kind: 'room' },
    ],
  },
  '3 этаж': {
    top: [
      { id: '301', label: '301', kind: 'room' },
      { id: '302', label: '302', kind: 'room' },
      { id: '303', label: '303', kind: 'room' },
      { id: 'lift', label: 'Лифт', kind: 'lift' },
    ],
    bottom: [
      { id: 'stairs', label: 'Лестница', kind: 'stairs' },
      { id: '304', label: '304', kind: 'room' },
      { id: '305', label: '305', kind: 'room' },
      { id: '306', label: '306', kind: 'room' },
    ],
  },
  '4 этаж': {
    top: [
      { id: '410', label: '410', kind: 'room' },
      { id: '411', label: '411', kind: 'room' },
      { id: '412', label: '412', kind: 'room' },
      { id: 'lift', label: 'Лифт', kind: 'lift' },
    ],
    bottom: [
      { id: 'stairs', label: 'Лестница', kind: 'stairs' },
      { id: '413', label: '413', kind: 'room' },
      { id: '414', label: '414', kind: 'room' },
      { id: '415', label: '415', kind: 'room' },
    ],
  },
};

export default function MapScreen() {
  const { c, highContrast } = useTheme();
  const [building, setBuilding] = useState(buildings[0].name);
  const [floor, setFloor] = useState('3 этаж');
  const [selected, setSelected] = useState('304');
  const plan = floors[floor];
  const room = findRoom(selected);

  const CellView = ({ cell }: { cell: Cell }) => {
    const active = cell.id === selected;
    const bg = active ? c.primary : cell.kind === 'lift' ? c.successSoft : cell.kind === 'stairs' ? c.primarySoft : c.surface;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        accessibilityLabel={cell.kind === 'room' ? `Аудитория ${cell.label}` : cell.label}
        disabled={cell.kind !== 'room'}
        onPress={() => setSelected(cell.id)}
        style={{
          flex: 1,
          height: 76,
          borderRadius: 12,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: highContrast ? 2 : cell.kind === 'room' && !active ? 1 : 0,
          borderColor: c.border,
        }}
      >
        <Txt size={cell.kind === 'room' ? 14 : 11} weight={cell.kind === 'room' ? 'medium' : 'semibold'} color={active ? c.onPrimary : cell.kind === 'lift' ? c.success : c.text}>
          {cell.label}
        </Txt>
      </Pressable>
    );
  };

  return (
    <Screen>
      <Header
        back={false}
        title="Карта аудиторий"
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Поиск аудитории"
            onPress={() => router.push('/map/search')}
            style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: c.surface, borderWidth: c.borderWidth, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}
          >
            <Feather name="search" size={20} color={c.text} />
          </Pressable>
        }
      />
      <Card onPress={() => router.push('/map/campus')} accessibilityLabel="Корпуса на карте города" style={{ marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="map-pin" size={20} color={c.onPrimarySoft} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt size={15} weight="semibold">Корпуса на карте города</Txt>
          <Txt size={12} color={c.secondary} style={{ marginTop: 2 }}>Манаса 34/1 • Абая 52в / Байзакова 291</Txt>
        </View>
        <Feather name="chevron-right" size={20} color={c.secondary} />
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Select value={building} title="Корпус" options={buildings.map((b) => b.name)} onChange={setBuilding} style={{ flex: 2, minHeight: 44, borderRadius: 12 }} />
        <Select value={floor} title="Этаж" options={Object.keys(floors)} onChange={(f) => { setFloor(f); setSelected(floors[f].bottom[1].id); }} style={{ flex: 1, minHeight: 44, borderRadius: 12 }} />
      </View>

      <SectionTitle title="Схема этажа" right="Легенда" onRight={() => router.push('/map/legend')} />
      <View style={{ backgroundColor: highContrast ? '#000' : '#E8ECF3', borderRadius: 18, padding: 14, gap: 10, borderWidth: highContrast ? 2 : 0, borderColor: c.border }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {plan.top.map((cell) => (
            <CellView key={cell.id} cell={cell} />
          ))}
        </View>
        <View style={{ height: 70, borderRadius: 12, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center', borderWidth: highContrast ? 2 : 0, borderColor: c.border }}>
          <Txt size={10} weight="bold" color={c.secondary} upper>
            Коридор
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {plan.bottom.map((cell) => (
            <CellView key={cell.id} cell={cell} />
          ))}
        </View>
      </View>
      <Hint style={{ marginTop: 10 }}>Схема этажа условная — настоящие планы добавим позже</Hint>

      <Card style={{ marginTop: 14 }}>
        <Txt size={11} weight="bold" color={c.primary} upper>
          Аудитория • {floor}
        </Txt>
        <Txt size={18} weight="bold" style={{ marginTop: 6 }}>
          {room?.title ?? `Аудитория ${selected}`}
        </Txt>
        <Txt size={13} color={c.secondary} style={{ marginTop: 4 }}>
          {building} • {room?.capacity ?? 30} мест
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
          <Button small variant="soft" title="Подробнее ›" onPress={() => router.push(`/map/room/${selected}`)} style={{ minWidth: 120 }} />
          <Txt size={12} color={c.secondary}>
            {room?.status ?? 'Свободна'}
          </Txt>
        </View>
      </Card>

      <SectionTitle title="Ещё на карте" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button small variant="secondary" title="Места для учёбы" onPress={() => router.push('/map/places')} style={{ flex: 1 }} />
        <Button small variant="secondary" title="Избранное" onPress={() => router.push('/map/favorites')} style={{ flex: 1 }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <Button small variant="secondary" title="Свободные" onPress={() => router.push('/map/free')} style={{ flex: 1 }} />
        <Button small variant="secondary" title="Мои брони" onPress={() => router.push('/map/bookings')} style={{ flex: 1 }} />
      </View>
    </Screen>
  );
}
