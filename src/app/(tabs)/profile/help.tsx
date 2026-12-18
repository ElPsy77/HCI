import { router } from 'expo-router';
import { Button, Gap, Header, Note, NumberBox, RowCard, Screen, SectionTitle } from '../../../components/ui';

const guide = [
  { title: 'Расписание', subtitle: 'Внесите пары один раз — они повторяются каждую неделю', href: '/schedule' },
  { title: 'Дедлайны', subtitle: 'Задачи, сроки и напоминания', href: '/tasks' },
  { title: 'Карта кампуса', subtitle: 'Найдите аудиторию и маршрут', href: '/map' },
  { title: 'Свободные аудитории', subtitle: 'Подберите место для учёбы', href: '/map/free' },
];

export default function Help() {
  return (
    <Screen>
      <Header title="Справка и гид" subtitle="Быстро познакомьтесь с Orbis" />
      <SectionTitle title="Как пользоваться" style={{ marginTop: 6 }} />
      {guide.map((g, i) => (
        <RowCard key={g.title} title={g.title} subtitle={g.subtitle} left={<NumberBox n={i + 1} />} onPress={() => router.push(g.href)} />
      ))}
      <Gap h={12} />
      <Note title="Все данные — на вашем телефоне" text="Профиль, пары, дедлайны и брони не уходят на сервер. Очистить их можно в настройках." />
      <Button title="О проекте" variant="secondary" style={{ marginTop: 18 }} onPress={() => router.push('/profile/about')} />
    </Screen>
  );
}
