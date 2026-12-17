import { router } from 'expo-router';
import { View } from 'react-native';
import { Badge, Button, Header, RowCard, Screen, SectionTitle, Txt } from '../../../components/ui';
import { Notice } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

function NoticeCard({ n }: { n: Notice }) {
  const { c } = useTheme();
  return (
    <RowCard
      title={n.title}
      subtitle={n.text}
      icon={n.icon}
      tone={n.tone}
      onPress={() => router.push(n.href)}
      extra={
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          {n.tag ? <Badge label={n.tag} tone={n.tone} /> : <View />}
          <Txt size={11} color={c.secondary}>
            {n.ago}
          </Txt>
        </View>
      }
    />
  );
}

export default function Notifications() {
  const { notices, markAllRead, unread } = useStore();
  return (
    <Screen>
      <Header title="Уведомления" subtitle="Важные события и изменения" />
      <SectionTitle title="Сегодня" style={{ marginTop: 6 }} />
      {notices.filter((n) => n.section === 'today').map((n) => (
        <NoticeCard key={n.id} n={n} />
      ))}
      <SectionTitle title="Ранее" />
      {notices.filter((n) => n.section === 'earlier').map((n) => (
        <NoticeCard key={n.id} n={n} />
      ))}
      <Button
        title={unread > 0 ? 'Отметить всё прочитанным' : 'Все уведомления прочитаны'}
        variant="secondary"
        disabled={unread === 0}
        style={{ marginTop: 24 }}
        onPress={markAllRead}
      />
    </Screen>
  );
}
