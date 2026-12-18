import { router } from 'expo-router';
import { Badge, Card, EmptyState, Grid, Header, Screen, Txt } from '../../../../components/ui';
import { announcementFor } from '../../../../data/model';
import { ago } from '../../../../lib/time';
import { useStore } from '../../../../state/store';
import { useTheme } from '../../../../theme/theme';

export default function News() {
  const { c } = useTheme();
  const { announcements, profile, now } = useStore();
  const list = announcements.filter((a) => announcementFor(a, profile?.group));
  return (
    <Screen wide>
      <Header title="Объявления" subtitle="От деканата для вас и вашей группы" />
      {list.length ? (
        <Grid min={340} max={2}>
          {list.map((a) => (
            <Card key={a.id} onPress={() => router.push(`/home/news/${a.id}`)} style={{ marginBottom: 12 }} accessibilityLabel={a.title}>
              <Badge label={a.important ? 'Важно' : a.audience === 'all' ? 'Всем студентам' : `Группа ${a.audience}`} tone={a.important ? 'danger' : 'primary'} />
              <Txt size={16} weight="semibold" style={{ marginTop: 10 }}>
                {a.title}
              </Txt>
              <Txt size={13} color={c.secondary} style={{ marginTop: 6 }} numberOfLines={2}>
                {a.text}
              </Txt>
              <Txt size={11} color={c.secondary} style={{ marginTop: 10 }}>
                {ago(new Date(a.createdAt), now)}
              </Txt>
            </Card>
          ))}
        </Grid>
      ) : (
        <EmptyState icon="bell" title="Объявлений нет" text="Здесь появятся новости и важные сообщения деканата." />
      )}
    </Screen>
  );
}
