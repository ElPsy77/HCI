import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/theme';
import { useLayout } from '../layout';
import { Card, Txt, useContentWidth } from '../ui';

/** Две колонки на широком экране (форма + список), одна — на узком. */
export function Split({ left, right, ratio = 1 }: { left: ReactNode; right: ReactNode; ratio?: number }) {
  const w = useContentWidth();
  if (w < 820) {
    return (
      <View style={{ gap: 18 }}>
        {left}
        {right}
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-start' }}>
      <View style={{ flex: ratio }}>{left}</View>
      <View style={{ flex: 1 }}>{right}</View>
    </View>
  );
}

export function Panel({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  const { c } = useTheme();
  return (
    <Card style={{ padding: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
        <Txt size={16} weight="bold" style={{ flex: 1 }}>
          {title}
        </Txt>
        {right}
      </View>
      <View style={{ height: 1, backgroundColor: c.border, marginBottom: 6 }} />
      {children}
    </Card>
  );
}

export function Kpi({ n, label, hint, tone }: { n: number | string; label: string; hint?: string; tone?: 'danger' | 'primary' | 'success' | 'warning' }) {
  const { c } = useTheme();
  const { compact } = useLayout();
  const color = tone === 'danger' ? c.danger : tone === 'success' ? c.success : tone === 'warning' ? c.warning : c.primary;
  return (
    <Card style={{ marginBottom: 12, minHeight: 108 }}>
      <Txt size={compact ? 26 : 32} weight="bold" color={color}>
        {n}
      </Txt>
      <Txt size={13} weight="semibold" style={{ marginTop: 6 }}>
        {label}
      </Txt>
      {hint ? (
        <Txt size={11} color={c.secondary} style={{ marginTop: 4 }}>
          {hint}
        </Txt>
      ) : null}
    </Card>
  );
}

export function Empty({ text }: { text: string }) {
  const { c } = useTheme();
  return (
    <Txt size={13} color={c.secondary} style={{ paddingVertical: 18, textAlign: 'center' }}>
      {text}
    </Txt>
  );
}
