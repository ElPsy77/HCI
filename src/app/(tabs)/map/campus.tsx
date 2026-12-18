import { Feather } from '@expo/vector-icons';
import { Linking, Pressable, View } from 'react-native';
import { useState } from 'react';
import { TileMap } from '../../../components/TileMap';
import { Button, Card, Header, Hint, Screen, Sheet, Txt } from '../../../components/ui';
import { mainBuilding as b, routeLinks } from '../../../data/campus';
import { useTheme } from '../../../theme/theme';

export default function CampusMapScreen() {
  const { c } = useTheme();
  const [routeOpen, setRouteOpen] = useState(false);

  return (
    <Screen>
      <Header title="Корпус на карте" subtitle="МУИТ, Алматы • Бостандыкский район" />

      <TileMap markers={[{ id: b.id, lat: b.lat, lon: b.lon, label: 'МУИТ · Главный корпус' }]} selected={b.id} />
      <Hint style={{ marginTop: 8 }}>Карту можно двигать пальцем, масштаб — кнопками справа</Hint>

      <Card style={{ marginTop: 16 }}>
        <Txt size={16} weight="bold">
          {b.name}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
          <Feather name="map-pin" size={14} color={c.secondary} />
          <Txt size={13} color={c.secondary} style={{ flex: 1 }}>
            {b.address}
          </Txt>
        </View>
        <Button title="Построить маршрут" icon="navigation" onPress={() => setRouteOpen(true)} style={{ marginTop: 14 }} />
      </Card>

      <Sheet visible={routeOpen} onClose={() => setRouteOpen(false)} title="Маршрут до МУИТ">
        <Txt size={13} color={c.secondary} style={{ marginBottom: 10 }}>
          Откроется приложение карт с маршрутом от вашего местоположения.
        </Txt>
        {routeLinks(b).map((l) => (
          <Pressable
            key={l.title}
            accessibilityRole="link"
            onPress={() => {
              setRouteOpen(false);
              Linking.openURL(l.url).catch(() => {});
            }}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: c.border }}
          >
            <Txt size={15} weight="medium" style={{ flex: 1 }}>
              {l.title}
            </Txt>
            <Feather name="external-link" size={16} color={c.secondary} />
          </Pressable>
        ))}
      </Sheet>
    </Screen>
  );
}
