import { useLocalSearchParams } from 'expo-router';
import { Card, Header, Hint, Screen, SectionTitle, Txt } from '../../../components/ui';
import { FreeRoomCard } from '../../../components/FreeRoomCard';
import { freeAtTime } from '../../../data/mock';
import { useTheme } from '../../../theme/theme';

const dur = (a: string, b: string) => {
  const m = Number(b.slice(0, 2)) * 60 + Number(b.slice(3)) - (Number(a.slice(0, 2)) * 60 + Number(a.slice(3)));
  return `${Math.floor(m / 60) ? `${Math.floor(m / 60)} ч ` : ''}${m % 60 ? `${m % 60} мин` : ''}`.trim();
};

export default function FreeTime() {
  const { c } = useTheme();
  const p = useLocalSearchParams<{ from?: string; to?: string; floor?: string; date?: string }>();
  const from = p.from ?? '11:50';
  const to = p.to ?? '13:00';
  return (
    <Screen>
      <Header title="На выбранное время" subtitle={`Главный корпус • ${p.floor ?? '3 этаж'}`} />
      <Card tone="soft">
        <Txt size={11} weight="bold" color={c.primary} upper>
          {p.date ?? 'Сегодня, 14 октября'}
        </Txt>
        <Txt size={15} weight="bold" style={{ marginTop: 6 }}>
          {from} – {to} • {dur(from, to)}
        </Txt>
      </Card>
      <SectionTitle title="Подходящие аудитории" right={String(freeAtTime.length)} />
      {freeAtTime.map((r) => (
        <FreeRoomCard key={r.id} {...r} />
      ))}
      <Hint>Подходят на всё выбранное время</Hint>
    </Screen>
  );
}
