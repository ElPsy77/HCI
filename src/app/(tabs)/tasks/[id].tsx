import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { statusBadge } from '../../../components/domain';
import { Badge, Button, Card, CheckRow, Dialog, EmptyState, Header, Hint, Screen, SectionTitle, Txt } from '../../../components/ui';
import { useGoBack } from '../../../components/useGoBack';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function TaskCard() {
  const { c, highContrast } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, toggleSubtask, toggleTaskDone, deleteTask } = useStore();
  const [confirm, setConfirm] = useState(false);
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

  const doneSubs = task.subtasks.filter((s) => s.done).length;
  return (
    <Screen>
      <Header
        title="Карточка задачи"
        subtitle={task.subject}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Удалить задачу"
            onPress={() => setConfirm(true)}
            style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: highContrast ? c.surface : c.surface, borderWidth: c.borderWidth, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}
          >
            <Feather name="trash-2" size={19} color={c.danger} />
          </Pressable>
        }
      />
      <Card>
        <Badge {...statusBadge(task)} />
        <Txt size={18} weight="bold" style={{ marginTop: 14 }}>
          {task.title}
        </Txt>
        <Txt size={13} color={c.secondary} style={{ marginTop: 8 }}>
          {task.description}
        </Txt>
        <View style={{ height: 1, backgroundColor: c.border, marginVertical: 16 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Feather name="calendar" size={17} color={c.secondary} />
          <Txt size={13} weight="semibold">
            {task.dueDate}
          </Txt>
        </View>
      </Card>

      {task.subtasks.length ? (
        <>
          <SectionTitle title="Подзадачи" right={`${doneSubs} из ${task.subtasks.length}`} />
          <Card style={{ paddingVertical: 2 }}>
            {task.subtasks.map((s, i) => (
              <CheckRow key={s.id} label={s.title} checked={s.done} onPress={() => toggleSubtask(task.id, s.id)} last={i === task.subtasks.length - 1} />
            ))}
          </Card>
        </>
      ) : null}

      <Button
        title={task.done ? 'Вернуть в активные' : 'Отметить выполненным'}
        variant={task.done ? 'secondary' : 'primary'}
        style={{ marginTop: 28 }}
        onPress={() => {
          toggleTaskDone(task.id);
          if (!task.done) goBack();
        }}
      />
      <Hint>Напоминание: {task.reminder.toLowerCase()}</Hint>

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
