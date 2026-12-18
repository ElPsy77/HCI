import { router } from 'expo-router';
import { useState } from 'react';
import { Button, Dialog, Header, Hint, NumberBox, RowCard, Screen, SectionTitle, Grid } from '../../../components/ui';
import { useLogout } from '../../../components/useLogout';
import { useStore } from '../../../state/store';

export default function Settings() {
  const { settings, loadDemo, resetAll, lessons, tasks } = useStore();
  const { ask, dialog } = useLogout();
  const [confirm, setConfirm] = useState<'demo' | 'reset'>();
  const notif = [settings.remindClass ? `пары за ${settings.remindMinutes} мин` : '', settings.remindDeadlines ? 'дедлайны' : ''].filter(Boolean).join(', ') || 'выключены';
  const items = [
    { title: 'Мой профиль', subtitle: 'Имя, группа, курс', href: '/profile/edit' },
    { title: 'Уведомления', subtitle: `Напоминания: ${notif}`, href: '/profile/notifications' },
    { title: 'Доступность', subtitle: 'Режим для слабовидящих, размер текста', href: '/profile/accessibility' },
    { title: 'Язык приложения', subtitle: 'Русский', href: '/profile/language' },
    { title: 'Контакты', subtitle: 'Преподаватели, куратор, деканат', href: '/profile/contacts' },
    { title: 'Справка и гид', subtitle: 'Как пользоваться приложением', href: '/profile/help' },
    { title: 'О проекте', subtitle: 'Возможности MVP и план развития', href: '/profile/about' },
  ];

  return (
    <Screen>
      <Header title="Настройки" />
      <Grid min={320} max={2}>
      {items.map((it, i) => (
        <RowCard key={it.title} title={it.title} subtitle={it.subtitle} left={<NumberBox n={i + 1} />} onPress={() => router.push(it.href)} />
      ))}
      </Grid>

      <SectionTitle title="Для презентации" />
      <RowCard title="Панель деканата (демо)" subtitle="Объявления, расписание групп, аудитории, заявки" icon="monitor" tone="primary" onPress={() => router.push('/admin')} />

      <SectionTitle title="Данные" />
      <RowCard title="Заполнить примером" subtitle="Расписание, дедлайны, бронь и контакты для демонстрации" icon="zap" tone="purple" onPress={() => setConfirm('demo')} />
      <RowCard title="Стереть все данные" subtitle="Профиль, расписание, задачи, брони, контакты" icon="trash-2" tone="danger" onPress={() => setConfirm('reset')} />
      <Hint>Все данные хранятся только на этом устройстве.</Hint>
      <Button title="Выйти" variant="secondary" style={{ marginTop: 18 }} onPress={ask} />
      {dialog}

      <Dialog
        visible={confirm === 'demo'}
        onClose={() => setConfirm(undefined)}
        title="Заполнить примером?"
        text={lessons.length || tasks.length ? 'Ваши текущие пары, задачи, брони и контакты будут заменены примером. Профиль останется.' : 'Добавим пример расписания, дедлайнов, брони и контактов — удобно для показа.'}
        primary={{
          title: 'Заполнить',
          onPress: () => {
            setConfirm(undefined);
            loadDemo();
            router.navigate('/home');
          },
        }}
        secondary={{ title: 'Отмена', onPress: () => setConfirm(undefined) }}
      />
      <Dialog
        visible={confirm === 'reset'}
        onClose={() => setConfirm(undefined)}
        title="Стереть все данные?"
        text="Будут удалены профиль, расписание, задачи, брони, контакты и обращения. Отменить нельзя."
        primary={{
          title: 'Стереть',
          variant: 'danger',
          onPress: () => {
            setConfirm(undefined);
            resetAll();
            router.replace('/login');
          },
        }}
        secondary={{ title: 'Отмена', onPress: () => setConfirm(undefined) }}
      />
    </Screen>
  );
}
