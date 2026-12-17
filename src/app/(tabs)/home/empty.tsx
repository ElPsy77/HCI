import { router } from 'expo-router';
import { Button, EmptyState, Header, Hint, Screen, SectionTitle } from '../../../components/ui';

export default function HomeEmpty() {
  return (
    <Screen>
      <Header title="Доброе утро, Арман" subtitle="Суббота, 18 октября" />
      <EmptyState icon="calendar" title="Сегодня пар и срочных задач нет" text="Можно выдохнуть и заняться тем, что важно вам." />
      <SectionTitle title="Быстрые действия" />
      <Button title="Открыть расписание" onPress={() => router.push('/schedule')} />
      <Button title="Найти свободную аудиторию" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push('/map/free')} />
      <Hint style={{ marginTop: 32 }}>Хорошего дня!</Hint>
    </Screen>
  );
}
