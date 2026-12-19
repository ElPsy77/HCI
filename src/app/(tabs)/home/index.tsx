import { Feather } from '@expo/vector-icons';
import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { statusBadge } from '../../../components/domain';
import { Badge, Card, Dialog, IconBox, IconName, Screen, SectionTitle, Txt, Grid } from '../../../components/ui';
import { BUILDING, kindLabel, lessonsOn, nextLesson, sortTasks, Task, taskDueLabel, taskStatus, announcementFor } from '../../../data/model';
import { fullDate, greeting, inTime, plural, relDay, sameDay } from '../../../lib/time';
import { useLayout } from '../../../components/layout';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

function RoundButton({ icon, onPress, label, dot, text }: { icon?: IconName; onPress: () => void; label: string; dot?: boolean; text?: string }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        height: 44,
        minWidth: 44,
        paddingHorizontal: text ? 10 : 0,
        borderRadius: 14,
        backgroundColor: c.surface,
        borderWidth: c.borderWidth,
        borderColor: c.border,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 2,
      }}
    >
      {icon ? <Feather name={icon} size={20} color={c.text} /> : null}
      {text ? (
        <Txt size={13} weight="semibold">
          {text}
        </Txt>
      ) : null}
      {dot ? <View style={{ position: 'absolute', top: 9, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: c.danger, borderWidth: 1.5, borderColor: c.surface }} /> : null}
    </Pressable>
  );
}

function HomeTopBar() {
  const { c } = useTheme();
  const { unread, profile } = useStore();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
      <Txt size={24} weight="bold" color={c.primary}>
        orbis
      </Txt>
      <Txt size={10} weight="bold" color={c.secondary} upper style={{ marginLeft: 10, flex: 1 }} numberOfLines={1}>
        МУИТ / {profile?.group ?? 'Студент'}
      </Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <RoundButton icon="search" label="Поиск" onPress={() => router.push('/home/search')} />
        <RoundButton icon="bell" label="Уведомления" dot={unread > 0} onPress={() => router.push('/home/notifications')} />
      </View>
    </View>
  );
}

function QuickAction({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Card onPress={onPress} style={{ flex: 1, minHeight: 100, padding: 12, paddingHorizontal: 10 }} accessibilityLabel={label}>
      <IconBox name={icon} size={34} />
      <Txt size={11.5} weight="semibold" style={{ marginTop: 14 }}>
        {label}
      </Txt>
    </Card>
  );
}

// Какие напоминания уже показаны за этот запуск приложения.
const shownReminders = new Set<string>();

export default function Home() {
  const { c } = useTheme();
  const { tasks, lessons, profile, now, announcements } = useStore();
  const next = nextLesson(lessons, now);
  const active = sortTasks(tasks.filter((t) => !t.done));
  const attention = active.find((t) => taskStatus(t, now) !== 'upcoming') ?? active[0];
  const todayTasks = active.filter((t) => taskStatus(t, now) === 'today').length;
  const todayLessons = lessonsOn(lessons, now).length;
  const [reminder, setReminder] = useState<Task | null>(null);
  const focused = useIsFocused();

  // Если до срока задачи меньше 3 часов — один раз за запуск показываем напоминание.
  useEffect(() => {
    if (!focused) return;
    const soon = active.find((t) => {
      const left = new Date(t.due).getTime() - now.getTime();
      return left > 0 && left < 3 * 3600000 && !shownReminders.has(t.id);
    });
    if (!soon) return;
    const id = setTimeout(() => {
      shownReminders.add(soon.id);
      setReminder(soon);
    }, 1000);
    return () => clearTimeout(id);
  }, [focused, active, now]);

  const { compact, tablet } = useLayout();
  const news = announcements.filter((a) => announcementFor(a, profile?.group));
  const startsIn = next ? Math.round((next.date.getTime() - now.getTime()) / 60000) : 0;
  const nextLabel = !next
    ? ''
    : next.ongoing
      ? `Идёт сейчас • до ${next.lesson.end}`
      : sameDay(next.date, now)
        ? `Начало ${inTime(startsIn)}`
        : `${relDay(next.date, now)}, ${next.lesson.start}`;

  return (
    <Screen wide>
      <HomeTopBar />

      <Txt size={compact ? 24 : tablet ? 32 : 28} weight="bold" style={{ marginTop: 26 }}>
        {greeting(now)}, {profile?.name ?? 'студент'}
      </Txt>
      <Txt size={14} color={c.secondary} style={{ marginTop: 6 }}>
        {fullDate(now)} • План на сегодня
      </Txt>

      <Card onPress={() => router.push('/home/assistant')} style={{ marginBottom: 14 }} accessibilityLabel="Спросить ассистента Orbis">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconBox name="message-circle" tone="purple" />
          <View style={{ flex: 1 }}>
            <Txt size={15} weight="semibold">
              Спросить ассистента
            </Txt>
            <Txt size={12} color={c.secondary} style={{ marginTop: 2 }} numberOfLines={1}>
              Где аудитория, какая следующая пара, как заказать справку
            </Txt>
          </View>
          <Feather name="chevron-right" size={18} color={c.secondary} />
        </View>
      </Card>

      {news.length ? (
        <>
          <SectionTitle title="Объявления деканата" right="Все" onRight={() => router.push('/home/news')} />
          <Grid min={340} max={2}>
            {news.slice(0, 2).map((a) => (
              <Card key={a.id} tone={a.important ? 'warning' : undefined} onPress={() => router.push(`/home/news/${a.id}`)} style={{ marginBottom: 10 }} accessibilityLabel={a.title}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <IconBox name={a.important ? 'alert-circle' : 'bell'} tone={a.important ? 'warning' : 'primary'} />
                  <View style={{ flex: 1 }}>
                    <Txt size={15} weight="semibold" numberOfLines={1}>
                      {a.title}
                    </Txt>
                    <Txt size={12} color={c.secondary} style={{ marginTop: 2 }} numberOfLines={1}>
                      {a.text}
                    </Txt>
                  </View>
                  <Feather name="chevron-right" size={18} color={c.secondary} />
                </View>
              </Card>
            ))}
          </Grid>
        </>
      ) : null}

      <Grid min={340} max={2} gap={16}>
      <View>
      <SectionTitle title={next?.ongoing ? 'Сейчас' : 'Следующее занятие'} right="Расписание" onRight={() => router.push('/schedule')} />
      {next ? (
        <Card tone="primary" onPress={() => router.push(`/schedule/class/${next.lesson.id}`)} style={{ padding: 18 }} accessibilityLabel={`Следующее занятие ${next.lesson.title}`}>
          <Txt size={11} weight="bold" color={c.onPrimaryMuted} upper>
            {nextLabel}
          </Txt>
          <Txt size={24} weight="bold" color={c.onPrimary} style={{ marginTop: 10 }}>
            {next.lesson.title}
          </Txt>
          <Txt size={14} color={c.onPrimaryMuted} style={{ marginTop: 4 }}>
            {kindLabel[next.lesson.kind]}
            {next.lesson.teacher ? ` • ${next.lesson.teacher}` : ''}
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 8 }}>
            <Feather name="clock" size={16} color={c.onPrimary} />
            <Txt size={14} weight="medium" color={c.onPrimary}>
              {next.lesson.start} – {next.lesson.end}
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 }}>
            <Feather name="map-pin" size={16} color={c.onPrimary} />
            <Txt size={13} weight="medium" color={c.onPrimary} style={{ flex: 1 }}>
              Ауд. {next.lesson.roomId} • {BUILDING}
            </Txt>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/map/route?to=${next.lesson.roomId}`)}
              style={{ backgroundColor: c.onPrimary, borderRadius: 12, paddingHorizontal: 12, height: 36, justifyContent: 'center' }}
            >
              <Txt size={13} weight="semibold" color={c.primary}>
                Маршрут
              </Txt>
            </Pressable>
          </View>
        </Card>
      ) : (
        <Card onPress={() => router.push('/schedule/edit')} accessibilityLabel="Добавить расписание">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <IconBox name="calendar" />
            <View style={{ flex: 1 }}>
              <Txt size={15} weight="semibold">
                {lessons.length ? 'На этой неделе занятий больше нет' : 'Добавьте своё расписание'}
              </Txt>
              <Txt size={12} color={c.secondary} style={{ marginTop: 2 }}>
                {lessons.length ? 'Хорошего отдыха!' : 'Пары появятся здесь, а перед началом придёт напоминание'}
              </Txt>
            </View>
            <Feather name="plus" size={20} color={c.primary} />
          </View>
        </Card>
      )}

      </View>
      <View>
      <SectionTitle title="Требует внимания" right="Все задачи" onRight={() => router.push('/tasks')} />
      {attention ? (
        <Card onPress={() => router.push(`/tasks/${attention.id}`)} accessibilityLabel={attention.title}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Badge {...statusBadge(attention, now)} />
              <Txt size={16} weight="semibold" style={{ marginTop: 12 }}>
                {attention.title}
              </Txt>
              <Txt size={13} color={c.secondary} style={{ marginTop: 6 }}>
                {attention.subject} • {taskDueLabel(attention, now)}
              </Txt>
            </View>
            <Feather name="chevron-right" size={18} color={c.secondary} />
          </View>
        </Card>
      ) : (
        <Card onPress={() => router.push('/tasks/new')} accessibilityLabel="Добавить дедлайн">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <IconBox name="check-circle" tone="success" />
            <Txt size={15} weight="semibold" style={{ flex: 1 }}>
              Срочных дедлайнов нет
            </Txt>
            <Feather name="plus" size={20} color={c.primary} />
          </View>
        </Card>
      )}

      </View>
      </Grid>

      <SectionTitle title="Быстрые действия" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <QuickAction icon="plus-circle" label="Новый дедлайн" onPress={() => router.push('/tasks/new')} />
        <QuickAction icon="map" label="Карта корпуса" onPress={() => router.push('/map')} />
        <QuickAction icon="log-in" label="Свободные аудитории" onPress={() => router.push('/map/free')} />
      </View>
      <Txt size={13} color={c.secondary} style={{ marginTop: 22 }}>
        Сегодня: {todayLessons} {plural(todayLessons, ['занятие', 'занятия', 'занятий'])} и {todayTasks}{' '}
        {plural(todayTasks, ['дедлайн', 'дедлайна', 'дедлайнов'])}
      </Txt>

      <Dialog
        visible={!!reminder}
        onClose={() => setReminder(null)}
        icon={<IconBox name="bell" tone="warning" />}
        title="Скоро срок сдачи"
        text={reminder ? `${reminder.title}\n${taskDueLabel(reminder, now)}` : ''}
        primary={{
          title: 'Открыть',
          onPress: () => {
            const id = reminder?.id;
            setReminder(null);
            if (id) router.push(`/tasks/${id}`);
          },
        }}
        secondary={{ title: 'Позже', onPress: () => setReminder(null) }}
      />
    </Screen>
  );
}
