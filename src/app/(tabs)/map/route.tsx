import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Header, Hint, IconBox, Label, Screen, Select, Txt } from '../../../components/ui';
import { roomInfo, rooms } from '../../../data/mock';
import { useTheme } from '../../../theme/theme';

const starts = ['Главный вход', 'Боковой вход', 'Библиотека', 'Столовая', 'Аудитория 309 (текущий кабинет)'];

export default function RouteScreen() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ to?: string }>();
  const [from, setFrom] = useState('Главный вход');
  const [to, setTo] = useState(roomInfo(params.to ?? '309').title);
  const toRoom = rooms.find((r) => r.title === to) ?? (to.startsWith('Аудитория ') ? roomInfo(to.slice('Аудитория '.length)) : undefined);
  const toShort = to.replace('Аудитория', 'ауд.').replace('Лаборатория', 'лаб.');
  const minutes = toRoom ? 1 + toRoom.floor : 4;

  return (
    <Screen>
      <Header title="Маршрут" subtitle="Укажите начало и пункт назначения" />
      <Label>Откуда</Label>
      <Select value={from} title="Откуда" options={starts} onChange={setFrom} leading={<View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c.success }} />} />
      <Label>Куда</Label>
      <Select value={to} title="Куда" options={rooms.filter((r) => r.kind !== 'cowork').map((r) => r.title)} onChange={setTo} leading={<Feather name="map-pin" size={18} color={c.primary} />} />
      <Card tone="soft" onPress={() => setFrom('Аудитория 309 (текущий кабинет)')} style={{ marginTop: 16, paddingVertical: 14 }}>
        <Txt size={13} weight="semibold" color={c.primary}>
          Или выбрать текущий кабинет
        </Txt>
      </Card>

      <Label>Маршрут</Label>
      <Card>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <IconBox name="trending-up" />
          <View style={{ flex: 1 }}>
            <Txt size={15} weight="semibold">
              {from.split(' (')[0]} → {toShort}
            </Txt>
            <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
              Примерно {minutes} минуты • {toRoom?.floor ?? 3} этаж
            </Txt>
          </View>
        </View>
        <View style={{ height: 1, backgroundColor: c.border, marginVertical: 14 }} />
        <Txt size={13}>{(toRoom?.floor ?? 3) > 1 ? 'Через лифт и коридор' : 'По коридору первого этажа'}</Txt>
      </Card>
      <Hint>Схема маршрута условная</Hint>
      <Button title="Начать маршрут" style={{ marginTop: 22 }} onPress={() => router.push({ pathname: '/map/navigation', params: { to: toRoom?.id ?? '309' } })} />
    </Screen>
  );
}
