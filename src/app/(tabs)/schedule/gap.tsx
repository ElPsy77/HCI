import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, Header, Hint, IconBox, Screen, SectionTitle, Txt } from '../../../components/ui';
import { todayClasses } from '../../../data/mock';
import { useTheme } from '../../../theme/theme';

export default function Gap() {
  const { c } = useTheme();
  const [a, b] = todayClasses;
  return (
    <Screen>
      <Header title="Окно между парами" subtitle="Вторник, 14 октября" />
      <Card tone="success" style={{ padding: 18 }}>
        <View style={{ alignSelf: 'flex-start', backgroundColor: c.surface, borderRadius: 12 }}>
          <IconBox name="clock" tone="success" />
        </View>
        <Txt size={11} weight="bold" color={c.success} upper style={{ marginTop: 16 }}>
          Свободное время
        </Txt>
        <Txt size={22} weight="bold" style={{ marginTop: 6 }}>
          Свободно 1 ч 10 мин
        </Txt>
        <Txt size={14} weight="medium" color={c.success} style={{ marginTop: 8 }}>
          {a.end} – {b.start}
        </Txt>
      </Card>
      <SectionTitle title="Между занятиями" />
      <Card onPress={() => router.push(`/schedule/class/${a.id}`)} style={{ marginBottom: 12 }}>
        <Txt size={11} weight="bold" color={c.secondary} upper>
          до {a.end}
        </Txt>
        <Txt size={14} weight="semibold" style={{ marginTop: 6 }}>
          {a.title} • ауд. {a.roomId}
        </Txt>
      </Card>
      <Card onPress={() => router.push(`/schedule/class/${b.id}`)}>
        <Txt size={11} weight="bold" color={c.secondary} upper>
          в {b.start}
        </Txt>
        <Txt size={14} weight="semibold" style={{ marginTop: 6 }}>
          {b.title} • лаб. {b.roomId}
        </Txt>
      </Card>
      <Hint>Найдите место для учёбы поблизости, пока ждёте следующую пару.</Hint>
      <Button title="Найти свободную аудиторию" style={{ marginTop: 22 }} onPress={() => router.push('/map/free?tab=time')} />
    </Screen>
  );
}
