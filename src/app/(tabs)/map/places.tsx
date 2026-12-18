import { router } from 'expo-router';
import { Button, Hint, Header, RowCard, Screen, SectionTitle, Txt } from '../../../components/ui';
import { studyPlaces } from '../../../data/model';
import { useTheme } from '../../../theme/theme';

export default function Places() {
  const { c } = useTheme();
  return (
    <Screen>
      <Header title="Места для учёбы" subtitle="Коворкинги и зоны отдыха рядом" />
      <SectionTitle title="Главный корпус" style={{ marginTop: 6 }} />
      {studyPlaces.map((p) => (
        <RowCard
          key={p.id}
          title={p.title}
          subtitle={p.meta}
          icon="map-pin"
          onPress={() => router.push(p.id === 'cw3' ? '/map/room/cw3' : '/map')}
          extra={
            <Txt size={11} weight="semibold" color={c.success} style={{ marginTop: 8 }}>
              {p.features}
            </Txt>
          }
        />
      ))}
      <Hint>Список мест — стартовый; в полной версии его будет вести университет.</Hint>
      <Button title="Показать на карте" variant="secondary" style={{ marginTop: 22 }} onPress={() => router.navigate('/map')} />
    </Screen>
  );
}
