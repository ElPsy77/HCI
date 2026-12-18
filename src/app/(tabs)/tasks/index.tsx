import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { TaskRow } from '../../../components/domain';
import { Button, Chip, EmptyState, Header, Hint, Screen, SectionTitle, Segmented, Grid } from '../../../components/ui';
import { sortTasks, taskStatus } from '../../../data/model';
import { plural } from '../../../lib/time';
import { useLayout } from '../../../components/layout';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function Tasks() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ tab?: string }>();
  const { tasks, toggleTaskDone, now } = useStore();
  const { padH } = useLayout();
  const [tab, setTab] = useState<'active' | 'done'>(params.tab === 'done' ? 'done' : 'active');
  const [subject, setSubject] = useState('Все');

  const active = sortTasks(tasks.filter((t) => !t.done));
  const done = tasks.filter((t) => t.done).sort((a, b) => (b.doneAt ?? b.due).localeCompare(a.doneAt ?? a.due));
  const subjects = Array.from(new Set(tasks.map((t) => t.subject).filter(Boolean)));
  const overdue = active.filter((t) => taskStatus(t, now) === 'overdue').length;
  const shown = (tab === 'active' ? active : done).filter((t) => subject === 'Все' || t.subject === subject);

  return (
    <Screen wide>
      <Header
        back={false}
        title={tab === 'done' ? 'Архив задач' : 'Дедлайны'}
        subtitle={tab === 'done' ? 'Сданные работы и лабораторные' : overdue ? `${overdue} ${plural(overdue, ['просрочена', 'просрочены', 'просрочено'])}` : 'Все задачи под контролем'}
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
          <EmptyState icon="check" tone="success" title={tasks.length ? 'Все дедлайны закрыты' : 'Дедлайнов пока нет'} text={tasks.length ? 'Отличная работа! Новые задачи появятся здесь после добавления.' : 'Добавьте лабораторную, эссе или экзамен — приложение напомнит о сроке.'} />
          <Button title="Добавить задачу" style={{ marginTop: 28 }} onPress={() => router.push('/tasks/new')} />
          <Button title="Посмотреть архив" variant="secondary" style={{ marginTop: 12 }} onPress={() => setTab('done')} />
        </>
      ) : (
        <>
          {subjects.length > 1 ? <SectionTitle title="Предмет" /> : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -padH }}>
            <View style={{ width: padH - 8 }} />
            {(subjects.length > 1 ? ['Все', ...subjects] : []).map((s) => (
              <Chip key={s} label={s} active={subject === s} onPress={() => setSubject(s)} />
            ))}
            <View style={{ width: padH - 8 }} />
          </ScrollView>
          <SectionTitle
            title={tab === 'active' ? 'Активные задачи' : 'Выполнено'}
            right={tab === 'active' ? 'По сроку сдачи' : `${shown.length} ${plural(shown.length, ['задача', 'задачи', 'задач'])}`}
          />
          <Grid min={340} max={2}>
            {shown.map((t) => (
              <TaskRow key={t.id} task={t} onToggle={() => toggleTaskDone(t.id)} />
            ))}
          </Grid>
          {shown.length === 0 ? <Hint>По этому предмету задач нет.</Hint> : null}
          <Hint>{tab === 'active' ? 'Нажмите на задачу, чтобы увидеть детали и чек-лист' : 'Здесь хранятся ваши выполненные задачи'}</Hint>
        </>
      )}
    </Screen>
  );
}
