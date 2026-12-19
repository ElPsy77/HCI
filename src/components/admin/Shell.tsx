import { Feather } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../state/store';
import { useTheme } from '../../theme/theme';
import { NavWidthContext, useLayout } from '../layout';
import { IconName, Txt } from '../ui';

export const adminNav: { href: string; label: string; icon: IconName }[] = [
  { href: '/admin', label: 'Обзор', icon: 'grid' },
  { href: '/admin/news', label: 'Объявления', icon: 'bell' },
  { href: '/admin/schedule', label: 'Расписание групп', icon: 'calendar' },
  { href: '/admin/rooms', label: 'Аудитории', icon: 'map-pin' },
  { href: '/admin/requests', label: 'Заявки', icon: 'inbox' },
  { href: '/admin/staff', label: 'Справочник', icon: 'users' },
  { href: '/admin/monitoring', label: 'Мониторинг ИИ', icon: 'activity' },
];

/** Каркас панели деканата: боковое меню на широком экране, лента разделов на телефоне. */
export function AdminShell({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { tablet } = useLayout();
  const path = usePathname();
  const { requests } = useStore();
  const inbox = requests.filter((r) => r.channel === 'app' && r.status === 'sent').length;
  const active = (h: string) => (h === '/admin' ? path === '/admin' || path === '/admin/' : path.startsWith(h));

  const item = (n: (typeof adminNav)[number], row: boolean) => {
    const on = active(n.href);
    const color = on ? c.primary : c.secondary;
    return (
      <Pressable
        key={n.href}
        accessibilityRole="link"
        accessibilityState={{ selected: on }}
        onPress={() => router.navigate(n.href)}
        style={({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingVertical: row ? 8 : 11,
          paddingHorizontal: 12,
          borderRadius: 12,
          backgroundColor: on ? c.primarySoft : hovered || pressed ? c.bg : 'transparent',
          borderWidth: row && !on ? c.borderWidth : 0,
          borderColor: c.border,
        })}
      >
        <Feather name={n.icon} size={18} color={color} />
        <Txt size={14} weight={on ? 'semibold' : 'medium'} color={on ? c.primary : c.text}>
          {n.label}
        </Txt>
        {n.href === '/admin/requests' && inbox ? (
          <View style={{ minWidth: 20, height: 20, borderRadius: 10, backgroundColor: c.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
            <Txt size={11} weight="bold" color="#fff">
              {inbox}
            </Txt>
          </View>
        ) : null}
      </Pressable>
    );
  };

  const banner = (
    <View style={{ backgroundColor: c.warningSoft, paddingVertical: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Feather name="info" size={14} color={c.text} />
      <Txt size={12} style={{ flex: 1 }}>
        Демо-панель деканата: изменения сохраняются в этом браузере и сразу видны в приложении студента на этом же устройстве.
      </Txt>
    </View>
  );

  if (tablet) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: c.bg }}>
        <View style={{ width: 248, backgroundColor: c.surface, borderRightWidth: 1, borderRightColor: c.border, paddingTop: Math.max(insets.top, 16) + 8, paddingHorizontal: 14, paddingBottom: 16 }}>
          <Txt size={22} weight="bold" color={c.primary} style={{ paddingHorizontal: 12 }}>
            orbis
          </Txt>
          <Txt size={11} weight="bold" color={c.secondary} upper style={{ paddingHorizontal: 12, marginTop: 2, marginBottom: 22 }}>
            Панель деканата • демо
          </Txt>
          <View style={{ gap: 4 }}>{adminNav.map((n) => item(n, false))}</View>
          <View style={{ flex: 1 }} />
          <Pressable onPress={() => router.navigate('/')} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 }} accessibilityRole="link">
            <Feather name="smartphone" size={18} color={c.secondary} />
            <Txt size={13} color={c.secondary}>
              Приложение студента
            </Txt>
          </Pressable>
        </View>
        <View style={{ flex: 1 }}>
          {banner}
          <NavWidthContext.Provider value={248}>{children}</NavWidthContext.Provider>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 10, gap: 10 }}>
        <Txt size={18} weight="bold" color={c.primary}>
          orbis
        </Txt>
        <Txt size={11} weight="bold" color={c.secondary} upper style={{ flex: 1 }}>
          деканат • демо
        </Txt>
        <Pressable onPress={() => router.navigate('/')} accessibilityRole="link" accessibilityLabel="Приложение студента" hitSlop={10}>
          <Feather name="smartphone" size={20} color={c.secondary} />
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, padding: 12 }}>
        {adminNav.map((n) => item(n, true))}
      </ScrollView>
      {banner}
      {children}
    </View>
  );
}
