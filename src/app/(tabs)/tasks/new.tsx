import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { DayPicker, isTime, normTime, TimeChips, TimeInput } from '../../../components/pickers';
import { Button, Chip, Header, Input, Label, Note, Screen, Txt } from '../../../components/ui';
import { useGoBack } from '../../../components/useGoBack';
import { remindOptions } from '../../../data/model';
import { notificationsSupported } from '../../../lib/notify';
import { at, fullDate, hhmm, startOfDay } from '../../../lib/time';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

const times = ['09:00', '12:00', '15:00', '18:00', '21:00', '23:59'];

export default function NewTask() {
  const { c } = useTheme();
  const goBack = useGoBack();
  const { id, subject: subjectParam } = useLocalSearchParams<{ id?: string; subject?: string }>();
  const { saveTask, lessons, tasks, now } = useStore();
  const existing = id ? tasks.find((t) => t.id === id) : undefined;
  const due0 = existing ? new Date(existing.due) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [subject, setSubject] = useState(existing?.subject ?? subjectParam ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [day, setDay] = useState<Date>(due0 ? startOfDay(due0) : startOfDay(now));
  const [time, setTime] = useState(due0 ? hhmm(due0) : '23:59');
  const [remind, setRemind] = useState(existing?.remind ?? 60);
  const [tried, setTried] = useState(false);

  const subjects = Array.from(new Set([...lessons.map((l) => l.title), ...tasks.map((t) => t.subject)].filter(Boolean)));
  const due = isTime(time) ? at(day, normTime(time)) : null;
  const past = !!due && due.getTime() < now.getTime();
  const ok = title.trim().length > 0 && subject.trim().length > 0 && !!due;

  return (
    <Screen narrow>
      <Header title={existing ? 'Изменить дедлайн' : 'Новый дедлайн'} subtitle="Заполните данные задачи" />
      <Label>Название</Label>
      <Input value={title} onChangeText={setTitle} placeholder="Например, лабораторная работа №3" />
      <Label>Предмет</Label>
      <Input value={subject} onChangeText={setSubject} placeholder="Например, Базы данных" />
      {subjects.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {subjects.slice(0, 8).map((s) => (
            <Chip key={s} label={s} active={subject === s} onPress={() => setSubject(s)} />
          ))}
        </View>
      ) : null}
      <Label>Описание</Label>
      <Input value={description} onChangeText={setDescription} placeholder="Что нужно сделать (необязательно)" multiline />
      <Label>Дата сдачи</Label>
      <DayPicker value={day} onChange={setDay} days={60} from={due0 && due0 < now ? due0 : now} />
      <Label>Время</Label>
      <TimeChips value={time} onChange={setTime} options={times} />
      <View style={{ marginTop: 10 }}>
        <TimeInput value={time} onChange={setTime} placeholder="Или введите, 14:30" />
      </View>
      {due ? (
        <Txt size={13} color={past ? c.warning : c.secondary} style={{ marginTop: 10 }}>
          Срок: {fullDate(due)}, {hhmm(due)}
          {past ? ' — уже прошёл' : ''}
        </Txt>
      ) : null}
      <Label>Напоминание</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {remindOptions.map((o) => (
          <Chip key={o.value} label={o.label} active={remind === o.value} onPress={() => setRemind(o.value)} />
        ))}
      </View>
      <View style={{ marginTop: 24 }}>
        <Note
          title={notificationsSupported ? 'Напомним на телефоне' : 'Напоминания — в приложении'}
          text={
            notificationsSupported
              ? 'Уведомление придёт, даже если приложение закрыто.'
              : 'В браузере push-напоминания недоступны: срок будет виден на главной и в уведомлениях внутри приложения.'
          }
        />
      </View>
      {tried && !ok ? (
        <Txt size={13} color={c.danger} style={{ marginTop: 16 }}>
          Укажите название, предмет и время в формате ЧЧ:ММ.
        </Txt>
      ) : null}
      <Button
        title={existing ? 'Сохранить' : 'Создать задачу'}
        style={{ marginTop: 28 }}
        onPress={() => {
          setTried(true);
          if (!ok || !due) return;
          saveTask({ id: existing?.id, title: title.trim(), subject: subject.trim(), description: description.trim(), due: due.toISOString(), remind });
          goBack();
        }}
      />
    </Screen>
  );
}
