import { router } from 'expo-router';
import { useState } from 'react';
import { useStore } from '../state/store';
import { Dialog } from './ui';

/** Подтверждение выхода из аккаунта: возвращает функцию-вопрос и сам диалог. */
export function useLogout() {
  const { logout } = useStore();
  const [open, setOpen] = useState(false);
  const dialog = (
    <Dialog
      visible={open}
      onClose={() => setOpen(false)}
      title="Выйти?"
      text="Профиль будет удалён с телефона, а расписание, дедлайны и контакты сохранятся до следующего входа. Стереть всё можно в настройках."
      primary={{
        title: 'Выйти',
        variant: 'danger',
        onPress: () => {
          setOpen(false);
          logout();
          router.replace('/login');
        },
      }}
      secondary={{ title: 'Остаться', onPress: () => setOpen(false) }}
    />
  );
  return { ask: () => setOpen(true), dialog };
}
