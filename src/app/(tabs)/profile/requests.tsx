import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Badge, Button, Card, Chevron, EmptyState, Header, Screen, SectionTitle, Segmented, Txt } from '../../../components/ui';
import { RequestStatus } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

const statusInfo: Record<RequestStatus, { label: string; tone: 'primary' | 'warning' | 'success' }> = {
  sent: { label: 'Отправлено', tone: 'primary' },
  review: { label: 'На рассмотрении', tone: 'warning' },
  answered: { label: 'Ответ получен', tone: 'success' },
};

export default function Requests() {
  const { c } = useTheme();
  const { requests } = useStore();
  const [tab, setTab] = useState<'all' | 'active' | 'answered'>('all');
  const list = requests.filter((r) => tab === 'all' || (tab === 'answered' ? r.status === 'answered' : r.status !== 'answered'));

  return (
    <Screen>
      <Header title="Мои обращения" subtitle="Запросы в деканат и куратору" />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'all', label: 'Все' },
          { value: 'active', label: 'Активные' },
          { value: 'answered', label: 'С ответом' },
        ]}
      />
      <SectionTitle title="Последние обращения" />
      {list.length ? (
        list.map((r) => (
          <Card key={r.id} onPress={() => router.push(r.to === 'Куратор' ? '/profile/chat/imanova' : '/profile/dean')} style={{ marginBottom: 12 }} accessibilityLabel={r.title}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Txt size={15} weight="semibold">
                  {r.title}
                </Txt>
                <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                  {r.to} • {r.date}
                </Txt>
                <View style={{ marginTop: 10 }}>
                  <Badge {...statusInfo[r.status]} />
                </View>
              </View>
              <Chevron />
            </View>
          </Card>
        ))
      ) : (
        <EmptyState icon="message-square" title="Здесь пока пусто" text="Обращения с таким статусом появятся здесь." />
      )}
      <Button title="Новое обращение" style={{ marginTop: 18 }} onPress={() => router.push('/profile/new-dialog')} />
    </Screen>
  );
}
