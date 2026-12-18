import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Badge, Button, Card, Chevron, EmptyState, Header, Hint, Screen, SectionTitle, Segmented, Txt } from '../../../components/ui';
import { requestStatusLabel, requestStatusTone as statusTone } from '../../../data/model';
import { dayMonth } from '../../../lib/time';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function Requests() {
  const { c } = useTheme();
  const { requests: all } = useStore();
  const requests = all.filter((r) => !r.other);
  const [tab, setTab] = useState<'open' | 'closed'>('open');
  const list = requests.filter((r) => (tab === 'open' ? r.status !== 'closed' : r.status === 'closed'));

  return (
    <Screen>
      <Header title="Обращения" subtitle="Справки и запросы в деканат" />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'open', label: 'Открытые' },
          { value: 'closed', label: 'Закрытые' },
        ]}
      />
      <SectionTitle title={tab === 'open' ? 'В работе' : 'Архив'} />
      {list.length ? (
        list.map((r) => (
          <Card key={r.id} onPress={() => router.push(`/profile/request/${r.id}`)} style={{ marginBottom: 12 }} accessibilityLabel={r.topic}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Txt size={15} weight="semibold">
                  {r.topic}
                </Txt>
                <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                  {r.toName} • {dayMonth(new Date(r.createdAt))}
                </Txt>
                <View style={{ marginTop: 10 }}>
                  <Badge label={requestStatusLabel[r.status]} tone={statusTone[r.status]} />
                </View>
              </View>
              <Chevron />
            </View>
          </Card>
        ))
      ) : (
        <EmptyState icon="file-text" title="Здесь пока пусто" text={tab === 'open' ? 'Создайте обращение — письмо уйдёт с вашей почты, а статус вы отметите здесь.' : 'Закрытые обращения появятся здесь.'} />
      )}
      <Button title="Новое обращение" style={{ marginTop: 18 }} onPress={() => router.push('/profile/request/new')} />
      <Hint>Обращение отправляется письмом из вашей почты. В полной версии — напрямую в систему деканата со статусами.</Hint>
    </Screen>
  );
}
