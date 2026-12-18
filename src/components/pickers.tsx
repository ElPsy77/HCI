import { ScrollView, View } from 'react-native';
import { addDays, dayMonthShort, relDay, startOfDay, WEEKDAYS_SHORT, weekdayOf } from '../lib/time';
import { useTheme } from '../theme/theme';
import { Chip, Input, Txt } from './ui';

/** Горизонтальная лента дней: от `from` на `days` дней вперёд. */
export function DayPicker({ value, onChange, days = 14, from = new Date() }: { value: Date; onChange: (d: Date) => void; days?: number; from?: Date }) {
  const { c } = useTheme();
  const base = startOfDay(from);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
      {Array.from({ length: days }, (_, i) => addDays(base, i)).map((d) => {
        const active = startOfDay(value).getTime() === d.getTime();
        const rel = relDay(d, from);
        return (
          <View key={d.getTime()}>
            <Chip label={rel === 'Сегодня' || rel === 'Завтра' ? rel : `${WEEKDAYS_SHORT[weekdayOf(d) - 1]}, ${dayMonthShort(d)}`} active={active} onPress={() => onChange(d)} />
          </View>
        );
      })}
      <Txt size={1} color={c.bg}>
        {' '}
      </Txt>
    </ScrollView>
  );
}

/** Быстрый выбор времени чипами. */
export function TimeChips({ value, onChange, options }: { value: string; onChange: (t: string) => void; options: string[] }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
      {options.map((t) => (
        <Chip key={t} label={t} active={t === value} onPress={() => onChange(t)} />
      ))}
    </ScrollView>
  );
}

export const isTime = (t: string) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(t.trim());
export const normTime = (t: string) => {
  const [h, m] = t.trim().split(':');
  return `${h.padStart(2, '0')}:${m}`;
};

/** Поле ввода времени ЧЧ:ММ с подсказкой об ошибке. */
export function TimeInput({ value, onChange, placeholder = '10:00' }: { value: string; onChange: (t: string) => void; placeholder?: string }) {
  const { c } = useTheme();
  const bad = value.length > 0 && !isTime(value);
  return (
    <View style={{ flex: 1 }}>
      <Input
        value={value}
        onChangeText={(t) => onChange(t.replace(/[^\d:]/g, '').slice(0, 5))}
        placeholder={placeholder}
        keyboardType="numbers-and-punctuation"
        maxLength={5}
        accessibilityLabel="Время"
      />
      {bad ? (
        <Txt size={12} color={c.danger} style={{ marginTop: 4 }}>
          Формат ЧЧ:ММ
        </Txt>
      ) : null}
    </View>
  );
}
