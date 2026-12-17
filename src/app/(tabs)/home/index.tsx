import { Feather } from '@expo/vector-icons';
import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { statusBadge } from '../../../components/domain';
import { Badge, Card, Dialog, IconBox, IconName, Screen, SectionTitle, Sheet, Txt } from '../../../components/ui';
import { languages, student, today, todayClasses } from '../../../data/mock';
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
  const { unread, lang, setLang } = useStore();
  const [langOpen, setLangOpen] = useState(false);
  const current = languages.find((l) => l.id === lang)!;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
      <Txt size={24} weight="bold" color={c.primary}>
        orbis
      </Txt>
      <Txt size={10} weight="bold" color={c.secondary} upper style={{ marginLeft: 10, flex: 1 }}>
        {student.university} / Студент
      </Txt>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <RoundButton icon="search" label="Поиск" onPress={() => router.push('/home/search')} />
        <RoundButton text={`${current.short} ▾`} label="Язык" onPress={() => setLangOpen(true)} />
        <RoundButton icon="bell" label="Уведомления" dot={unread > 0} onPress={() => router.push('/home/notifications')} />
      </View>
      <LangSheet visible={langOpen} value={current.title} onClose={() => setLangOpen(false)} onChange={(t) => setLang(languages.find((l) => l.title === t)!.id)} />
    </View>
  );
}

function LangSheet({ visible, value, onChange, onClose }: { visible: boolean; value: string; onChange: (v: string) => void; onClose: () => void }) {
  const { c } = useTheme();
  return (
    <Sheet visible={visible} onClose={onClose} title="Язык приложения">
      {languages.map((l) => (
        <Pressable
          key={l.id}
          accessibilityRole="radio"
          accessibilityState={{ checked: l.title === value }}
          onPress={() => {
            onChange(l.title);
            onClose();
          }}
          style={{ paddingVertical: 15, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: c.border }}
        >
          <Txt size={15} weight={l.title === value ? 'semibold' : 'regular'} style={{ flex: 1 }}>
            {l.title}
          </Txt>
          {l.title === value ? <Feather name="check" size={18} color={c.primary} /> : null}
        </Pressable>
      ))}
    </Sheet>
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

export default function Home() {
  const { c } = useTheme();
  const { tasks, reminderShown, setReminderShown } = useStore();
  const next = todayClasses[0];
  const attention = tasks.find((t) => !t.done && t.status === 'today') ?? tasks.find((t) => !t.done);
  const activeCount = tasks.filter((t) => !t.done && t.status === 'today').length;
  const [reminder, setReminder] = useState(false);

  const focused = useIsFocused();

  // Напоминание о дедлайне показывается один раз за запуск и только на главной.
  useEffect(() => {
    if (reminderShown || !focused) return;
    const dbTask = tasks.find((t) => t.id === 't-db' && !t.done);
    if (!dbTask) return;
    const id = setTimeout(() => {
      setReminder(true);
      setReminderShown();
    }, 1200);
    return () => clearTimeout(id);
  }, [reminderShown, focused, tasks, setReminderShown]);

  return (
    <Screen>
      <HomeTopBar />

      <Txt size={28} weight="bold" style={{ marginTop: 26 }}>
        Доброе утро, {student.name}
      </Txt>
      <Txt size={14} color={c.secondary} style={{ marginTop: 6 }}>
        {today.weekday}, {today.date} • План на сегодня
      </Txt>

      <SectionTitle title="Следующее занятие" right="Расписание" onRight={() => router.push('/schedule')} />
      <Card tone="primary" onPress={() => router.push(`/schedule/class/${next.id}`)} style={{ padding: 18 }} accessibilityLabel={`Следующее занятие ${next.title}`}>
        <Txt size={11} weight="bold" color={c.onPrimaryMuted} upper>
          Начало через 25 мин
        </Txt>
        <Txt size={24} weight="bold" color={c.onPrimary} style={{ marginTop: 10 }}>
          {next.title}
        </Txt>
        <Txt size={14} color={c.onPrimaryMuted} style={{ marginTop: 4 }}>
          Лекция • {next.teacher}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 8 }}>
          <Feather name="clock" size={16} color={c.onPrimary} />
          <Txt size={14} weight="medium" color={c.onPrimary}>
            {next.start} – {next.end}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 }}>
          <Feather name="map-pin" size={16} color={c.onPrimary} />
          <Txt size={13} weight="medium" color={c.onPrimary} style={{ flex: 1 }}>
            Ауд. {next.roomId} • {next.building}
          </Txt>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(`/schedule/class/${next.id}`)}
            style={{ backgroundColor: c.onPrimary, borderRadius: 12, paddingHorizontal: 12, height: 36, justifyContent: 'center' }}
          >
            <Txt size={13} weight="semibold" color={c.primary}>
              Подробнее
            </Txt>
          </Pressable>
        </View>
      </Card>

      {attention ? (
        <>
          <SectionTitle title="Требует внимания" right="Все задачи" onRight={() => router.push('/tasks')} />
          <Card onPress={() => router.push(`/tasks/${attention.id}`)} accessibilityLabel={attention.title}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Badge {...statusBadge(attention)} />
                <Txt size={16} weight="semibold" style={{ marginTop: 12 }}>
                  {attention.title}
                </Txt>
                <Txt size={13} color={c.secondary} style={{ marginTop: 6 }}>
                  {attention.subject} • {attention.dueLabel.replace('Сегодня, ', '')}
                </Txt>
              </View>
              <Feather name="chevron-right" size={18} color={c.secondary} />
            </View>
          </Card>
        </>
      ) : null}

      <SectionTitle title="Быстрые действия" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <QuickAction icon="calendar" label="Расписание" onPress={() => router.push('/schedule')} />
        <QuickAction icon="map" label="Карта кампуса" onPress={() => router.push('/map')} />
        <QuickAction icon="log-in" label="Свободные аудитории" onPress={() => router.push('/map/free')} />
      </View>
      <Txt size={13} color={c.secondary} style={{ marginTop: 22 }}>
        Сегодня: {todayClasses.length} занятия и {activeCount} задачи
      </Txt>

      <Dialog
        visible={reminder}
        onClose={() => setReminder(false)}
        icon={<IconBox name="bell" tone="warning" />}
        title="Скоро срок сдачи"
        text={'Задание по базам данных\nСегодня в 23:59'}
        primary={{
          title: 'Открыть',
          onPress: () => {
            setReminder(false);
            router.push('/tasks/t-db');
          },
        }}
        secondary={{ title: 'Напомнить позже', onPress: () => setReminder(false) }}
      />
    </Screen>
  );
}
