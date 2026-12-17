import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { TaskRow } from '../../../components/domain';
import { Button, Chip, EmptyState, Header, Hint, Screen, SectionTitle, Segmented } from '../../../components/ui';
import { subjects } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

const order = { overdue: 0, today: 1, upcoming: 2 } as const;

export default function Tasks() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ tab?: string }>();
  const { tasks, toggleTaskDone } = useStore();
  const [tab, setTab] = useState<'active' | 'done'>(params.tab === 'done' ? 'done' : 'active');
  const [subject, setSubject] = useState('Все');

  const active = tasks.filter((t) => !t.done).sort((a, b) => order[a.status] - order[b.status]);
  const done = tasks.filter((t) => t.done);
  const shown = (tab === 'active' ? active : done).filter((t) => subject === 'Все' || t.subjectTag === subject);

  return (
    <Screen>
      <Header
        back={false}
        title={tab === 'done' ? 'Архив задач' : 'Дедлайны'}
        subtitle={tab === 'done' ? 'Сданные работы и лабораторные' : 'Все задачи под контролем'}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Новый дедлайн"
            onPress={() => router.push('/tasks/new')}
            style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}
          >
            <Feather name="plus" size={24} color={c.onPrimary} />
          </Pressable>
        }
      />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'active', label: `Активные ${active.length}` },
          { value: 'done', label: 'Завершённые' },
        ]}
      />

      {tab === 'active' && active.length === 0 ? (
        <>
          <View style={{ height: 24 }} />
          <EmptyState icon="check" tone="success" title="Все дедлайны закрыты" text="Отличная работа! Новые задачи появятся здесь после добавления." />
          <Button title="Добавить задачу" style={{ marginTop: 28 }} onPress={() => router.push('/tasks/new')} />
          <Button title="Посмотреть архив" variant="secondary" style={{ marginTop: 12 }} onPress={() => setTab('done')} />
        </>
      ) : (
        <>
          <SectionTitle title="Предмет" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -24 }}>
            <View style={{ width: 16 }} />
            {['Все', ...subjects].map((s) => (
              <Chip key={s} label={s} active={subject === s} onPress={() => setSubject(s)} />
            ))}
            <View style={{ width: 16 }} />
          </ScrollView>
          <SectionTitle
            title={tab === 'active' ? 'Активные задачи' : 'Выполнено'}
            right={tab === 'active' ? 'По сроку сдачи' : `${shown.length} ${shown.length === 1 ? 'задача' : shown.length < 5 ? 'задачи' : 'задач'}`}
          />
          {shown.map((t) => (
            <TaskRow key={t.id} task={t} onToggle={() => toggleTaskDone(t.id)} />
          ))}
          {shown.length === 0 ? <Hint>По этому предмету задач нет.</Hint> : null}
          <Hint>{tab === 'active' ? 'Нажмите на задачу, чтобы увидеть детали и чек-лист' : 'Здесь хранятся ваши выполненные задачи'}</Hint>
        </>
      )}
    </Screen>
  );
}
