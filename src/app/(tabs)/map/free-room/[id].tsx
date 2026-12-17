import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, Header, Screen, SectionTitle, Txt } from '../../../../components/ui';
import { findRoom, freeAtTime, freeNow } from '../../../../data/mock';
import { useTheme } from '../../../../theme/theme';

export default function FreeRoom() {
  const { c, highContrast } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const room = findRoom(id) ?? findRoom('305')!;
  const until = [...freeNow, ...freeAtTime].find((r) => r.id === room.id)?.until ?? '13:00';
  // Полоса занятости 09:00–17:00.
  const start = 9 * 60;
  const end = 17 * 60;
  const freeUntil = Number(until.slice(0, 2)) * 60 + Number(until.slice(3));
  const freeShare = (freeUntil - start) / (end - start);

  return (
    <Screen>
      <Header title={room.title} subtitle={`${room.building} • ${room.floor} этаж`} />
      <Card tone="success" style={{ padding: 18 }}>
        <Txt size={11} weight="bold" color={c.success} upper>
          Свободна до {until}
        </Txt>
        <Txt size={22} weight="bold" style={{ marginTop: 6 }}>
          {room.title}
        </Txt>
        <Txt size={13} color={c.success} style={{ marginTop: 6 }}>
          {room.capacity} мест • {room.building.toLowerCase()}
        </Txt>
      </Card>
      <SectionTitle title="Оборудование" />
      <Card>
        <View style={{ flexDirection: 'row' }}>
          <Txt size={14} weight="semibold" style={{ flex: 1 }}>
            {room.equipment !== '—' ? room.equipment : 'Доска'}
          </Txt>
          <Txt size={14} weight="semibold" style={{ flex: 1 }}>
            {room.amenities !== '—' ? room.amenities : 'Wi‑Fi'}
          </Txt>
        </View>
        <Txt size={12} color={c.secondary} style={{ marginTop: 10 }}>
          Для занятий и учёбы
        </Txt>
      </Card>
      <SectionTitle title="Занятость сегодня" />
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt size={12} weight="semibold" color={c.success}>
            Свободна
          </Txt>
          <Txt size={12} color={c.secondary}>
            Занята
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 4, marginTop: 12 }}>
          <View style={{ flex: freeShare, height: 14, borderRadius: 7, backgroundColor: highContrast ? c.success : '#BFE6D5' }} />
          <View style={{ flex: 1 - freeShare, height: 14, borderRadius: 7, backgroundColor: c.track }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
          <Txt size={11} color={c.secondary}>
            09:00
          </Txt>
          <Txt size={11} color={c.secondary}>
            {until}
          </Txt>
          <Txt size={11} color={c.secondary}>
            17:00
          </Txt>
        </View>
      </Card>
      <Button title="Занять слот" style={{ marginTop: 28 }} onPress={() => router.push({ pathname: '/map/book', params: { id: room.id, until } })} />
      <Button title="Маршрут" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push(`/map/route?to=${room.id}`)} />
    </Screen>
  );
}
