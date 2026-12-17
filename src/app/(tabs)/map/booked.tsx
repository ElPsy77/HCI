import { router, useLocalSearchParams } from 'expo-router';
import { Button, EmptyState, Gap, Header, InfoTable, Screen } from '../../../components/ui';
import { findRoom } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function Booked() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { bookings } = useStore();
  const b = bookings.find((x) => x.id === id) ?? bookings[0];
  const room = findRoom(b?.roomId ?? '305');

  return (
    <Screen>
      <Header title="Подтверждение" subtitle="Бронь сохранена" />
      <EmptyState icon="check" tone="success" title="Бронь подтверждена" text={'Место будет ждать вас\nв выбранное время.'} />
      <Gap h={18} />
      <InfoTable
        rows={[
          { label: 'Аудитория', value: `${room?.id ?? '305'} • ${room?.floor ?? 3} этаж` },
          { label: 'Дата', value: b?.date ?? 'Сегодня, 14 октября' },
          { label: 'Время', value: b?.time ?? '11:50 – 12:50' },
          { label: 'Статус', value: 'Подтверждена', valueColor: c.success },
        ]}
      />
      <Button title="Построить маршрут" style={{ marginTop: 28 }} onPress={() => router.push(`/map/route?to=${room?.id ?? '305'}`)} />
      <Button title="Мои брони" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push('/map/bookings')} />
    </Screen>
  );
}
