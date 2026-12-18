import { Linking, Pressable, View } from 'react-native';
import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { TileMap } from '../../../components/TileMap';
import { Badge, Button, Card, Header, Hint, Screen, SectionTitle, Sheet, Txt } from '../../../components/ui';
import { buildings, distanceM, routeLinks, type Building } from '../../../data/campus';
import { useTheme } from '../../../theme/theme';

export default function CampusMapScreen() {
  const { c } = useTheme();
  const [selected, setSelected] = useState<Building['id']>('manas');
  const [routeFor, setRouteFor] = useState<Building | null>(null);

  const [a, b] = buildings;
  const meters = distanceM(a, b);
  // ~1.3 — поправка «по улицам» к расстоянию по прямой, 75 м/мин — средний шаг.
  const walkMin = Math.max(1, Math.round((meters * 1.3) / 75));

  return (
    <Screen>
      <Header title="Корпуса на карте" subtitle="МУИТ, Алматы • Бостандыкский район" />

      <TileMap
        markers={buildings.map((x) => ({ id: x.id, lat: x.lat, lon: x.lon, label: `МУИТ · ${x.short}` }))}
        selected={selected}
        onSelect={(id) => setSelected(id as Building['id'])}
      />
      <Hint style={{ marginTop: 8 }}>Карту можно двигать пальцем, масштаб — кнопками справа</Hint>

      <SectionTitle title="Корпуса" right={`${buildings.length}`} />
      {buildings.map((x) => {
        const active = x.id === selected;
        return (
          <Card
            key={x.id}
            onPress={() => setSelected(x.id)}
            accessibilityLabel={`${x.name}, ${x.address}`}
            style={{ marginBottom: 12, borderWidth: active ? 2 : c.borderWidth, borderColor: active ? c.primary : c.border }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Txt size={16} weight="bold" style={{ flex: 1 }}>
                {x.name}
              </Txt>
              {active ? <Badge label="На карте" /> : null}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
              <Feather name="map-pin" size={14} color={c.secondary} />
              <Txt size={13} color={c.secondary} style={{ flex: 1 }}>
                {x.address}
              </Txt>
            </View>
            <Button small variant="soft" title="Построить маршрут" icon="navigation" onPress={() => setRouteFor(x)} style={{ marginTop: 12, alignSelf: 'flex-start' }} />
          </Card>
        );
      })}

      <Card tone="soft">
        <Txt size={11} weight="bold" color={c.primary} upper>
          Между корпусами
        </Txt>
        <Txt size={18} weight="bold" style={{ marginTop: 6 }}>
          ≈ {walkMin} мин пешком
        </Txt>
        <Txt size={13} color={c.secondary} style={{ marginTop: 4 }}>
          {Math.round(meters / 10) * 10} м по прямой • успеете за перемену
        </Txt>
      </Card>

      <Sheet visible={!!routeFor} onClose={() => setRouteFor(null)} title={routeFor ? `Маршрут: ${routeFor.short}` : ''}>
        <Txt size={13} color={c.secondary} style={{ marginBottom: 10 }}>
          Откроется приложение карт с маршрутом от вашего местоположения.
        </Txt>
        {routeFor &&
          routeLinks(routeFor).map((l) => (
            <Pressable
              key={l.title}
              accessibilityRole="link"
              onPress={() => {
                setRouteFor(null);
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
