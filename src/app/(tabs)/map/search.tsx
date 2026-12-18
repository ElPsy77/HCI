import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { LegendList } from '../../../components/Legend';
import { Button, Card, Header, Hint, IconBox, Input, RowCard, Screen, SectionTitle, Txt } from '../../../components/ui';
import { allRoomIds, BUILDING, roomInfo, studyPlaces } from '../../../data/model';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function RoomSearch() {
  const { c } = useTheme();
  const { lessons, favorites } = useStore();
  const [q, setQ] = useState('');
  const s = q.trim().toLowerCase();
  const ids = [...allRoomIds, 'cw3'];
  const found = s ? ids.filter((id) => (roomInfo(id).title + ' ' + id).toLowerCase().includes(s)).slice(0, 30) : [];
  const mine = Array.from(new Set([...favorites, ...lessons.map((l) => l.roomId)])).filter((id) => ids.includes(id));
  const list = s ? found : mine;

  return (
    <Screen>
      <Header title="Поиск аудитории" subtitle="Номер, лаборатория или коворкинг" />
      <Input icon="search" value={q} onChangeText={setQ} placeholder="Номер или название" onClear={() => setQ('')} autoFocus />
      {s && !found.length ? (
        <>
          <Card style={{ marginTop: 18 }}>
            <IconBox name="search" />
            <Txt size={17} weight="bold" style={{ marginTop: 14 }}>
              Аудитория не найдена
            </Txt>
            <Txt size={13} color={c.secondary} style={{ marginTop: 6 }}>
              Такого номера нет на планах главного корпуса. Проверьте номер.
            </Txt>
          </Card>
          <SectionTitle title="Легенда карты" />
          <LegendList />
          <Button title="Изменить запрос" variant="secondary" style={{ marginTop: 24 }} onPress={() => setQ('')} />
        </>
      ) : (
        <>
          <SectionTitle title={s ? 'Результаты' : mine.length ? 'Ваши аудитории' : 'Места для учёбы'} />
          {list.map((id) => {
            const r = roomInfo(id);
            return (
              <RowCard
                key={id}
                title={r.title}
                subtitle={`${BUILDING} • ${r.floor} этаж`}
                icon={r.kind === 'cowork' ? 'users' : 'map-pin'}
                onPress={() => router.push(`/map/room/${id}`)}
              />
            );
          })}
          {!s && !mine.length
            ? studyPlaces.map((p) => <RowCard key={p.id} title={p.title} subtitle={p.meta} icon="users" onPress={() => router.push('/map/places')} />)
            : null}
          <View style={{ height: 30 }} />
          <Hint>На планах {allRoomIds.length} аудиторий главного корпуса.</Hint>
        </>
      )}
    </Screen>
  );
}
