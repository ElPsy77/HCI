import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, Chip, Header, Hint, IconBox, Screen, SectionTitle, Txt } from '../../../components/ui';
import { freeRooms, gapsOn, sortTasks, studyPlaces } from '../../../data/model';
import { at, fullDate, plural, toMin } from '../../../lib/time';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function Gap() {
  const { c } = useTheme();
  const p = useLocalSearchParams<{ date?: string; from?: string; to?: string }>();
  const { lessons, bookings, tasks, now, closures } = useStore();
  const day = p.date ? new Date(p.date) : now;
  const gap = gapsOn(lessons, day).find((g) => !p.from || g.from === p.from) ?? gapsOn(lessons, day)[0];

  if (!gap) {
    return (
      <Screen>
        <Header title="Окно между парами" subtitle={fullDate(day)} />
        <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
          <Txt size={16} weight="semibold">
            Окон нет
          </Txt>
          <Txt size={13} color={c.secondary} style={{ marginTop: 6, textAlign: 'center' }}>
            В этот день между парами нет перерывов от 40 минут.
          </Txt>
        </Card>
        <Button title="Свободные аудитории" style={{ marginTop: 22 }} onPress={() => router.push('/map/free')} />
      </Screen>
    );
  }

  const m = gap.minutes;
  const floor = Math.floor(parseInt(gap.after.roomId, 10) / 100) || undefined;
  const rooms = freeRooms(at(day, gap.from), at(day, gap.to), lessons, bookings, floor, closures).slice(0, 10);
  const todo = sortTasks(tasks.filter((t) => !t.done)).slice(0, 2);

  return (
    <Screen>
      <Header title="Окно между парами" subtitle={fullDate(day)} />
      <Card tone="success" style={{ padding: 18 }}>
        <View style={{ alignSelf: 'flex-start', backgroundColor: c.surface, borderRadius: 12 }}>
          <IconBox name="clock" tone="success" />
        </View>
        <Txt size={11} weight="bold" color={c.success} upper style={{ marginTop: 16 }}>
          Свободное время
        </Txt>
        <Txt size={22} weight="bold" style={{ marginTop: 6 }}>
          {Math.floor(m / 60) ? `${Math.floor(m / 60)} ч ` : ''}
          {m % 60 ? `${m % 60} мин` : ''}
        </Txt>
        <Txt size={14} weight="medium" color={c.success} style={{ marginTop: 8 }}>
          {gap.from} – {gap.to}
        </Txt>
      </Card>
      <SectionTitle title="Между занятиями" />
      <Card onPress={() => router.push(`/schedule/class/${gap.before.id}`)} style={{ marginBottom: 12 }}>
        <Txt size={11} weight="bold" color={c.secondary} upper>
          до {gap.from}
        </Txt>
        <Txt size={14} weight="semibold" style={{ marginTop: 6 }}>
          {gap.before.title} • ауд. {gap.before.roomId}
        </Txt>
      </Card>
      <Card onPress={() => router.push(`/schedule/class/${gap.after.id}`)}>
        <Txt size={11} weight="bold" color={c.secondary} upper>
          в {gap.to}
        </Txt>
        <Txt size={14} weight="semibold" style={{ marginTop: 6 }}>
          {gap.after.title} • ауд. {gap.after.roomId}
        </Txt>
      </Card>

      {rooms.length ? (
        <>
          <SectionTitle title={floor ? `Не заняты вами на ${floor} этаже` : 'Не заняты вами'} right={`${rooms.length} ${plural(rooms.length, ['аудитория', 'аудитории', 'аудиторий'])}`} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {rooms.map((r) => (
              <Chip key={r} label={r} onPress={() => router.push(`/map/room/${r}`)} />
            ))}
          </View>
          <Hint>Без сервера приложение знает только ваше расписание и брони — аудиторию может занимать другая группа.</Hint>
        </>
      ) : null}

      <SectionTitle title="Места для учёбы" />
      {studyPlaces.map((s) => (
        <Card key={s.id} style={{ marginBottom: 10 }} onPress={s.id === 'cw3' ? () => router.push('/map/room/cw3') : undefined}>
          <Txt size={14} weight="semibold">
            {s.title}
          </Txt>
          <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
            {s.meta} • {s.features}
          </Txt>
        </Card>
      ))}

      {todo.length && toMin(gap.to) - toMin(gap.from) >= 40 ? (
        <>
          <SectionTitle title="Можно успеть" />
          {todo.map((t) => (
            <Card key={t.id} style={{ marginBottom: 10 }} onPress={() => router.push(`/tasks/${t.id}`)}>
              <Txt size={14} weight="semibold">
                {t.title}
              </Txt>
              <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                {t.subject}
              </Txt>
            </Card>
          ))}
        </>
      ) : null}
    </Screen>
  );
}
