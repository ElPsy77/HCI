import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { FloorPlan } from '../../../components/FloorPlan';
import { Button, Card, Chip, Header, Hint, Screen, SectionTitle, Txt } from '../../../components/ui';
import { mainFloors } from '../../../data/floors';
import { roomBusy, roomInfo } from '../../../data/model';
import { useLayout } from '../../../components/layout';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function MapScreen() {
  const { c } = useTheme();
  const { wide } = useLayout();
  const params = useLocalSearchParams<{ room?: string; floor?: string; t?: string }>();
  const { lessons, bookings, now, closures } = useStore();
  const [floorN, setFloorN] = useState(3);
  const [selected, setSelected] = useState<string | undefined>('309');
  useEffect(() => {
    if (params.room) {
      setFloorN(Number(params.floor) || roomInfo(params.room).floor);
      setSelected(params.room);
    }
  }, [params.room, params.floor, params.t]);
  const floor = mainFloors.find((f) => f.n === floorN) ?? mainFloors[0];
  const room = selected ? roomInfo(selected) : undefined;
  const roomsCount = floor.rooms.filter((r) => r.id).length;

  const pickFloor = (n: number) => {
    setFloorN(n);
    const first = mainFloors.find((f) => f.n === n)?.rooms.find((r) => r.id);
    setSelected(first?.id);
  };

  return (
    <Screen wide={wide}>
      <Header
        back={false}
        title="Карта"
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

      <Card onPress={() => router.push('/map/campus')} accessibilityLabel="Корпус на карте города" style={{ marginBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="map-pin" size={20} color={c.onPrimarySoft} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt size={15} weight="semibold">Корпус на карте города</Txt>
          <Txt size={12} color={c.secondary} style={{ marginTop: 2 }}>ул. Манаса, 34/1 • маршрут в 2ГИС, Яндекс, Google</Txt>
        </View>
        <Feather name="chevron-right" size={20} color={c.secondary} />
      </Card>

      <>
          <SectionTitle title={`Главный корпус • ${floor.n} этаж`} right="Легенда" onRight={() => router.push('/map/legend')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }} accessibilityLabel="Этажи">
            {mainFloors.map((f) => (
              <Chip key={f.n} label={`${f.n}`} active={f.n === floorN} onPress={() => pickFloor(f.n)} />
            ))}
          </ScrollView>

          <View style={wide ? { flexDirection: 'row', gap: 24, alignItems: 'flex-start' } : undefined}>
          <View style={wide ? { flex: 1.7 } : undefined}>
          <FloorPlan floor={floor} selected={selected} onSelect={setSelected} />

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 10, flexWrap: 'wrap' }}>
            <LegendDot color={c.primarySoft} border label="Аудитория" />
            <LegendDot color={c.primary} label="Выбрана" />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: '#3B5CEB', alignItems: 'center', justifyContent: 'center' }}>
                <MaterialCommunityIcons name="stairs" size={12} color="#fff" />
              </View>
              <Txt size={12} color={c.secondary}>Лестница</Txt>
            </View>
          </View>
          <Hint style={{ marginTop: 8 }}>
            {floor.note ?? `${roomsCount} аудиторий на этаже • нажмите на номер, чтобы открыть карточку`}
          </Hint>

          </View>
          <View style={wide ? { flex: 1 } : undefined}>
          {room && (
            <Card style={{ marginTop: wide ? 0 : 14 }}>
              <Txt size={11} weight="bold" color={c.primary} upper>
                Аудитория • {room.floor} этаж
              </Txt>
              <Txt size={18} weight="bold" style={{ marginTop: 6 }}>
                {room.title}
              </Txt>
              <Txt size={13} color={c.secondary} style={{ marginTop: 4 }}>
                ≈ {room.capacity} мест • {room.equipment.toLowerCase()}
              </Txt>
              <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                {(() => { const b = roomBusy(room.id, now, new Date(now.getTime() + 60000), lessons, bookings, closures); return b.busy ? ('closed' in b ? b.reason : 'Сейчас здесь ваша пара или бронь') : 'Сейчас не занята вами'; })()}
              </Txt>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
                <Button small variant="soft" title="Подробнее" onPress={() => router.push(`/map/room/${room.id}`)} style={{ flex: 1 }} />
                <Button small title="Маршрут" icon="navigation" onPress={() => router.push(`/map/route?to=${room.id}`)} style={{ flex: 1 }} />
              </View>
            </Card>
          )}
          {wide ? <MoreLinks /> : null}
          </View>
          </View>
      </>

      {wide ? null : <MoreLinks />}
    </Screen>
  );
}

function LegendDot({ color, label, border }: { color: string; label: string; border?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: color, borderWidth: border ? 1 : 0, borderColor: '#C9D1E0' }} />
      <Txt size={12} color={c.secondary}>
        {label}
      </Txt>
    </View>
  );
}

function MoreLinks() {
  return (
    <>
      <SectionTitle title="Ещё на карте" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button small variant="secondary" title="Места для учёбы" onPress={() => router.push('/map/places')} style={{ flex: 1 }} />
        <Button small variant="secondary" title="Избранное" onPress={() => router.push('/map/favorites')} style={{ flex: 1 }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <Button small variant="secondary" title="Свободные" onPress={() => router.push('/map/free')} style={{ flex: 1 }} />
        <Button small variant="secondary" title="Мои брони" onPress={() => router.push('/map/bookings')} style={{ flex: 1 }} />
      </View>
    </>
  );
}
