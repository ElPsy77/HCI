import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, Header, InfoTable, RowCard, Screen, SectionTitle, Txt, Grid } from '../../../components/ui';
import { useLogout } from '../../../components/useLogout';
import { bookingActive, lessonsOn, taskStatus } from '../../../data/model';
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
  const { profile, tasks, bookings, lessons, contacts, requests, now } = useStore();
  const { ask, dialog } = useLogout();
  const todayLessons = lessonsOn(lessons, now).length;
  const activeTasks = tasks.filter((t) => !t.done && taskStatus(t, now) !== 'upcoming').length;
  const activeBookings = bookings.filter((b) => bookingActive(b, now)).length;
  const openRequests = requests.filter((r) => !r.other && r.status !== 'closed').length;
  const p = profile ?? { name: 'Студент', group: '—', studentId: '', program: '', course: 1 };

  return (
    <Screen wide>
      <Header back={false} title="Профиль" right={<Button small variant="secondary" title="Настройки" onPress={() => router.push('/profile/settings')} />} />
      <Card tone="primary" style={{ padding: 18 }} onPress={() => router.push('/profile/edit')} accessibilityLabel="Изменить профиль">
        <Txt size={11} weight="bold" color={c.onPrimaryMuted} upper>
          Студент • {p.course} курс
        </Txt>
        <Txt size={26} weight="bold" color={c.onPrimary} style={{ marginTop: 8 }}>
          {p.name}
        </Txt>
        <Txt size={13} weight="medium" color={c.onPrimary} style={{ marginTop: 8 }}>
          {[p.group, p.program].filter(Boolean).join(' • ')}
        </Txt>
        <Txt size={11} color={c.onPrimaryMuted} style={{ marginTop: 10 }}>
          Нажмите, чтобы изменить
        </Txt>
      </Card>

      <SectionTitle title="Мои данные" />
      <InfoTable
        rows={[
          { label: 'Студенческий ID', value: p.studentId || 'не указан' },
          { label: 'Курс и группа', value: `${p.course} курс • ${p.group}` },
          { label: 'Программа', value: p.program || 'не указана' },
        ]}
      />

      <SectionTitle title="Сегодня" />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Stat n={todayLessons} label="пары" onPress={() => router.push('/schedule')} />
        <Stat n={activeTasks} label="срочные задачи" onPress={() => router.push('/tasks')} />
        <Stat n={activeBookings} label="брони" onPress={() => router.push('/map/bookings')} />
      </View>

      <SectionTitle title="Связь с университетом" />
      <Grid min={300} max={3}>
      <RowCard title="Контакты" subtitle={contacts.length ? `${contacts.length} в списке` : 'Преподаватели, куратор, деканат'} icon="users" onPress={() => router.push('/profile/contacts')} />
      <RowCard title="Обращения" subtitle={openRequests ? `Открыто: ${openRequests}` : 'Справки и запросы в деканат'} icon="file-text" onPress={() => router.push('/profile/requests')} />
      <RowCard title="О проекте" subtitle="Что умеет MVP и что дальше" icon="info" tone="purple" onPress={() => router.push('/profile/about')} />
      </Grid>

      <Button title="Выйти" variant="secondary" style={{ marginTop: 24 }} onPress={ask} />
      {dialog}
    </Screen>
  );
}
