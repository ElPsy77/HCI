import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { EmptyState, Header, Hint, Input, RowCard, Screen, SectionTitle } from '../../../components/ui';
import { allClasses, rooms } from '../../../data/mock';
import { useStore } from '../../../state/store';

type Result = { key: string; title: string; subtitle: string; icon: 'calendar' | 'check' | 'map-pin'; tone: 'primary' | 'warning' | 'success'; href: string };

export default function Search() {
  const { tasks } = useStore();
  const [q, setQ] = useState('базы');

  const results = useMemo<Result[]>(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const seen = new Set<string>();
    const cls: Result[] = allClasses
      .filter((x) => x.title.toLowerCase().includes(s) && !seen.has(x.title) && seen.add(x.title))
      .map((x) => ({ key: x.id, title: x.title, subtitle: `Занятие • ${x.id === 'db' ? 'сегодня' : 'на неделе'}, ${x.start}`, icon: 'calendar', tone: 'primary', href: `/schedule/class/${x.id}` }));
    const ts: Result[] = tasks
      .filter((t) => (t.title + t.subject).toLowerCase().includes(s))
      .map((t) => ({ key: t.id, title: t.title, subtitle: `Дедлайн • ${t.dueLabel.toLowerCase()}`, icon: 'check', tone: 'warning', href: `/tasks/${t.id}` }));
    const rs: Result[] = rooms
      .filter((r) => (r.title + ' ' + r.id + ' ' + (r.next ?? '')).toLowerCase().includes(s))
      .map((r) => ({ key: r.id, title: r.kind === 'lab' && s.startsWith('баз') ? 'Лаборатория баз данных' : r.title, subtitle: `${r.title.replace('Лаборатория', 'Аудитория')} • ${r.building.toLowerCase()}`, icon: 'map-pin', tone: 'success', href: `/map/room/${r.id}` }));
    return [...cls, ...ts, ...rs];
  }, [q, tasks]);

  return (
    <Screen>
      <Header title="Поиск" subtitle="Занятия, задачи и аудитории" />
      <Input icon="search" value={q} onChangeText={setQ} placeholder="Что ищем?" onClear={() => setQ('')} autoFocus returnKeyType="search" />
      {q.trim() ? (
        <>
          <SectionTitle title="Результаты поиска" right={`${results.length} ${results.length === 1 ? 'результат' : results.length < 5 && results.length > 0 ? 'результата' : 'результатов'}`} />
          {results.length ? (
            results.map((r) => <RowCard key={r.key} title={r.title} subtitle={r.subtitle} icon={r.icon} tone={r.tone} onPress={() => router.push(r.href)} />)
          ) : (
            <EmptyState icon="search" title="Ничего не найдено" text="Попробуйте другое название предмета, задачи или номер аудитории." />
          )}
        </>
      ) : null}
      <Hint>Ищите по названию предмета, задачи или номеру аудитории</Hint>
    </Screen>
  );
}
