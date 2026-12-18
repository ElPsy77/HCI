import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Badge, Button, Card, Dialog, EmptyState, Header, Screen, SectionTitle, Txt, Grid } from '../../../components/ui';
import { Booking, bookingActive, bookingLabel, roomInfo } from '../../../data/model';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function Bookings() {
  const { c } = useTheme();
  const { bookings, cancelBooking, now } = useStore();
  const [cancel, setCancel] = useState<Booking>();
  const sorted = [...bookings].sort((a, b) => a.start.localeCompare(b.start));
  const active = sorted.filter((b) => bookingActive(b, now));
  const past = sorted.filter((b) => !bookingActive(b, now)).reverse().slice(0, 10);

  return (
    <Screen wide>
      <Header title="Мои брони" subtitle="Активные и прошлые" />
      <SectionTitle title="Активные" style={{ marginTop: 6 }} />
      {active.length ? (
        <Grid min={320} max={3}>{active.map((b) => {
          const going = new Date(b.start) <= now;
          return (
            <Card key={b.id} onPress={() => router.push(`/map/room/${b.roomId}`)} style={{ marginBottom: 12 }}>
              <Badge label={going ? 'Идёт сейчас' : 'Сохранена'} tone="success" />
              <Txt size={16} weight="semibold" style={{ marginTop: 10 }}>
                {roomInfo(b.roomId).title}
              </Txt>
              <Txt size={12} color={c.secondary} style={{ marginTop: 6 }}>
                {bookingLabel(b, now)}
              </Txt>
              <Txt size={11} color={c.secondary} style={{ marginTop: 6 }}>
                {b.purpose} • {roomInfo(b.roomId).floor} этаж
              </Txt>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <Button small variant="soft" title="Маршрут" onPress={() => router.push(`/map/route?to=${b.roomId}`)} />
                <Button small variant="secondary" title="Отменить" onPress={() => setCancel(b)} />
              </View>
            </Card>
          );
        })}</Grid>
      ) : (
        <EmptyState icon="bookmark" title="Активных броней нет" text="Найдите свободную аудиторию и займите слот." />
      )}

      {past.length ? <SectionTitle title="Прошлые" /> : null}
      {past.map((b) => (
        <Card key={b.id} style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="check" size={17} color={c.onPrimarySoft} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt size={15} weight="semibold">
                {roomInfo(b.roomId).title}
              </Txt>
              <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                {bookingLabel(b, now)}
              </Txt>
            </View>
          </View>
        </Card>
      ))}
      <Button title="Найти аудиторию" variant="secondary" style={{ marginTop: 18 }} onPress={() => router.push('/map/free')} />
      <Dialog
        visible={!!cancel}
        onClose={() => setCancel(undefined)}
        title="Отменить бронь?"
        text={cancel ? `${roomInfo(cancel.roomId).title}, ${bookingLabel(cancel, now)}` : ''}
        primary={{
          title: 'Отменить бронь',
          variant: 'danger',
          onPress: () => {
            if (cancel) cancelBooking(cancel.id);
            setCancel(undefined);
          },
        }}
        secondary={{ title: 'Оставить', onPress: () => setCancel(undefined) }}
      />
    </Screen>
  );
}
