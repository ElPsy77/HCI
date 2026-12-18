import { Feather } from '@expo/vector-icons';
import { Children, ComponentProps, createContext, ReactNode, useContext, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, useTheme } from '../theme/theme';
import { CONTENT_MAX, CONTENT_MAX_WIDE, useLayout } from './layout';
import { useGoBack } from './useGoBack';

export type IconName = ComponentProps<typeof Feather>['name'];
export type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral' | 'purple';

export function useToneColors(tone: Tone) {
  const { c } = useTheme();
  switch (tone) {
    case 'primary':
      return { fg: c.onPrimarySoft, bg: c.primarySoft };
    case 'success':
      return { fg: c.success, bg: c.successSoft };
    case 'warning':
      return { fg: c.warning, bg: c.warningSoft };
    case 'danger':
      return { fg: c.danger, bg: c.dangerSoft };
    case 'purple':
      return { fg: c.purple, bg: c.purpleSoft };
    default:
      return { fg: c.secondary, bg: c.primarySoft };
  }
}

/* ---------- Текст ---------- */

type TxtProps = {
  children: ReactNode;
  size?: number;
  weight?: keyof typeof fonts;
  color?: string;
  style?: StyleProp<TextStyle>;
  upper?: boolean;
  numberOfLines?: number;
  center?: boolean;
};

export function Txt({ children, size = 14, weight = 'regular', color, style, upper, numberOfLines, center }: TxtProps) {
  const { c, fs } = useTheme();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        {
          fontFamily: fonts[weight],
          fontSize: fs(size),
          lineHeight: fs(size) * 1.32,
          color: color ?? c.text,
          letterSpacing: upper ? 0.4 : 0,
          textTransform: upper ? 'uppercase' : 'none',
          textAlign: center ? 'center' : undefined,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/* ---------- Каркас экрана ---------- */

/** Кнопка-«пилюля» сверху: быстрый переключатель режима для слабовидящих. */
export function A11yPill() {
  const { c, highContrast, setHighContrast } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingTop: 4, paddingBottom: 6 }}>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: highContrast }}
        accessibilityLabel="Режим для слабовидящих"
        onPress={() => setHighContrast(!highContrast)}
        hitSlop={10}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: 12,
          height: 28,
          borderRadius: 14,
          borderWidth: 1.5,
          borderColor: c.pillBorder,
          backgroundColor: highContrast ? '#3A3300' : c.primarySoft,
        }}
      >
        <Feather name="eye" size={15} color={c.pillBorder} />
        <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: c.pillBorder }}>Aa</Text>
      </Pressable>
    </View>
  );
}

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  /** Экран с сетками карточек: на широких экранах колонка шире. */
  wide?: boolean;
  /** Форма: колонка уже, чтобы поля не растягивались. */
  narrow?: boolean;
};

const ContentWidthCtx = createContext(360);
/** Ширина колонки контента текущего экрана (без отступов). */
export const useContentWidth = () => useContext(ContentWidthCtx);

export function Screen({ children, scroll = true, footer, contentStyle, wide, narrow }: ScreenProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, nav, padH, tablet } = useLayout();
  const max = wide ? CONTENT_MAX_WIDE : narrow ? 560 : CONTENT_MAX;
  const inner = Math.min(width - nav - padH * 2, max);
  const column = (
    <ContentWidthCtx.Provider value={inner}>
      <View style={{ width: '100%', maxWidth: max, alignSelf: 'center' }}>{children}</View>
    </ContentWidthCtx.Provider>
  );
  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[{ paddingHorizontal: padH, paddingBottom: tablet ? 48 : 32, paddingTop: tablet ? 8 : 0 }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {column}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1, paddingHorizontal: padH }, contentStyle]}>{column}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: tablet ? Math.max(insets.top, 8) : insets.top }}>
      <A11yPill />
      <View style={{ flex: 1 }}>{body}</View>
      {footer}
    </View>
  );
}

/**
 * Сетка карточек: на телефоне — одна колонка, на планшете и десктопе —
 * столько колонок шириной от `min`, сколько помещается (не больше `max`).
 */
export function Grid({ children, min = 300, max = 3, gap = 12 }: { children: ReactNode; min?: number; max?: number; gap?: number }) {
  const w = useContentWidth();
  const cols = Math.max(1, Math.min(max, Math.floor((w + gap) / (min + gap))));
  const items = Children.toArray(children).filter(Boolean);
  if (cols === 1) return <>{items}</>;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -gap / 2 }}>
      {items.map((ch, i) => (
        <View key={i} style={{ width: `${100 / cols}%`, paddingHorizontal: gap / 2 }}>
          {ch}
        </View>
      ))}
    </View>
  );
}

type HeaderProps = {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
  below?: ReactNode;
};

export function Header({ title, subtitle, back = true, right, below }: HeaderProps) {
  const { c } = useTheme();
  const { compact, tablet } = useLayout();
  const goBack = useGoBack();
  return (
    <View style={{ marginTop: 6, marginBottom: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
        {back && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Назад"
            onPress={goBack}
            hitSlop={14}
            style={{ marginRight: 14, marginLeft: -2, paddingVertical: 6 }}
          >
            <Feather name="chevron-left" size={24} color={c.text} />
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          <Txt size={compact ? (back ? 21 : 24) : tablet ? (back ? 28 : 32) : back ? 24 : 28} weight="bold" numberOfLines={2}>
            {title}
          </Txt>
        </View>
        {right}
      </View>
      {below}
      {subtitle ? (
        <Txt size={14} color={c.secondary} style={{ marginTop: 8 }}>
          {subtitle}
        </Txt>
      ) : null}
    </View>
  );
}

/* ---------- Базовые блоки ---------- */

export function Card({
  children,
  style,
  onPress,
  tone,
  accessibilityLabel,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  tone?: 'primary' | 'success' | 'soft' | 'warning';
  accessibilityLabel?: string;
}) {
  const { c, highContrast } = useTheme();
  const bg =
    tone === 'primary'
      ? c.primary
      : tone === 'success'
        ? c.successSoft
        : tone === 'soft'
          ? c.primarySoft
          : tone === 'warning'
            ? c.warningSoft
            : c.surface;
  const base: ViewStyle = {
    backgroundColor: bg,
    borderRadius: 18,
    padding: 16,
    borderWidth: tone && !highContrast ? 0 : c.borderWidth,
    borderColor: tone === 'primary' ? c.primary : c.border,
  };
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [base, { opacity: pressed ? 0.75 : 1 }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  style,
  disabled,
  small,
}: {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'soft';
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  small?: boolean;
}) {
  const { c } = useTheme();
  const bg = variant === 'primary' ? c.primary : variant === 'danger' ? c.danger : variant === 'soft' ? c.primarySoft : c.surface;
  const fg =
    variant === 'primary' ? c.onPrimary : variant === 'danger' ? (c.bg === '#000000' ? '#000' : '#fff') : variant === 'soft' ? c.onPrimarySoft : c.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: small ? 40 : 52,
          borderRadius: small ? 12 : 16,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 10,
          paddingHorizontal: small ? 12 : 18,
          borderWidth: variant === 'secondary' ? c.borderWidth : 0,
          borderColor: c.border,
          opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      <Txt size={small ? 13 : 15} weight="semibold" color={fg}>
        {title}
      </Txt>
      {icon ? <Feather name={icon} size={small ? 15 : 18} color={fg} /> : null}
    </Pressable>
  );
}

export function Badge({ label, tone = 'primary' }: { label: string; tone?: Tone }) {
  const t = useToneColors(tone);
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: t.bg, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Txt size={10} weight="bold" color={t.fg} upper>
        {label}
      </Txt>
    </View>
  );
}

export function SectionTitle({ title, right, onRight, style }: { title: string; right?: string; onRight?: () => void; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 10 }, style]}>
      <Txt size={12} weight="bold" color={c.secondary} upper style={{ flex: 1 }}>
        {title}
      </Txt>
      {right ? (
        onRight ? (
          <Pressable onPress={onRight} hitSlop={10} accessibilityRole="link">
            <Txt size={13} weight="semibold" color={c.primary}>
              {right} ›
            </Txt>
          </Pressable>
        ) : (
          <Txt size={12} color={c.secondary}>
            {right}
          </Txt>
        )
      ) : null}
    </View>
  );
}

export function IconBox({ name, tone = 'primary', size = 40 }: { name: IconName; tone?: Tone; size?: number }) {
  const t = useToneColors(tone);
  return (
    <View style={{ width: size, height: size, borderRadius: 12, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Feather name={name} size={size * 0.48} color={t.fg} />
    </View>
  );
}

export function NumberBox({ n }: { n: number }) {
  const { c } = useTheme();
  return (
    <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
      <Txt size={14} weight="semibold" color={c.onPrimarySoft}>
        {n}
      </Txt>
    </View>
  );
}

export function Chevron() {
  const { c } = useTheme();
  return <Feather name="chevron-right" size={18} color={c.secondary} />;
}

/** Строка-карточка: иконка, заголовок, подзаголовок, стрелка. */
export function RowCard({
  title,
  subtitle,
  icon,
  tone,
  left,
  onPress,
  extra,
  right,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  tone?: Tone;
  left?: ReactNode;
  onPress?: () => void;
  extra?: ReactNode;
  right?: ReactNode;
}) {
  const { c } = useTheme();
  return (
    <Card onPress={onPress} style={{ marginBottom: 12 }} accessibilityLabel={title}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {left ?? (icon ? <IconBox name={icon} tone={tone} /> : null)}
        <View style={{ flex: 1 }}>
          <Txt size={15} weight="semibold">
            {title}
          </Txt>
          {subtitle ? (
            <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
              {subtitle}
            </Txt>
          ) : null}
          {extra}
        </View>
        {right ?? (onPress ? <Chevron /> : null)}
      </View>
    </Card>
  );
}

/** Таблица «название — значение» в карточке. */
export function InfoTable({ rows }: { rows: { label: string; value: string; valueColor?: string }[] }) {
  const { c } = useTheme();
  return (
    <Card style={{ paddingVertical: 4 }}>
      {rows.map((r, i) => (
        <View
          key={r.label}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 13,
            gap: 12,
            borderTopWidth: i === 0 ? 0 : 1,
            borderTopColor: c.border,
          }}
        >
          <Txt size={13} color={c.secondary}>
            {r.label}
          </Txt>
          <Txt size={13} weight="semibold" color={r.valueColor} style={{ flexShrink: 1, textAlign: 'right' }}>
            {r.value}
          </Txt>
        </View>
      ))}
    </Card>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const { c, highContrast } = useTheme();
  const { compact } = useLayout();
  const small = compact || options.length > 3;
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: highContrast ? '#262626' : '#E8ECF3',
        borderRadius: 14,
        padding: 4,
      }}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1,
              height: 40,
              paddingHorizontal: 4,
              borderRadius: 11,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: active ? (highContrast ? '#000' : c.surface) : 'transparent',
              borderWidth: active && highContrast ? 2 : 0,
              borderColor: c.border,
            }}
          >
            <Txt size={small ? (compact ? 12 : 13) : 14} weight={active ? 'semibold' : 'medium'} color={active ? c.primary : c.secondary} numberOfLines={1}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const { c, highContrast } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        backgroundColor: active ? (highContrast ? c.primary : c.text) : c.surface,
        borderWidth: active ? 0 : c.borderWidth,
        borderColor: c.border,
      }}
    >
      <Txt size={13} weight={active ? 'semibold' : 'medium'} color={active ? (highContrast ? '#000' : '#fff') : c.text}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function Note({ title, text, tone = 'primary' }: { title: string; text?: string; tone?: 'primary' | 'success' | 'warning' }) {
  const { c, highContrast } = useTheme();
  const bg = tone === 'success' ? c.successSoft : tone === 'warning' ? c.warningSoft : c.primarySoft;
  const fg = tone === 'success' ? c.success : c.text;
  return (
    <View style={{ backgroundColor: bg, borderRadius: 16, padding: 16, borderWidth: highContrast ? 2 : 0, borderColor: c.border }}>
      <Txt size={14} weight="semibold" color={fg}>
        {title}
      </Txt>
      {text ? (
        <Txt size={12} color={tone === 'success' ? c.success : c.secondary} style={{ marginTop: 6 }}>
          {text}
        </Txt>
      ) : null}
    </View>
  );
}

export function Hint({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const { c } = useTheme();
  return (
    <Txt size={12} color={c.secondary} style={[{ marginTop: 18 }, style]}>
      {children}
    </Txt>
  );
}

export function EmptyState({ icon, tone = 'primary', title, text }: { icon: IconName; tone?: Tone; title: string; text: string }) {
  const { c } = useTheme();
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 34, paddingHorizontal: 24 }}>
      <IconBox name={icon} tone={tone} size={64} />
      <Txt size={19} weight="bold" center style={{ marginTop: 22 }}>
        {title}
      </Txt>
      <Txt size={13} color={c.secondary} center style={{ marginTop: 10 }}>
        {text}
      </Txt>
    </Card>
  );
}

/* ---------- Поля ввода ---------- */

export function Label({ children }: { children: string }) {
  const { c } = useTheme();
  return (
    <Txt size={12} weight="bold" color={c.secondary} upper style={{ marginTop: 20, marginBottom: 10 }}>
      {children}
    </Txt>
  );
}

export function Input(props: TextInputProps & { icon?: IconName; onClear?: () => void; rightIcon?: IconName }) {
  const { c, fs } = useTheme();
  const { icon, onClear, rightIcon, style, ...rest } = props;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: rest.multiline ? 'flex-start' : 'center',
        backgroundColor: c.surface,
        borderRadius: 16,
        borderWidth: c.borderWidth,
        borderColor: c.border,
        paddingHorizontal: 16,
        minHeight: 52,
        gap: 10,
      }}
    >
      {icon ? <Feather name={icon} size={20} color={c.secondary} /> : null}
      <TextInput
        placeholderTextColor={c.secondary}
        {...rest}
        style={[
          {
            flex: 1,
            fontFamily: fonts.regular,
            fontSize: fs(14),
            color: c.text,
            paddingVertical: 14,
            minHeight: rest.multiline ? 140 : undefined,
            textAlignVertical: rest.multiline ? 'top' : 'center',
          },
          style,
        ]}
      />
      {onClear && rest.value ? (
        <Pressable onPress={onClear} hitSlop={12} accessibilityLabel="Очистить">
          <Feather name="x" size={18} color={c.secondary} />
        </Pressable>
      ) : null}
      {rightIcon ? <Feather name={rightIcon} size={18} color={c.secondary} /> : null}
    </View>
  );
}

/** Поле-список: по нажатию открывает выбор варианта. */
export function Select({
  value,
  placeholder,
  options,
  onChange,
  title,
  leading,
  hint,
  icon,
  style,
}: {
  value?: string;
  placeholder?: string;
  options: string[];
  onChange: (v: string) => void;
  title?: string;
  leading?: ReactNode;
  hint?: string;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title ?? placeholder}
        onPress={() => setOpen(true)}
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: c.surface,
            borderRadius: 16,
            borderWidth: c.borderWidth,
            borderColor: c.border,
            paddingHorizontal: 16,
            minHeight: 52,
            paddingVertical: hint ? 12 : 0,
            gap: 12,
          },
          style,
        ]}
      >
        {leading}
        <View style={{ flex: 1 }}>
          <Txt size={value && hint ? 16 : 14} weight={value && hint ? 'bold' : 'medium'} color={value ? c.text : c.secondary}>
            {value ?? placeholder}
          </Txt>
          {hint ? (
            <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
              {hint}
            </Txt>
          ) : null}
        </View>
        <Feather name={icon ?? 'chevron-down'} size={18} color={c.secondary} />
      </Pressable>
      <Sheet visible={open} onClose={() => setOpen(false)} title={title ?? placeholder ?? 'Выберите'}>
        {options.map((o) => (
          <Pressable
            key={o}
            accessibilityRole="radio"
            accessibilityState={{ checked: o === value }}
            onPress={() => {
              onChange(o);
              setOpen(false);
            }}
            style={{ paddingVertical: 15, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: c.border }}
          >
            <Txt size={15} weight={o === value ? 'semibold' : 'regular'} style={{ flex: 1 }}>
              {o}
            </Txt>
            {o === value ? <Feather name="check" size={18} color={c.primary} /> : null}
          </Pressable>
        ))}
      </Sheet>
    </>
  );
}

export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { tablet } = useLayout();
  // Телефон — шторка снизу; планшет и десктоп — окно по центру.
  return (
    <Modal visible={visible} transparent animationType={tablet ? 'fade' : 'slide'} onRequestClose={onClose}>
      <View style={{ flex: 1 }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: c.overlay }]} onPress={onClose} accessibilityLabel="Закрыть" />
        <View
          pointerEvents="box-none"
          style={{ flex: 1, width: '100%', maxWidth: tablet ? 520 : undefined, alignSelf: 'center', justifyContent: tablet ? 'center' : 'flex-end', padding: tablet ? 24 : 0 }}
        >
          <View
            style={{
              backgroundColor: c.surface,
              borderRadius: tablet ? 24 : 0,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 24,
              paddingBottom: tablet ? 24 : 24 + insets.bottom,
              borderWidth: c.borderWidth,
              borderColor: c.border,
              maxHeight: tablet ? '80%' : '70%',
            }}
          >
            <Txt size={18} weight="bold" style={{ marginBottom: 10 }}>
              {title}
            </Txt>
            <ScrollView>{children}</ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/** Модальное окно подтверждения (выход, удаление, напоминание). */
export function Dialog({
  visible,
  onClose,
  title,
  text,
  icon,
  primary,
  secondary,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  text: string;
  icon?: ReactNode;
  primary: { title: string; onPress: () => void; variant?: 'primary' | 'danger' };
  secondary: { title: string; onPress: () => void };
}) {
  const { c } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: c.overlay }]} onPress={onClose} />
      <View style={{ flex: 1, width: '100%', maxWidth: 460, alignSelf: 'center', justifyContent: 'center', padding: 24 }} pointerEvents="box-none">
        <View style={{ backgroundColor: c.surface, borderRadius: 24, padding: 20, borderWidth: c.borderWidth, borderColor: c.border }}>
          {icon ? <View style={{ marginBottom: 16 }}>{icon}</View> : null}
          <Txt size={20} weight="bold">
            {title}
          </Txt>
          <Txt size={13} color={c.secondary} style={{ marginTop: 10 }}>
            {text}
          </Txt>
          <Button title={primary.title} variant={primary.variant ?? 'primary'} onPress={primary.onPress} style={{ marginTop: 22 }} />
          <Button title={secondary.title} variant="secondary" onPress={secondary.onPress} style={{ marginTop: 12 }} />
        </View>
      </View>
    </Modal>
  );
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const { c, highContrast } = useTheme();
  return (
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ false: c.track, true: c.primary }}
      thumbColor={highContrast && value ? '#000' : '#fff'}
      ios_backgroundColor={c.track}
    />
  );
}

export function Checkbox({ checked }: { checked: boolean }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: checked ? 0 : 1.5,
        borderColor: c.secondary,
        backgroundColor: checked ? c.primary : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {checked ? <Feather name="check" size={15} color={c.onPrimary} /> : null}
    </View>
  );
}

export function Radio({ checked }: { checked: boolean }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: checked ? 6 : 1.5,
        borderColor: checked ? c.primary : c.track,
        backgroundColor: checked ? c.onPrimary : 'transparent',
      }}
    />
  );
}

export function CheckRow({ label, checked, onPress, last }: { label: string; checked: boolean; onPress: () => void; last?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.border }}
    >
      <Checkbox checked={checked} />
      <Txt size={14} style={{ flex: 1 }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Две равные кнопки-варианта (15 / 30 минут, 1 / 2 часа). */
export function OptionPair<T extends string | number>({
  options,
  value,
  onChange,
  disabled,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  disabled?: T[];
}) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      {options.map((o) => {
        const active = o.value === value;
        const off = disabled?.includes(o.value);
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active, disabled: off }}
            disabled={off}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1,
              height: 50,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: active ? c.primary : c.surface,
              borderWidth: active ? 0 : c.borderWidth,
              borderColor: c.border,
              opacity: off ? 0.5 : 1,
            }}
          >
            <Txt size={14} weight={active ? 'semibold' : 'regular'} color={active ? c.onPrimary : c.secondary}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Gap({ h = 12 }: { h?: number }) {
  return <View style={{ height: h }} />;
}
