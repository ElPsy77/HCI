import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Badge, Button, Card, EmptyState, Header, Screen, SectionTitle, Txt } from '../../../components/ui';
import { findRoom } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function Bookings() {
  const { c } = useTheme();
  const { bookings } = useStore();
  const active = bookings.filter((b) => b.active);
  const past = bookings.filter((b) => !b.active);

  return (
    <Screen>
      <Header title="Мои брони" subtitle="Активные и прошлые отметки" />
      <SectionTitle title="Активная" style={{ marginTop: 6 }} />
      {active.length ? (
        active.map((b) => (
          <Card key={b.id} onPress={() => router.push(`/map/room/${b.roomId}`)} style={{ marginBottom: 12 }}>
            <Badge label="Подтверждена" tone="success" />
            <Txt size={16} weight="semibold" style={{ marginTop: 10 }}>
              {findRoom(b.roomId)?.title}
            </Txt>
            <Txt size={12} color={c.secondary} style={{ marginTop: 6 }}>
              {b.date.replace(', 14 октября', '')} • {b.time}
            </Txt>
            <Txt size={11} color={c.secondary} style={{ marginTop: 6 }}>
              {b.purpose} • {findRoom(b.roomId)?.floor} этаж
            </Txt>
          </Card>
        ))
      ) : (
        <EmptyState icon="bookmark" title="Активных броней нет" text="Найдите свободную аудиторию и займите слот." />
      )}

      <SectionTitle title="Прошлые" />
      {past.map((b) => (
        <Card key={b.id} style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Feather name="check" size={17} color={c.onPrimarySoft} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt size={15} weight="semibold">
                {findRoom(b.roomId)?.title}
              </Txt>
              <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                {b.date} • {b.time}
              </Txt>
              <Txt size={10} weight="bold" color={c.secondary} upper style={{ marginTop: 6 }}>
                Завершена
              </Txt>
            </View>
          </View>
        </Card>
      ))}
      <Button title="Найти аудиторию" variant="secondary" style={{ marginTop: 18 }} onPress={() => router.push('/map/free')} />
    </Screen>
  );
}
