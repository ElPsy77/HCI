import { createContext, useContext } from 'react';
import { useWindowDimensions } from 'react-native';

/** Переопределение ширины бокового меню (панель деканата использует своё меню). */
export const NavWidthContext = createContext<number | undefined>(undefined);

/** Ширина бокового меню на планшете и на широком экране. */
export const RAIL_WIDTH = 92;
export const SIDEBAR_WIDTH = 232;

/**
 * Брейкпоинты интерфейса.
 * compact — маленькие телефоны (iPhone SE 1-го поколения, узкие Android) < 360;
 * tablet — планшеты и окна от 768: меню переезжает влево;
 * wide — от 1100: широкое боковое меню и сетки в две колонки.
 */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const navOverride = useContext(NavWidthContext);
  const compact = width < 360;
  const tablet = width >= 768;
  const wide = width >= 1100;
  const nav = navOverride ?? (wide ? SIDEBAR_WIDTH : tablet ? RAIL_WIDTH : 0);
  const padH = compact ? 16 : width < 375 ? 20 : tablet ? 32 : 24;
  return { width, height, compact, tablet, wide, nav, padH };
}

/** Максимальная ширина колонки контента: обычные экраны и экраны с сетками. */
export const CONTENT_MAX = 760;
export const CONTENT_MAX_WIDE = 1120;
