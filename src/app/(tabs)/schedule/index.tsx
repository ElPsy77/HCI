import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Fragment, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { TimelineClass } from '../../../components/domain';
import { Card, Header, Hint, Screen, SectionTitle, Segmented, Select, Txt } from '../../../components/ui';
import { classesByDay, ClassKind, groups, today, weekdayName, weekDays } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const fmtGap = (m: number) => `${Math.floor(m / 60) ? `${Math.floor(m / 60)} ч ` : ''}${m % 60} мин`;

function DayStrip({ value, onChange }: { value: number; onChange: (d: number) => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 }}>
      {weekDays.map((d) => {
        const active = d.day === value;
        return (
          <Pressable
            key={d.day}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${weekdayName(d.short)}, ${d.label}`}
            onPress={() => onChange(d.day)}
            style={{ width: 42, height: 54, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? c.primary : 'transparent' }}
          >
            <Txt size={10} weight="semibold" color={active ? c.onPrimary : c.secondary}>
              {d.short}
            </Txt>
            <Txt size={17} weight="semibold" color={active ? c.onPrimary : c.text} style={{ marginTop: 2 }}>
              {d.day}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function Schedule() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ kinds?: string }>();
  const { group, setGroup } = useStore();
  const [mode, setMode] = useState<'day' | 'week'>('day');
  const [day, setDay] = useState(today.day);

  const kinds = params.kinds ? (params.kinds.split(',') as ClassKind[]) : null;
  const list = useMemo(
    () => (classesByDay[day] ?? []).filter((x) => !kinds || kinds.includes(x.kind) || (x.kind === 'seminar' && kinds.includes('practice'))),
    [day, kinds],
  );
  const dayInfo = weekDays.find((d) => d.day === day)!;

  return (
    <Screen>
      <Header
        back={false}
        title="Расписание"
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Фильтры"
            onPress={() => router.push('/schedule/filters')}
            style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: c.surface, borderWidth: c.borderWidth, borderColor: c.border, alignItems: 'center', justifyContent: 'center' }}
          >
            <Feather name="sliders" size={20} color={c.text} />
            {kinds ? <View style={{ position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: c.primary }} /> : null}
          </Pressable>
        }
        below={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
            <Txt size={12} color={c.secondary}>
              Группа
            </Txt>
            <Select value={group} title="Группа" options={groups.map((g) => g.id)} onChange={setGroup} style={{ minHeight: 36, borderRadius: 10, paddingHorizontal: 12, minWidth: 120 }} />
          </View>
        }
      />

      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'day', label: 'День' },
          { value: 'week', label: 'Неделя' },
        ]}
      />

      {mode === 'day' ? (
        <>
          <DayStrip value={day} onChange={setDay} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 14 }}>
            <Txt size={18} weight="bold">
              {weekdayName(dayInfo.short)}, {dayInfo.label}
            </Txt>
            <Txt size={12} color={c.secondary}>
              {list.length ? `${list.length} ${list.length === 1 ? 'занятие' : list.length < 5 ? 'занятия' : 'занятий'}` : 'Нет занятий'}
            </Txt>
          </View>

          {list.length === 0 ? (
            <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
              <Txt size={16} weight="semibold">
                {kinds ? 'Нет занятий по фильтрам' : 'Выходной'}
              </Txt>
              <Txt size={13} color={c.secondary} style={{ marginTop: 6 }}>
                {kinds ? 'Измените фильтры, чтобы увидеть занятия.' : 'В этот день занятий нет.'}
              </Txt>
            </Card>
          ) : (
            <View>
              {/* вертикальная линия шкалы */}
              <View style={{ position: 'absolute', left: 48, top: 8, bottom: 8, width: 2, backgroundColor: c.track }} />
              {list.map((item, i) => {
                const prev = list[i - 1];
                const gap = prev ? toMin(item.start) - toMin(prev.end) : 0;
                return (
                  <Fragment key={item.id}>
                    {gap >= 30 ? (
                      <View style={{ marginLeft: 68, marginBottom: 12 }}>
                        <Card tone="success" onPress={() => router.push('/schedule/gap')} style={{ paddingVertical: 12 }} accessibilityLabel="Свободное окно">
                          <Txt size={11} weight="bold" color={c.success} upper>
                            Свободное окно
                          </Txt>
                          <Txt size={13} weight="semibold" color={c.success} style={{ marginTop: 4 }}>
                            {prev.end} – {item.start} • {fmtGap(gap)}
                          </Txt>
                        </Card>
                      </View>
                    ) : null}
                    <View style={{ flexDirection: 'row', marginBottom: 12 }}>
                      <View style={{ width: 68, flexDirection: 'row', paddingTop: 2 }}>
                        <Txt size={13} weight="semibold" style={{ width: 42 }}>
                          {item.start}
                        </Txt>
                        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: i === 0 && day === today.day ? c.primary : c.secondary, marginTop: 4, marginLeft: 2 }} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <TimelineClass item={item} first={i === 0} />
                      </View>
                    </View>
                  </Fragment>
                );
              })}
            </View>
          )}
          <Hint style={{ textAlign: 'center' }}>Время указано по Алматы</Hint>
        </>
      ) : (
        <>
          <SectionTitle title="Неделя" right="13–19 октября" />
          {weekDays.slice(0, 6).map((d) => {
            const active = d.day === today.day;
            return (
              <Card
                key={d.day}
                onPress={() => {
                  setDay(d.day);
                  setMode('day');
                }}
                tone={active ? 'soft' : undefined}
                style={{ marginBottom: 10 }}
                accessibilityLabel={`${weekdayName(d.short)}, ${d.label}`}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <Txt size={14} weight="semibold" color={active ? c.primary : c.text}>
                      {d.short} • {d.label}
                    </Txt>
                    <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                      {d.count ? `${d.count} ${d.count === 1 ? 'занятие' : 'занятия'} • ${d.range}` : 'Занятий нет'}
                    </Txt>
                  </View>
                  <Feather name="chevron-right" size={18} color={c.secondary} />
                </View>
              </Card>
            );
          })}
          <Hint>Время указано по Алматы</Hint>
        </>
      )}
    </Screen>
  );
}
