import { router, useLocalSearchParams } from 'expo-router';
import { Button, EmptyState, Gap, Header, InfoTable, Screen } from '../../../components/ui';
import { roomInfo } from '../../../data/model';
import { fullDate, hhmm } from '../../../lib/time';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function Booked() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { bookings } = useStore();
  const b = bookings.find((x) => x.id === id);
  if (!b) {
    return (
      <Screen>
        <Header title="Бронь" />
        <EmptyState icon="bookmark" title="Бронь не найдена" text="Возможно, её отменили." />
        <Button title="Мои брони" style={{ marginTop: 20 }} onPress={() => router.replace('/map/bookings')} />
      </Screen>
    );
  }
  const room = roomInfo(b.roomId);
  const s = new Date(b.start);
  return (
    <Screen>
      <Header title="Подтверждение" subtitle="Бронь сохранена" />
      <EmptyState icon="check" tone="success" title="Бронь сохранена" text={'Напомним о ней в уведомлениях\nи на главном экране.'} />
      <Gap h={18} />
      <InfoTable
        rows={[
          { label: 'Аудитория', value: `${room.id} • ${room.floor} этаж` },
          { label: 'Дата', value: fullDate(s) },
          { label: 'Время', value: `${hhmm(s)} – ${hhmm(new Date(b.end))}` },
          { label: 'Цель', value: b.purpose },
          { label: 'Статус', value: 'Сохранена', valueColor: c.success },
        ]}
      />
      <Button title="Построить маршрут" style={{ marginTop: 28 }} onPress={() => router.push(`/map/route?to=${room.id}`)} />
      <Button title="Мои брони" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push('/map/bookings')} />
    </Screen>
  );
}
