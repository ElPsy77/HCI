import { Feather } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/theme';
import { IconName, Txt } from './ui';

const items: Record<string, { label: string; icon: IconName }> = {
  home: { label: 'Главная', icon: 'home' },
  schedule: { label: 'Расписание', icon: 'calendar' },
  tasks: { label: 'Задачи', icon: 'check' },
  map: { label: 'Карта', icon: 'map' },
  profile: { label: 'Профиль', icon: 'user' },
};

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { c, highContrast } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: c.surface,
        borderTopWidth: highContrast ? 2 : 1,
        borderTopColor: c.border,
        paddingBottom: Math.max(insets.bottom, 10),
      }}
    >
      {state.routes.map((route, index) => {
        const item = items[route.name];
        if (!item) return null;
        const focused = state.index === index;
        const color = focused ? c.tabActive : c.tabInactive;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={item.label}
            onPress={() => {
              // Повторное нажатие на активную вкладку обрабатывает её стек (возврат к первому экрану).
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            }}
            style={{ flex: 1, alignItems: 'center', paddingTop: 0, minHeight: 56 }}
          >
            <View style={{ height: 3, width: 28, borderRadius: 2, backgroundColor: focused ? c.tabActive : 'transparent', marginBottom: 10 }} />
            <Feather name={item.icon} size={22} color={color} />
            <Txt size={11} weight={focused ? 'semibold' : 'regular'} color={color} style={{ marginTop: 4 }} numberOfLines={1}>
              {item.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
