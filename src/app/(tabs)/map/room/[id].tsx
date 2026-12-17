import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Button, Card, Header, InfoTable, Note, Screen, SectionTitle, Txt } from '../../../../components/ui';
import { findRoom } from '../../../../data/mock';
import { useStore } from '../../../../state/store';
import { useTheme } from '../../../../theme/theme';

export default function RoomCard() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { favorites, toggleFavorite } = useStore();
  const room = findRoom(id) ?? findRoom('304')!;
  const fav = favorites.includes(room.id);
  return (
    <Screen>
      <Header title={room.title} subtitle={`${room.building} • ${room.floor} этаж`} />
      <Card tone="primary" style={{ padding: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Txt size={11} weight="bold" color={c.onPrimaryMuted} upper>
              {room.kind === 'lab' ? 'Лаборатория' : room.kind === 'cowork' ? 'Коворкинг' : 'Аудитория'}
            </Txt>
            <Txt size={32} weight="bold" color={c.onPrimary} style={{ marginTop: 6 }}>
              {room.kind === 'cowork' ? '3 этаж' : room.id}
            </Txt>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: fav }}
            accessibilityLabel={fav ? 'Убрать из избранного' : 'Добавить в избранное'}
            onPress={() => toggleFavorite(room.id)}
            style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: c.onPrimary, alignItems: 'center', justifyContent: 'center' }}
          >
            <Feather name="star" size={20} color={c.primary} style={{ opacity: fav ? 1 : 0.55 }} />
          </Pressable>
        </View>
        <Txt size={14} color={c.onPrimaryMuted} style={{ marginTop: 10 }}>
          {room.building} • {room.floor} этаж
        </Txt>
      </Card>
      <SectionTitle title="О помещении" />
      <InfoTable
        rows={[
          { label: 'Вместимость', value: `${room.capacity} человек` },
          { label: 'Оборудование', value: room.equipment },
          { label: 'Удобства', value: room.amenities },
          { label: 'Статус', value: room.status },
        ]}
      />
      {room.next ? (
        <View style={{ marginTop: 18 }}>
          <Note title="Следующее занятие" text={room.next} />
        </View>
      ) : null}
      <Button title="Построить маршрут" style={{ marginTop: 28 }} onPress={() => router.push(`/map/route?to=${room.id}`)} />
    </Screen>
  );
}
