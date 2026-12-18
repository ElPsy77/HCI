import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { DayPicker, TimeChips } from '../../../components/pickers';
import { Card, Chip, Header, Label, Note, Screen, SectionTitle, Segmented, Txt, Grid } from '../../../components/ui';
import { freeRooms, gapsOn, roomFreeUntil } from '../../../data/model';
import { mainFloors } from '../../../data/floors';
import { at, fromMin, nowMin, plural, sameDay, startOfDay, toMin } from '../../../lib/time';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

const floors = mainFloors.map((f) => f.n);
const slots = Array.from({ length: 13 }, (_, i) => fromMin(8 * 60 + i * 60));

export default function FreeRooms() {
  const { c } = useTheme();
  const { lessons, bookings, now, closures } = useStore();
  const [tab, setTab] = useState<'now' | 'time'>('now');
  const [floor, setFloor] = useState(3);
  const [day, setDay] = useState(startOfDay(now));
  const gap = gapsOn(lessons, now).find((g) => toMin(g.to) > nowMin(now));
  const [from, setFrom] = useState(gap?.from ?? fromMin(Math.min(19 * 60, (Math.floor(nowMin(now) / 60) + 1) * 60)));
  const [hours, setHours] = useState(1);

  const start = tab === 'now' ? now : at(day, from);
  const end = new Date(start.getTime() + (tab === 'now' ? 60000 : hours * 3600000));
  const list = freeRooms(start, end, lessons, bookings, floor, closures);
  const past = tab === 'time' && end.getTime() < now.getTime();

  return (
    <Screen wide>
      <Header title="Свободные аудитории" subtitle="Главный корпус" />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'now', label: 'Сейчас' },
          { value: 'time', label: 'На время' },
        ]}
      />
      <Label>Этаж</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {floors.map((f) => (
          <Chip key={f} label={`${f}`} active={floor === f} onPress={() => setFloor(f)} />
        ))}
      </View>

      {tab === 'time' ? (
        <>
          <Label>День</Label>
          <DayPicker value={day} onChange={setDay} from={now} />
          <Label>С</Label>
          <TimeChips value={from} onChange={setFrom} options={gap && sameDay(day, now) ? Array.from(new Set([gap.from, ...slots])) : slots} />
          <Label>На сколько</Label>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[1, 2, 3].map((h) => (
              <Chip key={h} label={`${h} ч`} active={hours === h} onPress={() => setHours(h)} />
            ))}
          </View>
          {gap && sameDay(day, now) ? (
            <View style={{ marginTop: 16 }}>
              <Note tone="success" title="Ваше окно сегодня" text={`${gap.from} – ${gap.to}`} />
            </View>
          ) : null}
        </>
      ) : null}

      <SectionTitle
        title={tab === 'now' ? `Не заняты вами сейчас • ${floor} этаж` : `${fromMin(toMin(from))}–${fromMin(toMin(from) + hours * 60)} • ${floor} этаж`}
        right={`${list.length} ${plural(list.length, ['аудитория', 'аудитории', 'аудиторий'])}`}
      />
      {past ? (
        <Txt size={13} color={c.secondary}>
          Это время уже прошло.
        </Txt>
      ) : (
        <Grid min={240} max={4} gap={10}>{list.map((id) => {
          const until = tab === 'now' ? roomFreeUntil(id, now, lessons, bookings, closures) : undefined;
          return (
            <Card key={id} onPress={() => router.push(`/map/room/${id}`)} style={{ marginBottom: 10, flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Txt size={15} weight="semibold">
                  Аудитория {id}
                </Txt>
                <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                  {until !== undefined ? `до ${fromMin(until)} — дальше ваша пара/бронь` : `${floor} этаж`}
                </Txt>
              </View>
              {tab === 'time' ? (
                <Chip label="Бронь" onPress={() => router.push({ pathname: '/map/book', params: { id, date: day.toISOString(), start: from } })} />
              ) : null}
            </Card>
          );
        })}</Grid>
      )}
      <View style={{ marginTop: 12 }}>
        <Note
          title="Почему «не заняты вами»"
          text="MVP работает без сервера и знает только ваше расписание и брони. Реальную загрузку аудиторий (другие группы, мероприятия) покажет версия с интеграцией в систему университета."
        />
      </View>
    </Screen>
  );
}
