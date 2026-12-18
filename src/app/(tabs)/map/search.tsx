import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Header, Hint, IconBox, Input, RowCard, Screen, SectionTitle, Txt } from '../../../components/ui';
import { rooms } from '../../../data/mock';
import { useTheme } from '../../../theme/theme';
import { LegendList } from '../../../components/Legend';

const recent = ['309', '207', 'cw3'];

export default function RoomSearch() {
  const { c } = useTheme();
  const [q, setQ] = useState('');
  const s = q.trim().toLowerCase();
  const found = s ? rooms.filter((r) => (r.title + ' ' + r.id).toLowerCase().includes(s)) : [];
  const list = s ? found : rooms.filter((r) => recent.includes(r.id));

  return (
    <Screen>
      <Header title={s && !found.length ? 'Поиск и легенда' : 'Поиск аудитории'} subtitle={s && !found.length ? 'Условные обозначения карты' : 'Номер, лаборатория или коворкинг'} />
      <Input icon="search" value={q} onChangeText={setQ} placeholder="Номер или название" onClear={() => setQ('')} autoFocus />
      {s && !found.length ? (
        <>
          <Card style={{ marginTop: 18 }}>
            <IconBox name="search" />
            <Txt size={17} weight="bold" style={{ marginTop: 14 }}>
              Аудитория не найдена
            </Txt>
            <Txt size={13} color={c.secondary} style={{ marginTop: 6 }}>
              Проверьте номер или выберите другой корпус и этаж.
            </Txt>
          </Card>
          <SectionTitle title="Легенда карты" />
          <LegendList />
          <Button title="Изменить запрос" variant="secondary" style={{ marginTop: 24 }} onPress={() => setQ('')} />
        </>
      ) : (
        <>
          <SectionTitle title={s ? 'Результаты' : 'Недавние запросы'} />
          {list.map((r) => (
            <RowCard
              key={r.id}
              title={r.title}
              subtitle={`${r.building} • ${r.floor} этаж`}
              icon={r.kind === 'cowork' ? 'users' : 'map-pin'}
              onPress={() => router.push(r.kind === 'cowork' ? '/map/places' : `/map/room/${r.id}`)}
            />
          ))}
          <View style={{ height: 30 }} />
          <Hint>Найдите нужное место по номеру или названию помещения.</Hint>
        </>
      )}
    </Screen>
  );
}
