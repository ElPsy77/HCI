import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Header, Hint, Screen, SectionTitle, Txt } from '../../../components/ui';
import { findRoom, routeSteps } from '../../../data/mock';
import { useTheme } from '../../../theme/theme';

export default function Navigation() {
  const { c } = useTheme();
  const { to } = useLocalSearchParams<{ to?: string }>();
  const room = findRoom(to ?? '304') ?? findRoom('304')!;
  const steps = routeSteps.map((s, i) =>
    i === routeSteps.length - 1 ? { ...s, title: room.title, heading: room.title } : i === 1 ? { ...s, title: `Поднимитесь на ${room.floor} этаж`, heading: `Поднимитесь на ${room.floor} этаж` } : s,
  );
  const [step, setStep] = useState(0);
  const cur = steps[step];
  const last = step === steps.length - 1;

  return (
    <Screen>
      <Header title="Навигация" subtitle={`Главный вход → ${room.title.toLowerCase()}`} />
      <Card tone="primary" style={{ padding: 18 }}>
        <Txt size={11} weight="bold" color={c.onPrimaryMuted} upper>
          Шаг {step + 1} из {steps.length}
        </Txt>
        <Txt size={21} weight="bold" color={c.onPrimary} style={{ marginTop: 8 }}>
          {last ? 'Вы на месте' : cur.heading}
        </Txt>
        <Txt size={13} color={c.onPrimary} style={{ marginTop: 6 }}>
          {cur.hint}
        </Txt>
        <Txt size={11} color={c.onPrimaryMuted} style={{ marginTop: 10 }}>
          {cur.time}
        </Txt>
      </Card>
      <SectionTitle title="Далее по маршруту" />
      <Card style={{ paddingVertical: 4 }}>
        {steps.map((s, i) => {
          const active = i === step;
          const passed = i < step;
          return (
            <View key={i} style={{ flexDirection: 'row', gap: 14, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: c.border, opacity: passed ? 0.5 : 1 }}>
              <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: active ? c.primary : c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Txt size={12} weight="semibold" color={active ? c.onPrimary : c.onPrimarySoft}>
                  {i + 1}
                </Txt>
              </View>
              <View style={{ flex: 1 }}>
                <Txt size={14} weight="semibold">
                  {s.title}
                </Txt>
                <Txt size={11} color={c.secondary} style={{ marginTop: 3 }}>
                  {s.meta}
                </Txt>
              </View>
            </View>
          );
        })}
      </Card>
      <Hint>Схема маршрута условная</Hint>
      <Button title={last ? 'Завершить маршрут' : 'Следующий шаг'} style={{ marginTop: 22 }} onPress={() => (last ? router.navigate('/map') : setStep(step + 1))} />
      {step > 0 && !last ? <Button title="Предыдущий шаг" variant="secondary" style={{ marginTop: 12 }} onPress={() => setStep(step - 1)} /> : null}
    </Screen>
  );
}
