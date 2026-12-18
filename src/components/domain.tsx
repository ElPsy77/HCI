import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { ClassKind, kindLabel, Lesson, Task, taskDueLabel, taskStatus } from '../data/model';
import { dayMonth } from '../lib/time';
import { useStore } from '../state/store';
import { useTheme } from '../theme/theme';
import { Badge, Button, Card, Chevron, Txt } from './ui';

export function useKindColor(kind: ClassKind) {
  const { c } = useTheme();
  return kind === 'lecture' ? c.primary : kind === 'lab' ? c.purple : c.success;
}

/** Карточка занятия на временной шкале расписания. */
export function TimelineClass({ item, first }: { item: Lesson; first?: boolean }) {
  const { c } = useTheme();
  const color = useKindColor(item.kind);
  return (
    <Card onPress={() => router.push(`/schedule/class/${item.id}`)} style={{ padding: 0, overflow: 'hidden' }} accessibilityLabel={`${item.title}, ${item.start}`}>
      <View style={{ flexDirection: 'row' }}>
        <View style={{ width: 3, backgroundColor: color, marginVertical: 12, borderRadius: 2 }} />
        <View style={{ flex: 1, padding: 14 }}>
          <Txt size={11} weight="bold" color={color} upper>
            {kindLabel[item.kind]}
          </Txt>
          <Txt size={17} weight="semibold" style={{ marginTop: 6 }}>
            {item.title}
          </Txt>
          {first ? (
            <>
              <Txt size={13} color={c.secondary} style={{ marginTop: 4 }}>
                {item.teacher}
              </Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
                <Feather name="map-pin" size={15} color={c.text} />
                <Txt size={13} weight="medium" style={{ marginLeft: 6, flex: 1 }}>
                  Аудитория {item.roomId}
                </Txt>
                <Button small variant="soft" title="Маршрут" icon="arrow-right" onPress={() => router.push(`/map/route?to=${item.roomId}`)} />
              </View>
            </>
          ) : (
            <Txt size={13} color={c.secondary} style={{ marginTop: 6 }}>
              {item.start} – {item.end} • ауд. {item.roomId}
            </Txt>
          )}
        </View>
      </View>
    </Card>
  );
}

export function statusBadge(t: Task, now = new Date()): { label: string; tone: 'danger' | 'warning' | 'primary' | 'success' } {
  const st = taskStatus(t, now);
  if (st === 'done') return { label: 'Сдано', tone: 'success' };
  if (st === 'overdue') return { label: 'Просрочено', tone: 'danger' };
  if (st === 'today') return { label: 'Сдать сегодня', tone: 'warning' };
  return { label: 'Предстоит', tone: 'primary' };
}

function RoundCheck({ done, onPress }: { done: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel="Отметить выполненной"
      onPress={onPress}
      hitSlop={12}
      style={{
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: done ? 0 : 1.5,
        borderColor: c.track,
        backgroundColor: done ? c.successSoft : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 2,
      }}
    >
      {done ? <Feather name="check" size={14} color={c.success} /> : null}
    </Pressable>
  );
}

export function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  const { c } = useTheme();
  const { now } = useStore();
  const b = statusBadge(task, now);
  const doneSubs = task.subtasks.filter((s) => s.done).length;
  return (
    <Card onPress={() => router.push(`/tasks/${task.id}`)} style={{ marginBottom: 12 }} accessibilityLabel={task.title}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {task.done ? (
          <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: c.successSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="check" size={16} color={c.success} />
          </View>
        ) : (
          <RoundCheck done={task.done} onPress={onToggle} />
        )}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <Txt size={15} weight="semibold" style={{ flexShrink: 1 }}>
              {task.title}
            </Txt>
            {task.subtasks.length > 0 && !task.done ? (
              <Txt size={11} color={c.secondary} style={{ marginTop: 3 }}>
                {doneSubs} / {task.subtasks.length}
              </Txt>
            ) : null}
          </View>
          <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
            {task.subject}
          </Txt>
          {task.done ? (
            <Txt size={11} weight="bold" color={c.success} upper style={{ marginTop: 10 }}>
              Сдано{task.doneAt ? ` • ${dayMonth(new Date(task.doneAt))}` : ''}
            </Txt>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 }}>
              <Badge label={b.label} tone={b.tone} />
              <Txt size={12} color={c.secondary}>
                {taskDueLabel(task, now)}
              </Txt>
            </View>
          )}
        </View>
        <View style={{ justifyContent: 'center' }}>
          <Chevron />
        </View>
      </View>
    </Card>
  );
}
