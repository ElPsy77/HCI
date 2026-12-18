import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme/theme';
import { useLayout } from './layout';

/** Корневая обёртка: фон приложения на всю ширину окна (раскладку задают экраны и меню). */
export function WebFrame({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  return <View style={{ flex: 1, backgroundColor: c.bg }}>{children}</View>;
}

/**
 * Колонка модального окна: на телефоне — вся ширина,
 * на планшете и десктопе — по центру, не шире 520.
 */
export function ModalColumn({ children }: { children: ReactNode }) {
  const { tablet } = useLayout();
  if (!tablet) return <>{children}</>;
  return <View style={{ flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center' }}>{children}</View>;
}
