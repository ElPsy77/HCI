import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { FreeRoomCard } from '../../../components/FreeRoomCard';
import { Button, Header, Label, Note, Screen, SectionTitle, Segmented, Select, Txt } from '../../../components/ui';
import { freeNow } from '../../../data/mock';
import { useTheme } from '../../../theme/theme';

const slots = ['09:00', '10:00', '11:00', '11:50', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

export default function FreeRooms() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'now' | 'time'>(params.tab === 'time' ? 'time' : 'now');
  const [building, setBuilding] = useState('Главный корпус');
  const [floor, setFloor] = useState('3 этаж');
  const [date, setDate] = useState('Сегодня, 14 октября');
  const [from, setFrom] = useState('11:50');
  const [to, setTo] = useState('13:00');

  return (
    <Screen>
      <Header title={tab === 'now' ? 'Свободны сейчас' : 'Свободные аудитории'} subtitle={tab === 'now' ? 'Главный корпус • 3 этаж' : 'Подберите место для учёбы'} />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'now', label: 'Сейчас' },
          { value: 'time', label: 'На время' },
        ]}
      />
      {tab === 'now' ? (
        <>
          <SectionTitle title="Доступно сейчас" right={`${freeNow.length} аудитории`} />
          {freeNow.map((r) => (
            <FreeRoomCard key={r.id} {...r} />
          ))}
          <Button title="Изменить фильтры" variant="secondary" style={{ marginTop: 18 }} onPress={() => setTab('time')} />
        </>
      ) : (
        <>
          <Label>Корпус</Label>
          <Select value={building} title="Корпус" options={['Главный корпус', 'Корпус на Байзакова']} onChange={setBuilding} />
          <Label>Этаж</Label>
          <Select value={floor} title="Этаж" options={['2 этаж', '3 этаж', '4 этаж']} onChange={setFloor} />
          <Label>Дата</Label>
          <Select value={date} title="Дата" options={['Сегодня, 14 октября', 'Завтра, 15 октября', '16 октября']} onChange={setDate} />
          <Label>Временной слот</Label>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Select value={from} title="Начало" icon="clock" options={slots} onChange={setFrom} style={{ flex: 1 }} />
            <Select value={to} title="Конец" icon="clock" options={slots.filter((s) => s > from)} onChange={setTo} style={{ flex: 1 }} />
          </View>
          <View style={{ marginTop: 18 }}>
            <Note tone="success" title="Ваше окно между парами" text="1 ч 10 мин • сегодня" />
          </View>
          <Button
            title="Найти аудитории"
            style={{ marginTop: 24 }}
            onPress={() =>
              router.push({
                pathname: floor === '4 этаж' ? '/map/no-free' : '/map/free-time',
                params: { from, to, floor, date },
              })
            }
          />
          <Txt size={11} color={c.secondary} style={{ marginTop: 12 }}>
            <Feather name="info" size={11} color={c.secondary} /> На 4 этаже в это время все аудитории заняты.
          </Txt>
        </>
      )}
    </Screen>
  );
}
