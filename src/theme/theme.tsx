import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

// Палитра из дизайн-системы Orbis (Orbis UI kit) + версия для слабовидящих.
const normal = {
  bg: '#F5F7FB',
  surface: '#FFFFFF',
  border: '#E3E7EF',
  borderStrong: '#E3E7EF',
  borderWidth: 1,
  text: '#17243B',
  secondary: '#6A778B',
  muted: '#8A95A6',
  primary: '#3B5CEB',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: 'rgba(255,255,255,0.82)',
  primarySoft: '#E9EEFD',
  onPrimarySoft: '#3B5CEB',
  success: '#217D65',
  successSoft: '#E3F3EC',
  warning: '#A95B17',
  warningSoft: '#FCEEDC',
  danger: '#C84347',
  dangerSoft: '#FBE7E7',
  purple: '#7357D6',
  purpleSoft: '#EFEBFC',
  track: '#DCE1EA',
  overlay: 'rgba(23,36,59,0.45)',
  tabActive: '#3B5CEB',
  tabInactive: '#6A778B',
  pillBorder: '#3B5CEB',
};

export type Colors = typeof normal;

const contrast: Colors = {
  bg: '#000000',
  surface: '#000000',
  border: '#FFFFFF',
  borderStrong: '#FFFFFF',
  borderWidth: 2,
  text: '#FFFFFF',
  secondary: '#F2F2F2',
  muted: '#E0E0E0',
  primary: '#FFE500',
  onPrimary: '#000000',
  onPrimaryMuted: '#000000',
  primarySoft: '#262626',
  onPrimarySoft: '#FFE500',
  success: '#5EE6A8',
  successSoft: '#0B3324',
  warning: '#FFB45C',
  warningSoft: '#3A2405',
  danger: '#FF7A7A',
  dangerSoft: '#3D0E0E',
  purple: '#C6B4FF',
  purpleSoft: '#221A3D',
  track: '#555555',
  overlay: 'rgba(0,0,0,0.7)',
  tabActive: '#FFE500',
  tabInactive: '#FFFFFF',
  pillBorder: '#FFE500',
};

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

type ThemeValue = {
  c: Colors;
  highContrast: boolean;
  /** Множитель размера текста: слайдер «Размер текста» + режим для слабовидящих. */
  scale: number;
  textSize: number; // 0..1 со слайдера
  setHighContrast: (v: boolean) => void;
  setTextSize: (v: number) => void;
  fs: (size: number) => number;
};

const ThemeCtx = createContext<ThemeValue | null>(null);
const KEY = 'orbis.theme.v1';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [highContrast, setHighContrast] = useState(false);
  const [textSize, setTextSize] = useState(0.45);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => {
      if (!raw) return;
      try {
        const v = JSON.parse(raw);
        if (typeof v.highContrast === 'boolean') setHighContrast(v.highContrast);
        if (typeof v.textSize === 'number') setTextSize(v.textSize);
      } catch {}
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(KEY, JSON.stringify({ highContrast, textSize })).catch(() => {});
  }, [highContrast, textSize]);

  const value = useMemo<ThemeValue>(() => {
    // 0.45 на слайдере = обычный размер; крайние положения ≈ 0.85x и 1.2x.
    const sliderScale = 1 + (textSize - 0.45) * 0.36;
    const scale = (highContrast ? 1.15 : 1) * sliderScale;
    return {
      c: highContrast ? contrast : normal,
      highContrast,
      scale,
      textSize,
      setHighContrast,
      setTextSize,
      fs: (size: number) => Math.round(size * scale * 10) / 10,
    };
  }, [highContrast, textSize]);

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme() {
  const v = useContext(ThemeCtx);
  if (!v) throw new Error('useTheme outside ThemeProvider');
  return v;
}
