import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { statusBadge } from '../../../components/domain';
import { IconButton } from '../../../components/IconButton';
import { Badge, Button, Card, CheckRow, Dialog, EmptyState, Header, Hint, Input, Screen, SectionTitle, Txt } from '../../../components/ui';
import { useGoBack } from '../../../components/useGoBack';
import { remindLabel, taskDueLabel } from '../../../data/model';
import { fullDate, hhmm } from '../../../lib/time';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function TaskCard() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, toggleSubtask, toggleTaskDone, deleteTask, addSubtask, now } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [sub, setSub] = useState('');
  const goBack = useGoBack();
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return (
      <Screen>
        <Header title="Карточка задачи" />
        <EmptyState icon="trash-2" title="Задача удалена" text="Эта задача больше не существует." />
      </Screen>
    );
  }

  const due = new Date(task.due);
  const doneSubs = task.subtasks.filter((s) => s.done).length;
  const add = () => {
    if (!sub.trim()) return;
    addSubtask(task.id, sub.trim());
    setSub('');
  };

  return (
    <Screen>
      <Header
        title="Карточка задачи"
        subtitle={task.subject}
        right={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <IconButton icon="edit-2" label="Изменить задачу" onPress={() => router.push(`/tasks/new?id=${task.id}`)} />
            <IconButton icon="trash-2" label="Удалить задачу" onPress={() => setConfirm(true)} />
          </View>
        }
      />
      <Card>
        <Badge {...statusBadge(task, now)} />
        <Txt size={18} weight="bold" style={{ marginTop: 14 }}>
          {task.title}
        </Txt>
        {task.description ? (
          <Txt size={13} color={c.secondary} style={{ marginTop: 8 }}>
            {task.description}
          </Txt>
        ) : null}
        <View style={{ height: 1, backgroundColor: c.border, marginVertical: 16 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Feather name="calendar" size={17} color={c.secondary} />
          <Txt size={13} weight="semibold">
            {fullDate(due)}, {hhmm(due)}
          </Txt>
        </View>
        <Txt size={12} color={c.secondary} style={{ marginTop: 6, marginLeft: 27 }}>
          {task.done ? 'Сдано' : taskDueLabel(task, now)}
        </Txt>
      </Card>

      <SectionTitle title="Подзадачи" right={task.subtasks.length ? `${doneSubs} из ${task.subtasks.length}` : undefined} />
      {task.subtasks.length ? (
        <Card style={{ paddingVertical: 2, marginBottom: 10 }}>
          {task.subtasks.map((s, i) => (
            <CheckRow key={s.id} label={s.title} checked={s.done} onPress={() => toggleSubtask(task.id, s.id)} last={i === task.subtasks.length - 1} />
          ))}
        </Card>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Input value={sub} onChangeText={setSub} placeholder="Добавить шаг" onSubmitEditing={add} returnKeyType="done" />
        </View>
        <Button title="Добавить" variant="soft" onPress={add} disabled={!sub.trim()} />
      </View>

      <Button
        title={task.done ? 'Вернуть в активные' : 'Отметить выполненным'}
        variant={task.done ? 'secondary' : 'primary'}
        style={{ marginTop: 28 }}
        onPress={() => {
          toggleTaskDone(task.id);
          if (!task.done) goBack();
        }}
      />
      <Hint>Напоминание: {remindLabel(task.remind).toLowerCase()}</Hint>

      <Dialog
        visible={confirm}
        onClose={() => setConfirm(false)}
        title="Удалить задачу?"
        text={`«${task.title}» будет удалено вместе с подзадачами. Это действие нельзя отменить.`}
        primary={{
          title: 'Удалить задачу',
          variant: 'danger',
          onPress: () => {
            setConfirm(false);
            goBack();
            deleteTask(task.id);
          },
        }}
        secondary={{ title: 'Не удалять', onPress: () => setConfirm(false) }}
      />
    </Screen>
  );
}
