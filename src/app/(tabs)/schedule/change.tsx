import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, Header, IconBox, Screen, Txt } from '../../../components/ui';
import { useTheme } from '../../../theme/theme';

export default function Change() {
  const { c } = useTheme();
  return (
    <Screen>
      <Header title="Изменение пары" subtitle="Получено сегодня, 09:31" />
      <Card tone="soft" style={{ padding: 18 }}>
        <View style={{ alignSelf: 'flex-start', backgroundColor: c.surface, borderRadius: 12 }}>
          <IconBox name="map-pin" />
        </View>
        <Txt size={11} weight="bold" color={c.primary} upper style={{ marginTop: 16 }}>
          Смена аудитории
        </Txt>
        <Txt size={18} weight="bold" style={{ marginTop: 6 }}>
          Английский язык
        </Txt>
      </Card>
      <Card style={{ marginTop: 18 }}>
        <Txt size={11} weight="bold" color={c.secondary} upper>
          Среда, 15 октября
        </Txt>
        <Txt size={14} weight="semibold" style={{ marginTop: 6 }}>
          10:00 – 11:50 • Практика
        </Txt>
        <View style={{ height: 1, backgroundColor: c.border, marginVertical: 16 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Txt size={11} color={c.secondary}>
              Было
            </Txt>
            <Txt size={15} color={c.secondary} style={{ marginTop: 6, textDecorationLine: 'line-through' }}>
              Аудитория 305
            </Txt>
          </View>
          <Feather name="arrow-right" size={20} color={c.secondary} />
          <View style={{ flex: 1, alignItems: 'flex-end' }}>
            <Txt size={11} color={c.primary}>
              Стало
            </Txt>
            <Txt size={15} weight="bold" style={{ marginTop: 6 }}>
              Аудитория 310
            </Txt>
          </View>
        </View>
      </Card>
      <Card style={{ marginTop: 18 }}>
        <Txt size={14} weight="semibold">
          Главный корпус
        </Txt>
        <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
          Время занятия не изменилось
        </Txt>
      </Card>
      <Button title="Посмотреть в расписании" style={{ marginTop: 28 }} onPress={() => router.navigate('/schedule')} />
      <Button title="Построить маршрут" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push('/map/route?to=310')} />
    </Screen>
  );
}
