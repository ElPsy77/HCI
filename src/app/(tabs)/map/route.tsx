import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Header, Hint, IconBox, Input, Label, Screen, Txt } from '../../../components/ui';
import { allRoomIds, roomInfo, routeMinutes, routeSteps } from '../../../data/model';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function RouteScreen() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ to?: string }>();
  const { lessons } = useStore();
  const [to, setTo] = useState(params.to ?? '');
  const known = allRoomIds.includes(to.trim());
  const suggestions = to.trim() ? allRoomIds.filter((id) => id.startsWith(to.trim()) && id !== to.trim()).slice(0, 8) : Array.from(new Set(lessons.map((l) => l.roomId))).filter((id) => allRoomIds.includes(id)).slice(0, 8);
  const steps = known ? routeSteps(to.trim()) : [];

  return (
    <Screen>
      <Header title="Маршрут" subtitle="От главного входа до аудитории" />
      <Label>Откуда</Label>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c.success }} />
        <Txt size={14} weight="medium">
          Главный вход, ул. Манаса, 34/1
        </Txt>
      </Card>
      <Label>Куда</Label>
      <Input icon="map-pin" value={to} onChangeText={setTo} placeholder="Номер аудитории, например 309" keyboardType="number-pad" onClear={() => setTo('')} />
      {suggestions.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {suggestions.map((id) => (
            <Card key={id} onPress={() => setTo(id)} style={{ paddingVertical: 8, paddingHorizontal: 12 }}>
              <Txt size={13} weight="semibold">
                {id}
              </Txt>
            </Card>
          ))}
        </View>
      ) : null}
      {to.trim() && !known && !suggestions.length ? (
        <Txt size={13} color={c.warning} style={{ marginTop: 10 }}>
          Аудитории {to.trim()} нет на планах главного корпуса.
        </Txt>
      ) : null}

      {known ? (
        <>
          <Label>Маршрут</Label>
          <Card>
            <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <IconBox name="trending-up" />
              <View style={{ flex: 1 }}>
                <Txt size={15} weight="semibold">
                  Вход → {roomInfo(to.trim()).title.toLowerCase()}
                </Txt>
                <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                  Примерно {routeMinutes(to.trim())} мин • {roomInfo(to.trim()).floor} этаж • {steps.length} шага
                </Txt>
              </View>
            </View>
            <View style={{ height: 1, backgroundColor: c.border, marginVertical: 14 }} />
            {steps.slice(1, -1).map((s) => (
              <View key={s.title} style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
                <Feather name="chevron-right" size={16} color={c.secondary} />
                <Txt size={13} style={{ flex: 1 }}>
                  {s.title}
                </Txt>
              </View>
            ))}
          </Card>
          <Hint>Маршрут строится по плану этажа; время — примерное.</Hint>
          <Button title="Начать маршрут" style={{ marginTop: 22 }} onPress={() => router.push({ pathname: '/map/navigation', params: { to: to.trim() } })} />
        </>
      ) : null}
    </Screen>
  );
}
