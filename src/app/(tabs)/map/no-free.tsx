import { router, useLocalSearchParams } from 'expo-router';
import { useGoBack } from '../../../components/useGoBack';
import { Button, Card, Header, IconBox, RowCard, Screen, SectionTitle, Txt } from '../../../components/ui';
import { useTheme } from '../../../theme/theme';

export default function NoFree() {
  const goBack = useGoBack();
  const { c } = useTheme();
  const p = useLocalSearchParams<{ from?: string; to?: string; floor?: string }>();
  return (
    <Screen>
      <Header title="Свободные аудитории" subtitle={`Главный корпус • ${p.floor ?? '4 этаж'}`} />
      <Card tone="soft">
        <Txt size={11} weight="bold" color={c.primary} upper>
          Сегодня, 14 октября
        </Txt>
        <Txt size={15} weight="bold" style={{ marginTop: 6 }}>
          {p.from ?? '13:00'} – {p.to ?? '14:00'}
        </Txt>
      </Card>
      <Card style={{ marginTop: 18 }}>
        <IconBox name="search" />
        <Txt size={17} weight="bold" style={{ marginTop: 14 }}>
          Нет свободных аудиторий
        </Txt>
        <Txt size={13} color={c.secondary} style={{ marginTop: 8 }}>
          На выбранное время места не найдены. Попробуйте другой слот или этаж.
        </Txt>
      </Card>
      <SectionTitle title="Можно попробовать" />
      <RowCard title="Ближайшее время" subtitle="Сегодня, 14:15 – 15:15 • 4 этаж" onPress={() => router.push('/map/free-time?from=14:15&to=15:15&floor=4 этаж')} />
      <RowCard title="Коворкинг на 3 этаже" subtitle="Розетки • беспроводной интернет" onPress={() => router.push('/map/places')} />
      <Button title="Изменить фильтры" variant="secondary" style={{ marginTop: 14 }} onPress={goBack} />
    </Screen>
  );
}
