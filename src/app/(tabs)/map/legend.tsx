import { LegendList } from '../../../components/Legend';
import { Header, Screen } from '../../../components/ui';

export default function Legend() {
  return (
    <Screen>
      <Header title="Легенда" subtitle="Условные обозначения карты" />
      <LegendList />
    </Screen>
  );
}
