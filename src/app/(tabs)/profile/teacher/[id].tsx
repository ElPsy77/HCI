import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, Header, Hint, InfoTable, Screen, SectionTitle, Txt } from '../../../../components/ui';
import { contacts, findContact, rooms } from '../../../../data/mock';
import { useTheme } from '../../../../theme/theme';

export default function Teacher() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = findContact(id) ?? contacts[0];
  const officeRoom = p.office.split('• ')[1];

  return (
    <Screen>
      <Header title={p.role === 'curator' ? 'Куратор' : 'Преподаватель'} subtitle="Информация для связи" />
      <Card tone="primary" style={{ padding: 18 }}>
        <Txt size={11} weight="bold" color={c.onPrimaryMuted} upper>
          {p.role === 'curator' ? 'Куратор' : 'Преподаватель'}
        </Txt>
        <Txt size={22} weight="bold" color={c.onPrimary} style={{ marginTop: 6 }}>
          {p.name}
        </Txt>
        <Txt size={13} color={c.onPrimary} style={{ marginTop: 6 }}>
          {p.dept}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: p.online ? '#7CF0B5' : c.onPrimaryMuted }} />
          <Txt size={12} weight="semibold" color={c.onPrimary}>
            {p.online ? `В сети • ${p.hours}` : `Не в сети • ${p.hours}`}
          </Txt>
        </View>
      </Card>
      <SectionTitle title="Для связи" />
      <InfoTable
        rows={[
          { label: 'Рабочие часы', value: 'Пн–Пт • 09:00–17:00' },
          { label: p.role === 'curator' ? 'Группа' : 'Предмет', value: p.role === 'curator' ? 'SE-2201' : p.subject },
          { label: 'Кабинет', value: p.office },
        ]}
      />
      <Hint>Часы связи и кабинет приведены для примера.</Hint>
      <Button title="Написать в чате" style={{ marginTop: 24 }} onPress={() => router.push(`/profile/chat/${p.id}`)} />
      <Button
        title="Найти кабинет"
        variant="secondary"
        style={{ marginTop: 12 }}
        onPress={() => router.push(rooms.some((r) => r.id === officeRoom) ? `/map/room/${officeRoom}` : `/map/route?to=309`)}
      />
    </Screen>
  );
}
