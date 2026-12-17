import { useGoBack } from '../../../components/useGoBack';
import { useState } from 'react';
import { GestureResponderEvent, Pressable, View } from 'react-native';
import { Button, Card, Header, Label, Screen, Toggle, Txt } from '../../../components/ui';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

const sizeName = (v: number) => (v < 0.25 ? 'Мелкий' : v < 0.6 ? 'Обычный' : v < 0.85 ? 'Крупный' : 'Очень крупный');

function TextSizeSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const { c } = useTheme();
  const [width, setWidth] = useState(1);
  const setFrom = (e: GestureResponderEvent) => onChange(Math.min(1, Math.max(0, e.nativeEvent.locationX / width)));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14 }}>
      <Pressable accessibilityLabel="Уменьшить текст" hitSlop={10} onPress={() => onChange(Math.max(0, value - 0.15))}>
        <Txt size={13} color={c.secondary}>
          A
        </Txt>
      </Pressable>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel="Размер текста"
        accessibilityValue={{ text: sizeName(value) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onChange(Math.min(1, Math.max(0, value + (e.nativeEvent.actionName === 'increment' ? 0.15 : -0.15))))}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={setFrom}
        onResponderMove={setFrom}
        style={{ flex: 1, height: 32, justifyContent: 'center' }}
      >
        <View pointerEvents="none" style={{ height: 4, borderRadius: 2, backgroundColor: c.track }}>
          <View style={{ width: `${value * 100}%`, height: 4, borderRadius: 2, backgroundColor: c.primary }} />
        </View>
        <View
          pointerEvents="none"
          style={{ position: 'absolute', left: value * width - 11, width: 22, height: 22, borderRadius: 11, backgroundColor: c.primary, borderWidth: 3, borderColor: c.surface }}
        />
      </View>
      <Pressable accessibilityLabel="Увеличить текст" hitSlop={10} onPress={() => onChange(Math.min(1, value + 0.15))}>
        <Txt size={20} weight="bold">
          A
        </Txt>
      </Pressable>
    </View>
  );
}

export default function Accessibility() {
  const goBack = useGoBack();
  const { c, highContrast, setHighContrast, textSize, setTextSize } = useTheme();
  const { settings, updateSettings } = useStore();
  const [theme, setTheme] = useState(settings.theme);

  return (
    <Screen>
      <Header title="Доступность" subtitle="Интерфейс под ваши потребности" />
      <Label>Размер текста</Label>
      <Card>
        <Txt size={15} weight="semibold">
          {sizeName(textSize)}
        </Txt>
        <TextSizeSlider value={textSize} onChange={setTextSize} />
      </Card>

      <Label>Тема</Label>
      <Card style={{ flexDirection: 'row', paddingVertical: 8 }}>
        {(
          [
            ['light', 'Светлая'],
            ['dark', 'Тёмная'],
            ['system', 'Системная'],
          ] as const
        ).map(([v, label]) => (
          <Pressable key={v} accessibilityRole="radio" accessibilityState={{ checked: theme === v }} onPress={() => setTheme(v)} style={{ flex: 1, paddingVertical: 12, alignItems: 'center' }}>
            <Txt size={14} weight={theme === v ? 'semibold' : 'regular'} color={theme === v ? c.primary : c.secondary}>
              {label}
            </Txt>
          </Pressable>
        ))}
      </Card>

      <Card tone="soft" style={{ marginTop: 24, padding: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <Txt size={18} weight="bold" style={{ flex: 1 }}>
            Режим для слабовидящих
          </Txt>
          <Toggle value={highContrast} onChange={setHighContrast} label="Режим для слабовидящих" />
        </View>
        <Txt size={13} color={c.secondary} style={{ marginTop: 12 }}>
          Крупный текст, высокий контраст и увеличенные элементы управления.
        </Txt>
      </Card>

      <Button
        title="Сохранить настройки"
        style={{ marginTop: 28 }}
        onPress={() => {
          updateSettings({ theme });
          goBack();
        }}
      />
    </Screen>
  );
}
