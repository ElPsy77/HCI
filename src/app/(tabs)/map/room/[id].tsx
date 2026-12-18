import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Button, Card, Header, InfoTable, Note, Screen, SectionTitle, Txt } from '../../../../components/ui';
import { BUILDING, lessonsOn, roomBusy, roomFreeUntil, roomInfo } from '../../../../data/model';
import { roomOnPlan } from '../../../../data/floors';
import { addDays, fromMin, hhmm, relDateTime, WEEKDAYS_SHORT } from '../../../../lib/time';
import { useStore } from '../../../../state/store';
import { useTheme } from '../../../../theme/theme';

export default function RoomCard() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { favorites, toggleFavorite, lessons, bookings, now, closures } = useStore();
  const room = roomInfo(id ?? '309');
  const fav = favorites.includes(room.id);
  const busy = roomBusy(room.id, now, new Date(now.getTime() + 60000), lessons, bookings, closures);
  const until = roomFreeUntil(room.id, now, lessons, bookings, closures);
  const myClosures = closures.filter((x) => x.roomId === room.id && new Date(x.to) > now);
  const myLessons = lessons.filter((l) => l.roomId === room.id).sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start));
  const myBookings = bookings.filter((b) => b.roomId === room.id && new Date(b.end) > now);
  const status = busy.busy ? ('closed' in busy ? busy.reason : `Занята вами: ${busy.reason}`) : until !== undefined ? `Не занята вами до ${fromMin(until)}` : 'Не занята вами сегодня';
  const todayLessons = lessonsOn(lessons, now).filter((l) => l.roomId === room.id);

  return (
    <Screen>
      <Header title={room.title} subtitle={`${BUILDING} • ${room.floor} этаж`} />
      <Card tone="primary" style={{ padding: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <Txt size={11} weight="bold" color={c.onPrimaryMuted} upper>
              {room.kind === 'lab' ? 'Лаборатория' : room.kind === 'cowork' ? 'Коворкинг' : 'Аудитория'}
            </Txt>
            <Txt size={32} weight="bold" color={c.onPrimary} style={{ marginTop: 6 }}>
              {room.kind === 'cowork' ? `${room.floor} этаж` : room.id}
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
          {status}
        </Txt>
      </Card>
      <SectionTitle title="О помещении" />
      <InfoTable
        rows={[
          { label: 'Вместимость', value: `≈ ${room.capacity} человек` },
          { label: 'Оборудование', value: room.equipment },
          { label: 'Удобства', value: room.amenities },
        ]}
      />
      {myLessons.length || myBookings.length ? (
        <>
          <SectionTitle title="У вас здесь" />
          <Card style={{ paddingVertical: 6 }}>
            {myLessons.map((l, i) => (
              <Txt key={l.id} size={13} style={{ paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: c.border }}>
                {WEEKDAYS_SHORT[l.weekday - 1]} {l.start}–{l.end} • {l.title}
              </Txt>
            ))}
            {myBookings.map((b, i) => (
              <Txt key={b.id} size={13} style={{ paddingVertical: 8, borderTopWidth: i || myLessons.length ? 1 : 0, borderTopColor: c.border }}>
                Бронь {new Date(b.start).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} {hhmm(new Date(b.start))}–{hhmm(new Date(b.end))}
              </Txt>
            ))}
          </Card>
        </>
      ) : null}
      {todayLessons.length === 0 ? null : (
        <View style={{ marginTop: 18 }}>
          <Note title="Сегодня здесь ваша пара" text={todayLessons.map((l) => `${l.start} ${l.title}`).join(', ')} />
        </View>
      )}
      {myClosures.map((cl) => (
        <View key={cl.id} style={{ marginTop: 18 }}>
          <Note tone="warning" title={`Закрыта: ${cl.reason.toLowerCase()}`} text={`${relDateTime(new Date(cl.from), now)} – ${relDateTime(new Date(cl.to), now)} • объявлено деканатом`} />
        </View>
      ))}
      <View style={{ marginTop: 18 }}>
        <Note title="Как считается занятость" text="Учитываются ваше расписание, брони и закрытия, которые публикует деканат. Общую загрузку аудиторий даст интеграция с университетом." />
      </View>
      {room.kind !== 'cowork' ? <Button title="Забронировать" style={{ marginTop: 28 }} onPress={() => router.push(`/map/book?id=${room.id}`)} /> : null}
      {roomOnPlan(room.id) ? (
        <Button title="Построить маршрут" variant={room.kind === 'cowork' ? 'primary' : 'secondary'} style={{ marginTop: 12 }} onPress={() => router.push(`/map/route?to=${room.id}`)} />
      ) : null}
      <Button title="Показать на плане" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.navigate({ pathname: '/map', params: { room: room.id, floor: String(room.floor), t: String(addDays(now, 0).getTime()) } })} />
    </Screen>
  );
}
