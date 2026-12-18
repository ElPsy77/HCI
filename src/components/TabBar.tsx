import { Feather } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/theme';
import { useLayout } from './layout';
import { IconName, Txt } from './ui';

const items: Record<string, { label: string; short: string; icon: IconName }> = {
  home: { label: 'Главная', short: 'Главная', icon: 'home' },
  schedule: { label: 'Расписание', short: 'Пары', icon: 'calendar' },
  tasks: { label: 'Задачи', short: 'Задачи', icon: 'check' },
  map: { label: 'Карта', short: 'Карта', icon: 'map' },
  profile: { label: 'Профиль', short: 'Профиль', icon: 'user' },
};

/**
 * Навигация по разделам. Телефон — нижняя панель; планшет — узкая
 * панель слева (иконка + подпись); широкий экран — боковое меню с логотипом.
 */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { c, highContrast } = useTheme();
  const insets = useSafeAreaInsets();
  const { compact, tablet, wide, nav, height } = useLayout();
  const short = height < 560;
  const press = (key: string, focused: boolean) => {
    // Повторное нажатие на активную вкладку обрабатывает её стек (возврат к первому экрану).
    const event = emitter.emit({ type: 'tabPress', target: key, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) navigateToTab(key);
  };
  const border = highContrast ? 2 : 1;

  if (tablet) {
    return (
      <View
        accessibilityRole="tablist"
        style={{
          width: nav,
          backgroundColor: c.surface,
          borderRightWidth: border,
          borderRightColor: c.border,
          paddingTop: Math.max(insets.top, short ? 8 : 16) + (short ? 0 : 8),
          paddingBottom: Math.max(insets.bottom, 16),
          paddingHorizontal: wide ? 16 : 8,
          gap: wide ? 4 : short ? 2 : 8,
        }}
      >
        {short ? null : <Txt size={wide ? 24 : 15} weight="bold" color={c.primary} style={{ marginBottom: wide ? 4 : 12, paddingHorizontal: wide ? 12 : 0, textAlign: wide ? 'left' : 'center' }}>
          orbis
        </Txt>}
        {wide && !short ? (
          <Txt size={11} color={c.secondary} style={{ paddingHorizontal: 12, marginBottom: 20 }}>
            Помощник студента МУИТ
          </Txt>
        ) : null}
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
              onPress={() => press(route.key, focused)}
              style={({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => ({
                flexDirection: wide ? 'row' : 'column',
                alignItems: 'center',
                gap: wide ? 14 : 4,
                paddingVertical: wide ? (short ? 8 : 12) : short ? 6 : 10,
                paddingHorizontal: wide ? 12 : 0,
                borderRadius: 14,
                backgroundColor: focused ? c.primarySoft : hovered || pressed ? c.bg : 'transparent',
              })}
            >
              <Feather name={item.icon} size={22} color={color} />
              <Txt size={wide ? 15 : 11} weight={focused ? 'semibold' : 'medium'} color={color} numberOfLines={1}>
                {wide ? item.label : item.short}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: c.surface,
        borderTopWidth: border,
        borderTopColor: c.border,
        paddingBottom: Math.max(insets.bottom, compact ? 6 : 10),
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
            onPress={() => press(route.key, focused)}
            style={{ flex: 1, alignItems: 'center', minHeight: compact ? 50 : 56 }}
          >
            <View style={{ height: 3, width: 28, borderRadius: 2, backgroundColor: focused ? c.tabActive : 'transparent', marginBottom: compact ? 7 : 10 }} />
            <Feather name={item.icon} size={compact ? 20 : 22} color={color} />
            <Txt size={compact ? 10 : 11} weight={focused ? 'semibold' : 'regular'} color={color} style={{ marginTop: 4 }} numberOfLines={1}>
              {compact ? item.short : item.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
