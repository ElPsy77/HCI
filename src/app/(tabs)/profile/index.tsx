import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, Header, Hint, InfoTable, Screen, SectionTitle, Txt } from '../../../components/ui';
import { useLogout } from '../../../components/useLogout';
import { groups, student, todayClasses } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

function Stat({ n, label, onPress }: { n: number; label: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Card onPress={onPress} style={{ flex: 1, minHeight: 86 }} accessibilityLabel={`${n} ${label}`}>
      <Txt size={22} weight="bold" color={c.primary}>
        {n}
      </Txt>
      <Txt size={12} color={c.secondary} style={{ marginTop: 6 }}>
        {label}
      </Txt>
    </Card>
  );
}

export default function Profile() {
  const { c } = useTheme();
  const { group, tasks, bookings } = useStore();
  const g = groups.find((x) => x.id === group) ?? groups[0];
  const { ask, dialog } = useLogout();
  const activeTasks = tasks.filter((t) => !t.done && t.status === 'today').length;
  const activeBookings = bookings.filter((b) => b.active).length;

  return (
    <Screen>
      <Header back={false} title="Профиль" right={<Button small variant="secondary" title="Настройки" onPress={() => router.push('/profile/settings')} />} />
      <Card tone="primary" style={{ padding: 18 }}>
        <Txt size={11} weight="bold" color={c.onPrimaryMuted} upper>
          Студент • {g.course} курс
        </Txt>
        <Txt size={26} weight="bold" color={c.onPrimary} style={{ marginTop: 8 }}>
          {student.name}
        </Txt>
        <Txt size={13} weight="medium" color={c.onPrimary} style={{ marginTop: 8 }}>
          {g.id} • {g.program}
        </Txt>
        <Txt size={11} color={c.onPrimaryMuted} style={{ marginTop: 10 }}>
          Студенческий профиль
        </Txt>
      </Card>

      <SectionTitle title="Мои данные" />
      <InfoTable
        rows={[
          { label: 'Студенческий ID', value: student.id },
          { label: 'Курс и группа', value: `${g.course} курс • ${g.id}` },
          { label: 'Программа', value: g.program },
        ]}
      />

      <SectionTitle title="Сегодня" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Stat n={todayClasses.length} label="пары" onPress={() => router.push('/schedule')} />
        <Stat n={activeTasks} label="задачи" onPress={() => router.push('/tasks')} />
        <Stat n={activeBookings} label="бронь" onPress={() => router.push('/map/bookings')} />
      </View>
      <Hint>Данные студента приведены для примера</Hint>

      <Button title="Выйти из аккаунта" variant="secondary" style={{ marginTop: 24 }} onPress={ask} />
      {dialog}
    </Screen>
  );
}
