import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, EmptyState, Header, Hint, IconBox, Screen, SectionTitle, Txt } from '../../../components/ui';
import { useTheme } from '../../../theme/theme';

export default function Offline() {
  const { c, highContrast } = useTheme();
  const [checking, setChecking] = useState(false);
  return (
    <Screen>
      <Header title="Главная" subtitle="Вторник, 14 октября" />
      <View style={{ backgroundColor: c.warningSoft, borderRadius: 18, padding: 16, flexDirection: 'row', gap: 14, borderWidth: highContrast ? 2 : 0, borderColor: c.border }}>
        <IconBox name="wifi-off" tone="warning" />
        <View style={{ flex: 1 }}>
          <Txt size={15} weight="semibold">
            Нет подключения к сети
          </Txt>
          <Txt size={12} color={c.secondary} style={{ marginTop: 6 }}>
            Показаны сохранённые данные. Проверьте подключение.
          </Txt>
        </View>
      </View>
      <SectionTitle title="Сегодня" />
      <EmptyState icon="check" tone="success" title="Учебный день завершён" text={'На сегодня занятий больше нет.\nХорошего отдыха!'} />
      <Hint>Обновлено сегодня в 18:00</Hint>
      <Button
        title={checking ? 'Проверяем…' : 'Повторить подключение'}
        style={{ marginTop: 22 }}
        onPress={() => {
          setChecking(true);
          setTimeout(() => {
            setChecking(false);
            router.replace('/home');
          }, 900);
        }}
      />
      <Button title="Открыть сохранённое расписание" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push('/schedule')} />
    </Screen>
  );
}
