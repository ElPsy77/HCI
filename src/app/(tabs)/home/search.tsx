import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { EmptyState, Header, Hint, Input, RowCard, Screen, SectionTitle, Grid } from '../../../components/ui';
import { allRoomIds, roomInfo, taskDueLabel } from '../../../data/model';
import { plural, WEEKDAYS_SHORT } from '../../../lib/time';
import { useStore } from '../../../state/store';

type Result = {
  key: string;
  title: string;
  subtitle: string;
  icon: 'calendar' | 'check' | 'map-pin' | 'user';
  tone: 'primary' | 'warning' | 'success' | 'purple';
  href: string;
};

export default function Search() {
  const { tasks, lessons, contacts, now } = useStore();
  const [q, setQ] = useState('');

  const results = useMemo<Result[]>(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const ls: Result[] = lessons
      .filter((l) => (l.title + ' ' + l.teacher).toLowerCase().includes(s))
      .map((l) => ({ key: l.id, title: l.title, subtitle: `Занятие • ${WEEKDAYS_SHORT[l.weekday - 1]}, ${l.start} • ауд. ${l.roomId}`, icon: 'calendar', tone: 'primary', href: `/schedule/class/${l.id}` }));
    const ts: Result[] = tasks
      .filter((t) => (t.title + ' ' + t.subject).toLowerCase().includes(s))
      .map((t) => ({ key: t.id, title: t.title, subtitle: `Дедлайн • ${t.done ? 'сдано' : taskDueLabel(t, now).toLowerCase()}`, icon: 'check', tone: 'warning', href: `/tasks/${t.id}` }));
    const cs: Result[] = contacts
      .filter((x) => (x.name + ' ' + x.subject).toLowerCase().includes(s))
      .map((x) => ({ key: x.id, title: x.name, subtitle: `Контакт • ${x.subject}`, icon: 'user', tone: 'purple', href: `/profile/contact/${x.id}` }));
    const rs: Result[] = allRoomIds
      .filter((id) => id.startsWith(s.replace(/\D/g, '')) && /\d/.test(s))
      .slice(0, 8)
      .map((id) => ({ key: `room-${id}`, title: roomInfo(id).title, subtitle: `${roomInfo(id).floor} этаж • главный корпус`, icon: 'map-pin', tone: 'success', href: `/map/room/${id}` }));
    return [...ls, ...ts, ...cs, ...rs];
  }, [q, tasks, lessons, contacts, now]);

  return (
    <Screen>
      <Header title="Поиск" subtitle="Занятия, дедлайны, контакты и аудитории" />
      <Input icon="search" value={q} onChangeText={setQ} placeholder="Что ищем?" onClear={() => setQ('')} autoFocus returnKeyType="search" />
      {q.trim() ? (
        <>
          <SectionTitle title="Результаты поиска" right={`${results.length} ${plural(results.length, ['результат', 'результата', 'результатов'])}`} />
          {results.length ? (
            <Grid min={320} max={2}>{results.map((r) => <RowCard key={r.key} title={r.title} subtitle={r.subtitle} icon={r.icon} tone={r.tone} onPress={() => router.push(r.href)} />)}</Grid>
          ) : (
            <EmptyState icon="search" title="Ничего не найдено" text="Попробуйте другое название предмета, задачи, имя преподавателя или номер аудитории." />
          )}
        </>
      ) : null}
      <Hint>Ищите по предмету, задаче, преподавателю или номеру аудитории</Hint>
    </Screen>
  );
}
