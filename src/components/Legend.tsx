import { View } from 'react-native';
import { useTheme } from '../theme/theme';
import { Card, Txt } from './ui';

export function LegendList() {
  const { c } = useTheme();
  const items = [
    { label: 'Аудитория', bg: c.surface, border: true },
    { label: 'Выбранная аудитория', bg: c.primary },
    { label: 'Лестница', bg: c.primarySoft },
    { label: 'Лифт', bg: c.successSoft },
  ];
  return (
    <Card style={{ paddingVertical: 4 }}>
      {items.map((it, i) => (
        <View key={it.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: c.border }}>
          <View style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: it.bg, borderWidth: it.border ? 1 : 0, borderColor: c.border }} />
          <Txt size={13}>{it.label}</Txt>
        </View>
      ))}
    </Card>
  );
}
