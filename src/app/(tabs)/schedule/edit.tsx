import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { isTime, normTime, TimeInput } from '../../../components/pickers';
import { Button, Chip, Dialog, Header, Input, Label, Screen, Txt } from '../../../components/ui';
import { ClassKind, isKnownRoom, kindLabel } from '../../../data/model';
import { toMin, WEEKDAYS_SHORT } from '../../../lib/time';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';
import { useGoBack } from '../../../components/useGoBack';

const kinds: ClassKind[] = ['lecture', 'practice', 'lab', 'seminar'];

export default function EditLesson() {
  const { c } = useTheme();
  const goBack = useGoBack();
  const { id, weekday } = useLocalSearchParams<{ id?: string; weekday?: string }>();
  const { lessons, saveLesson, deleteLesson } = useStore();
  const existing = id ? lessons.find((l) => l.id === id) : undefined;
  const last = lessons[lessons.length - 1];

  const [wd, setWd] = useState(existing?.weekday ?? (Number(weekday) || 1));
  const [start, setStart] = useState(existing?.start ?? '');
  const [end, setEnd] = useState(existing?.end ?? '');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [kind, setKind] = useState<ClassKind>(existing?.kind ?? 'lecture');
  const [teacher, setTeacher] = useState(existing?.teacher ?? '');
  const [room, setRoom] = useState(existing?.roomId ?? '');
  const [askDelete, setAskDelete] = useState(false);
  const [tried, setTried] = useState(false);

  const subjects = Array.from(new Set(lessons.map((l) => l.title))).slice(0, 8);
  const timesOk = isTime(start) && isTime(end) && toMin(normTime(end)) > toMin(normTime(start));
  const valid = title.trim().length > 0 && timesOk && room.trim().length > 0;
  const roomWarn = room.trim() && !isKnownRoom(room.trim());

  const onStartChange = (t: string) => {
    setStart(t);
    // Пара по умолчанию — 50 минут.
    if (isTime(t) && !end) {
      const m = toMin(normTime(t)) + 50;
      setEnd(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
    }
  };

  const save = () => {
    setTried(true);
    if (!valid) return;
    saveLesson({ id: existing?.id, weekday: wd, start: normTime(start), end: normTime(end), title: title.trim(), kind, teacher: teacher.trim(), roomId: room.trim() });
    goBack();
  };

  return (
    <Screen narrow>
      <Header title={existing ? 'Изменить занятие' : 'Новое занятие'} subtitle="Повторяется каждую неделю" />

      <Label>День недели</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {WEEKDAYS_SHORT.map((d, i) => (
          <Chip key={d} label={d} active={wd === i + 1} onPress={() => setWd(i + 1)} />
        ))}
      </View>

      <Label>Время</Label>
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <TimeInput value={start} onChange={onStartChange} placeholder="Начало, 09:00" />
        <TimeInput value={end} onChange={setEnd} placeholder="Конец, 09:50" />
      </View>
      {tried && isTime(start) && isTime(end) && !timesOk ? (
        <Txt size={12} color={c.danger} style={{ marginTop: 6 }}>
          Конец должен быть позже начала
        </Txt>
      ) : null}

      <Label>Предмет</Label>
      <Input value={title} onChangeText={setTitle} placeholder="Например, Базы данных" />
      {!existing && subjects.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {subjects.map((s) => (
            <Chip
              key={s}
              label={s}
              active={title === s}
              onPress={() => {
                setTitle(s);
                const prev = lessons.find((l) => l.title === s);
                if (prev) {
                  if (!teacher) setTeacher(prev.teacher);
                  if (!room) setRoom(prev.roomId);
                }
              }}
            />
          ))}
        </View>
      ) : null}

      <Label>Тип занятия</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {kinds.map((k) => (
          <Chip key={k} label={kindLabel[k]} active={kind === k} onPress={() => setKind(k)} />
        ))}
      </View>

      <Label>Аудитория</Label>
      <Input value={room} onChangeText={setRoom} placeholder={last?.roomId ? `Например, ${last.roomId}` : 'Например, 309'} autoCapitalize="none" />
      {roomWarn ? (
        <Txt size={12} color={c.warning} style={{ marginTop: 6 }}>
          Такой аудитории нет на плане главного корпуса — маршрут построить не получится.
        </Txt>
      ) : null}

      <Label>Преподаватель</Label>
      <Input value={teacher} onChangeText={setTeacher} placeholder="ФИО (необязательно)" />

      {tried && !valid ? (
        <Txt size={13} color={c.danger} style={{ marginTop: 16 }}>
          Заполните предмет, время и аудиторию.
        </Txt>
      ) : null}
      <Button title={existing ? 'Сохранить' : 'Добавить в расписание'} style={{ marginTop: 24 }} onPress={save} />
      {existing ? <Button title="Удалить занятие" variant="secondary" style={{ marginTop: 12 }} onPress={() => setAskDelete(true)} /> : null}

      <Dialog
        visible={askDelete}
        onClose={() => setAskDelete(false)}
        title="Удалить занятие?"
        text={`«${existing?.title}» пропадёт из расписания на всех неделях.`}
        primary={{
          title: 'Удалить',
          variant: 'danger',
          onPress: () => {
            setAskDelete(false);
            if (existing) deleteLesson(existing.id);
            router.navigate('/schedule');
          },
        }}
        secondary={{ title: 'Отмена', onPress: () => setAskDelete(false) }}
      />
    </Screen>
  );
}
