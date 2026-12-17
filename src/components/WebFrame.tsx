import type { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { useTheme } from '../theme/theme';

/** Ширина «телефона» в браузере на десктопе. */
export const WEB_MAX_WIDTH = 480;

/**
 * В вебе на широком экране центрирует приложение колонкой шириной с телефон.
 * На iOS/Android просто отдаёт детей как есть.
 */
export function WebFrame({ children }: { children: ReactNode }) {
  const { c, highContrast } = useTheme();
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <View style={{ flex: 1, backgroundColor: highContrast ? '#000' : '#DDE3EE', alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: WEB_MAX_WIDTH, backgroundColor: c.bg, overflow: 'hidden' }}>
        {children}
      </View>
    </View>
  );
}

/** Ограничивает содержимое модального окна той же колонкой (Modal в вебе рендерится на всю ширину окна). */
export function ModalColumn({ children }: { children: ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;
  return <View style={{ flex: 1, width: '100%', maxWidth: WEB_MAX_WIDTH, alignSelf: 'center' }}>{children}</View>;
}
