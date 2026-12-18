import { useLocalSearchParams } from 'expo-router';
import { Badge, Card, EmptyState, Header, Hint, Screen, Txt } from '../../../../components/ui';
import { fullDate, hhmm } from '../../../../lib/time';
import { useStore } from '../../../../state/store';
import { useTheme } from '../../../../theme/theme';

export default function NewsItem() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { announcements } = useStore();
  const a = announcements.find((x) => x.id === id);
  if (!a) {
    return (
      <Screen>
        <Header title="Объявление" />
        <EmptyState icon="bell" title="Объявление снято" text="Деканат удалил это объявление." />
      </Screen>
    );
  }
  const d = new Date(a.createdAt);
  return (
    <Screen>
      <Header title="Объявление" subtitle={`${fullDate(d)}, ${hhmm(d)}`} />
      <Card>
        <Badge label={a.important ? 'Важно' : a.audience === 'all' ? 'Всем студентам' : `Группа ${a.audience}`} tone={a.important ? 'danger' : 'primary'} />
        <Txt size={20} weight="bold" style={{ marginTop: 12 }}>
          {a.title}
        </Txt>
        <Txt size={15} style={{ marginTop: 12, lineHeight: 22 }}>
          {a.text}
        </Txt>
        <Txt size={12} color={c.secondary} style={{ marginTop: 16 }}>
          Деканат
        </Txt>
      </Card>
      <Hint>В демо объявления публикуются из панели деканата на этом же устройстве.</Hint>
    </Screen>
  );
}
