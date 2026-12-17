import { router } from 'expo-router';
import { Button, Header, NumberBox, RowCard, Screen, SectionTitle } from '../../../components/ui';
import { useLogout } from '../../../components/useLogout';
import { languages, semesters } from '../../../data/mock';
import { useStore } from '../../../state/store';

export default function Settings() {
  const { group, semester, lang } = useStore();
  const { ask, dialog } = useLogout();
  const sem = semesters.find((s) => s.id === semester)?.title.toLowerCase() ?? 'осенний семестр';
  const items = [
    { title: 'Уведомления', subtitle: 'Пары, дедлайны и замены', href: '/profile/notifications' },
    { title: 'Доступность', subtitle: 'Режим для слабовидящих, размер текста', href: '/profile/accessibility' },
    { title: 'Язык приложения', subtitle: languages.map((l) => (l.id === lang ? `${l.title} ✓` : l.title)).join(', '), href: '/profile/language' },
    { title: 'Группа и семестр', subtitle: `${group} • ${sem}`, href: '/profile/group' },
    { title: 'Центр связи', subtitle: 'Преподаватели, куратор, деканат', href: '/profile/contacts' },
    { title: 'Справка и гид', subtitle: 'Как пользоваться приложением', href: '/profile/help' },
    { title: 'О приложении', subtitle: 'Версия и отзыв', href: '/profile/about' },
  ];

  return (
    <Screen>
      <Header title="Настройки" />
      {items.map((it, i) => (
        <RowCard key={it.title} title={it.title} subtitle={it.subtitle} left={<NumberBox n={i + 1} />} onPress={() => router.push(it.href)} />
      ))}
      <Button title="Выйти из аккаунта" variant="secondary" style={{ marginTop: 6 }} onPress={ask} />

      <SectionTitle title="Демо-состояния экранов" />
      <RowCard title="Главная — пустое состояние" subtitle="День без пар и срочных задач" icon="sun" onPress={() => router.push('/home/empty')} />
      <RowCard title="Нет сети, учебный день завершён" subtitle="Офлайн-режим главной" icon="wifi-off" tone="warning" onPress={() => router.push('/home/offline')} />
      <RowCard title="Нет свободных аудиторий" subtitle="Поиск на 4 этаже" icon="search" onPress={() => router.push('/map/no-free')} />
      <RowCard title="Нет активных обращений" subtitle="Пустой список диалогов" icon="message-square" onPress={() => router.push('/profile/no-requests')} />
      {dialog}
    </Screen>
  );
}
