import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';
import { Button, Card, Header, Label, Note, OptionPair, Radio, Screen, Txt } from '../../../components/ui';
import { findRoom } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

const purposes = ['Самоподготовка', 'Командная работа'];

export default function Book() {
  const { c } = useTheme();
  const { id, until } = useLocalSearchParams<{ id?: string; until?: string }>();
  const { addBooking } = useStore();
  const room = findRoom(id ?? '305') ?? findRoom('305')!;
  const [hours, setHours] = useState<1 | 2>(1);
  const [purpose, setPurpose] = useState(purposes[0]);

  // Слот начинается в 11:50; 2 часа недоступны, если аудитория занята раньше.
  const startMin = 11 * 60 + 50;
  const untilMin = until ? Number(until.slice(0, 2)) * 60 + Number(until.slice(3)) : 13 * 60;
  const twoHoursOk = startMin + 120 <= untilMin;
  const endMin = startMin + hours * 60;
  const end = `${String(Math.floor(endMin / 60)).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
  const time = `11:50 – ${end}`;

  return (
    <Screen>
      <Header title="Занять слот" subtitle={`${room.title} • ${room.floor} этаж`} />
      <Card tone="soft">
        <Txt size={11} weight="bold" color={c.primary} upper>
          Сегодня, 14 октября
        </Txt>
        <Txt size={15} weight="bold" style={{ marginTop: 6 }}>
          Начало в 11:50
        </Txt>
      </Card>

      <Label>Длительность</Label>
      <OptionPair<1 | 2>
        value={hours}
        onChange={setHours}
        disabled={twoHoursOk ? [] : [2]}
        options={[
          { value: 1, label: '1 час' },
          { value: 2, label: '2 часа' },
        ]}
      />
      {!twoHoursOk ? (
        <Txt size={11} color={c.secondary} style={{ marginTop: 10 }}>
          2 часа недоступны: аудитория занята с {until ?? '13:00'}
        </Txt>
      ) : null}

      <Label>Цель</Label>
      {purposes.map((p) => (
        <Pressable key={p} accessibilityRole="radio" accessibilityState={{ checked: p === purpose }} onPress={() => setPurpose(p)}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10 }}>
            <Radio checked={p === purpose} />
            <Txt size={14} weight={p === purpose ? 'semibold' : 'regular'}>
              {p}
            </Txt>
          </Card>
        </Pressable>
      ))}

      <Note tone="success" title="Выбранное время" text={`${time} • ${hours} ${hours === 1 ? 'час' : 'часа'}`} />

      <Button
        title="Подтвердить бронь"
        style={{ marginTop: 28 }}
        onPress={() => {
          const b = addBooking({ roomId: room.id, date: 'Сегодня, 14 октября', time, purpose });
          router.replace({ pathname: '/map/booked', params: { id: b.id } });
        }}
      />
    </Screen>
  );
}
