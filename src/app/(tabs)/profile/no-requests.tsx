import { router } from 'expo-router';
import { Button, EmptyState, Header, Hint, Screen } from '../../../components/ui';

export default function NoRequests() {
  return (
    <Screen>
      <Header title="Мои обращения" subtitle="Все диалоги и запросы в одном месте" />
      <EmptyState icon="message-square" title="Нет активных обращений" text="Выберите преподавателя, куратора или деканат, чтобы задать вопрос." />
      <Button title="Начать диалог" style={{ marginTop: 28 }} onPress={() => router.push('/profile/new-dialog')} />
      <Button title="Выбрать преподавателя" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push('/profile/contacts')} />
      <Hint>Собеседник ответит в рабочее время.</Hint>
    </Screen>
  );
}
