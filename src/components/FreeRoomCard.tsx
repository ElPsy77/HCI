import { router } from 'expo-router';
import { View } from 'react-native';
import { findRoom } from '../data/mock';
import { useTheme } from '../theme/theme';
import { Badge, Button, Card, Txt } from './ui';

export function FreeRoomCard({ id, until, meta }: { id: string; until: string; meta: string }) {
  const { c } = useTheme();
  const room = findRoom(id)!;
  return (
    <Card onPress={() => router.push(`/map/free-room/${id}`)} style={{ marginBottom: 12 }} accessibilityLabel={`${room.title}, свободна до ${until}`}>
      <Txt size={16} weight="semibold">
        {room.title}
      </Txt>
      <View style={{ marginTop: 8 }}>
        <Badge label={`Свободна до ${until}`} tone="success" />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
        <Txt size={12} color={c.secondary}>
          {meta}
        </Txt>
        <Button small variant="soft" title="Маршрут" onPress={() => router.push(`/map/route?to=${id}`)} />
      </View>
    </Card>
  );
}
