import { router } from 'expo-router';
import { View } from 'react-native';
import { Badge, Button, EmptyState, Header, RowCard, Screen, SectionTitle, Txt } from '../../../components/ui';
import { Notice } from '../../../data/model';
import { ago, sameDay } from '../../../lib/time';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

function NoticeCard({ n, unread }: { n: Notice; unread: boolean }) {
  const { c } = useTheme();
  const { now } = useStore();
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {unread ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.primary }} /> : null}
            <Txt size={11} color={c.secondary}>
              {ago(n.at, now)}
            </Txt>
          </View>
        </View>
      }
    />
  );
}

export default function Notifications() {
  const { notices, markAllRead, unread, readIds, now } = useStore();
  const today = notices.filter((n) => sameDay(n.at, now));
  const earlier = notices.filter((n) => !sameDay(n.at, now));
  return (
    <Screen>
      <Header title="Уведомления" subtitle="Дедлайны, пары, брони и заявки" />
      {notices.length === 0 ? (
        <EmptyState icon="bell" title="Пока тихо" text="Здесь появятся напоминания о дедлайнах, ближайших парах и бронях." />
      ) : null}
      {today.length ? <SectionTitle title="Сегодня" style={{ marginTop: 6 }} /> : null}
      {today.map((n) => (
        <NoticeCard key={n.id} n={n} unread={!readIds.includes(n.id)} />
      ))}
      {earlier.length ? <SectionTitle title="Ранее" /> : null}
      {earlier.map((n) => (
        <NoticeCard key={n.id} n={n} unread={!readIds.includes(n.id)} />
      ))}
      {notices.length ? (
        <Button
          title={unread > 0 ? 'Отметить всё прочитанным' : 'Все уведомления прочитаны'}
          variant="secondary"
          disabled={unread === 0}
          style={{ marginTop: 24 }}
          onPress={markAllRead}
        />
      ) : null}
    </Screen>
  );
}
