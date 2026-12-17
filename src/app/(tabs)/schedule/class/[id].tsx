import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Header, InfoTable, Screen, SectionTitle, Txt } from '../../../../components/ui';
import { findClass, kindLabel, todayClasses } from '../../../../data/mock';
import { useTheme } from '../../../../theme/theme';

export default function ClassCard() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = findClass(id) ?? todayClasses[0];
  const isToday = todayClasses.some((x) => x.id === item.id);
  return (
    <Screen>
      <Header title="Карточка пары" subtitle={isToday ? 'Вторник, 14 октября' : 'На этой неделе'} />
      <Card tone="primary" style={{ padding: 18 }}>
        <Txt size={11} weight="bold" color={c.onPrimaryMuted} upper>
          {kindLabel[item.kind]} • {isToday ? 'сегодня' : 'на неделе'}
        </Txt>
        <Txt size={22} weight="bold" color={c.onPrimary} style={{ marginTop: 8 }}>
          {item.title}
        </Txt>
        <Txt size={15} weight="semibold" color={c.onPrimary} style={{ marginTop: 6 }}>
          {item.start} – {item.end}
        </Txt>
        {item.id === 'ds' ? (
          <Txt size={12} color={c.onPrimaryMuted} style={{ marginTop: 18 }}>
            Начало через 25 минут
          </Txt>
        ) : null}
      </Card>
      <SectionTitle title="Сведения" />
      <InfoTable
        rows={[
          { label: 'Преподаватель', value: item.teacher },
          { label: 'Тип занятия', value: kindLabel[item.kind] },
          { label: 'Аудитория', value: item.roomId },
          { label: 'Корпус', value: item.building },
        ]}
      />
      <Button title="Построить маршрут" style={{ marginTop: 28 }} onPress={() => router.push(`/map/route?to=${item.roomId}`)} />
      <Button title="Вернуться к расписанию" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.navigate('/schedule')} />
    </Screen>
  );
}
