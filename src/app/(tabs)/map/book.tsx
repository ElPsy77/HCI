import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { DayPicker } from '../../../components/pickers';
import { Button, Card, Chip, Header, Input, Label, Note, OptionPair, Radio, Screen, Txt } from '../../../components/ui';
import { roomBusy, roomInfo } from '../../../data/model';
import { at, fromMin, fullDate, nowMin, sameDay, startOfDay, toMin } from '../../../lib/time';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

const purposes = ['Самоподготовка', 'Командная работа', 'Консультация'];
// Слоты по 10 минут не нужны: шаг 30 минут с 08:00 до 20:00.
const allSlots = Array.from({ length: 25 }, (_, i) => fromMin(8 * 60 + i * 30));

export default function Book() {
  const { c } = useTheme();
  const { id, date, start: startParam } = useLocalSearchParams<{ id?: string; date?: string; start?: string }>();
  const { addBooking, lessons, bookings, now, closures } = useStore();
  const room = roomInfo(id ?? '305');
  const [day, setDay] = useState(() => (date ? startOfDay(new Date(date)) : startOfDay(now)));
  const [start, setStart] = useState<string | undefined>(startParam);
  const [hours, setHours] = useState<1 | 2>(1);
  const [purpose, setPurpose] = useState(purposes[0]);
  const [custom, setCustom] = useState('');
  const [error, setError] = useState<string>();

  const isToday = sameDay(day, now);
  const slots = allSlots.filter((s) => !isToday || toMin(s) > nowMin(now) - 15);
  const slotBusy = (s: string, h: number) => {
    const a = at(day, s);
    return roomBusy(room.id, a, new Date(a.getTime() + h * 3600000), lessons, bookings, closures);
  };
  const twoOk = start ? !slotBusy(start, 2).busy : true;
  const endLabel = start ? fromMin(toMin(start) + hours * 60) : '';

  const confirm = () => {
    if (!start) return;
    const s = at(day, start);
    const res = addBooking({
      roomId: room.id,
      start: s.toISOString(),
      end: new Date(s.getTime() + hours * 3600000).toISOString(),
      purpose: purpose === 'Другое' ? custom.trim() || 'Другое' : purpose,
    });
    if (typeof res === 'string') setError(res);
    else router.replace({ pathname: '/map/booked', params: { id: res.id } });
  };

  return (
    <Screen narrow>
      <Header title="Забронировать" subtitle={`${room.title} • ${room.floor} этаж`} />
      <Label>День</Label>
      <DayPicker
        value={day}
        onChange={(d) => {
          setDay(d);
          setStart(undefined);
          setError(undefined);
        }}
        days={14}
        from={now}
      />
      <Label>Начало</Label>
      {slots.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {slots.map((s) => {
            const b = slotBusy(s, 1).busy;
            return b ? (
              <View key={s} style={{ opacity: 0.35 }}>
                <Chip label={`${s} занято`} />
              </View>
            ) : (
              <Chip
                key={s}
                label={s}
                active={start === s}
                onPress={() => {
                  setStart(s);
                  setError(undefined);
                  if (slotBusy(s, 2).busy) setHours(1);
                }}
              />
            );
          })}
        </View>
      ) : (
        <Txt size={13} color={c.secondary}>
          На сегодня слоты закончились — выберите другой день.
        </Txt>
      )}

      <Label>Длительность</Label>
      <OptionPair<1 | 2>
        value={hours}
        onChange={setHours}
        disabled={twoOk ? [] : [2]}
        options={[
          { value: 1, label: '1 час' },
          { value: 2, label: '2 часа' },
        ]}
      />
      {!twoOk ? (
        <Txt size={11} color={c.secondary} style={{ marginTop: 10 }}>
          2 часа недоступны: дальше аудитория занята
        </Txt>
      ) : null}

      <Label>Цель</Label>
      {[...purposes, 'Другое'].map((p) => (
        <Pressable key={p} accessibilityRole="radio" accessibilityState={{ checked: p === purpose }} onPress={() => setPurpose(p)}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10 }}>
            <Radio checked={p === purpose} />
            <Txt size={14} weight={p === purpose ? 'semibold' : 'regular'}>
              {p}
            </Txt>
          </Card>
        </Pressable>
      ))}
      {purpose === 'Другое' ? <Input value={custom} onChangeText={setCustom} placeholder="Опишите цель" /> : null}

      <View style={{ marginTop: 12 }}>
        {start ? (
          <Note tone="success" title="Выбранное время" text={`${fullDate(day)} • ${start} – ${endLabel}`} />
        ) : (
          <Note title="Выберите время начала" text="Занятые слоты учитывают ваше расписание и брони." />
        )}
      </View>
      {error ? (
        <Card tone="warning" style={{ marginTop: 12 }}>
          <Txt size={13} weight="semibold">
            Не получилось забронировать
          </Txt>
          <Txt size={13} style={{ marginTop: 4 }}>
            {error}
          </Txt>
        </Card>
      ) : null}

      <Button title="Подтвердить бронь" disabled={!start} style={{ marginTop: 28 }} onPress={confirm} />
      <Txt size={11} color={c.secondary} style={{ marginTop: 12 }}>
        В MVP бронь хранится на вашем телефоне и служит личной отметкой. В полной версии она уйдёт в общую систему университета.
      </Txt>
    </Screen>
  );
}
