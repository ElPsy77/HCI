import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { FloorPlan } from '../../../components/FloorPlan';
import { Button, Card, Chip, EmptyState, Header, Hint, Screen, SectionTitle, Segmented, Txt } from '../../../components/ui';
import { buildings } from '../../../data/campus';
import { mainFloors } from '../../../data/floors';
import { roomInfo } from '../../../data/mock';
import { useTheme } from '../../../theme/theme';

type BuildingId = 'manas' | 'baizak';

export default function MapScreen() {
  const { c } = useTheme();
  const [building, setBuilding] = useState<BuildingId>('manas');
  const [floorN, setFloorN] = useState(3);
  const [selected, setSelected] = useState<string | undefined>('309');
  const floor = mainFloors.find((f) => f.n === floorN) ?? mainFloors[0];
  const room = selected ? roomInfo(selected) : undefined;
  const roomsCount = floor.rooms.filter((r) => r.id).length;

  const pickFloor = (n: number) => {
    setFloorN(n);
    const first = mainFloors.find((f) => f.n === n)?.rooms.find((r) => r.id);
    setSelected(first?.id);
  };

  return (
    <Screen>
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

      <Card onPress={() => router.push('/map/campus')} accessibilityLabel="Корпуса на карте города" style={{ marginBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="map-pin" size={20} color={c.onPrimarySoft} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt size={15} weight="semibold">Корпуса на карте города</Txt>
          <Txt size={12} color={c.secondary} style={{ marginTop: 2 }}>Манаса 34/1 • Абая 52в / Байзакова 291</Txt>
        </View>
        <Feather name="chevron-right" size={20} color={c.secondary} />
      </Card>

      <Segmented<BuildingId>
        options={[
          { value: 'manas', label: 'Главный' },
          { value: 'baizak', label: 'Байзакова' },
        ]}
        value={building}
        onChange={setBuilding}
      />

      {building === 'baizak' ? (
        <View style={{ marginTop: 18 }}>
          <EmptyState
            icon="layers"
            title="Плана пока нет"
            text={`${buildings[1].name} — ${buildings[1].address}. Схемы этажей этого корпуса появятся позже.`}
          />
          <Button variant="soft" title="Показать на карте города" icon="map" onPress={() => router.push('/map/campus')} style={{ marginTop: 16 }} />
        </View>
      ) : (
        <>
          <SectionTitle title={`Главный корпус • ${floor.n} этаж`} right="Легенда" onRight={() => router.push('/map/legend')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }} accessibilityLabel="Этажи">
            {mainFloors.map((f) => (
              <Chip key={f.n} label={`${f.n}`} active={f.n === floorN} onPress={() => pickFloor(f.n)} />
            ))}
          </ScrollView>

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

          {room && (
            <Card style={{ marginTop: 14 }}>
              <Txt size={11} weight="bold" color={c.primary} upper>
                Аудитория • {room.floor} этаж
              </Txt>
              <Txt size={18} weight="bold" style={{ marginTop: 6 }}>
                {room.title}
              </Txt>
              <Txt size={13} color={c.secondary} style={{ marginTop: 4 }}>
                Главный корпус • {room.capacity} мест • {room.equipment.toLowerCase()}
              </Txt>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
                <Button small variant="soft" title="Подробнее" onPress={() => router.push(`/map/room/${room.id}`)} style={{ flex: 1 }} />
                <Button small title="Маршрут" icon="navigation" onPress={() => router.push(`/map/route?to=${room.id}`)} style={{ flex: 1 }} />
              </View>
            </Card>
          )}
        </>
      )}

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
