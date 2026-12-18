import { router, useLocalSearchParams } from 'expo-router';
import { Fragment, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { TimelineClass } from '../../../components/domain';
import { IconButton } from '../../../components/IconButton';
import { Button, Card, Dialog, Header, Hint, Screen, SectionTitle, Segmented, Txt, Grid } from '../../../components/ui';
import { ClassKind, lessonsOn } from '../../../data/model';
import { addDays, ago, dayMonth, dayMonthShort, plural, sameDay, toMin, WEEKDAYS_FULL, WEEKDAYS_SHORT, weekdayOf, mondayOf, nowMin } from '../../../lib/time';
import { findGroup, useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

const fmtGap = (m: number) => `${Math.floor(m / 60) ? `${Math.floor(m / 60)} ч ` : ''}${m % 60 ? `${m % 60} мин` : ''}`.trim();

function DayStrip({ days, value, onChange, now }: { days: Date[]; value: Date; onChange: (d: Date) => void; now: Date }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
      {days.map((d) => {
        const active = sameDay(d, value);
        const today = sameDay(d, now);
        return (
          <Pressable
            key={d.getTime()}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${WEEKDAYS_FULL[weekdayOf(d) - 1]}, ${dayMonth(d)}`}
            onPress={() => onChange(d)}
            style={{
              width: 42,
              height: 54,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: active ? c.primary : 'transparent',
              borderWidth: today && !active ? 1.5 : 0,
              borderColor: c.primary,
            }}
          >
            <Txt size={10} weight="semibold" color={active ? c.onPrimary : c.secondary}>
              {WEEKDAYS_SHORT[weekdayOf(d) - 1]}
            </Txt>
            <Txt size={17} weight="semibold" color={active ? c.onPrimary : c.text} style={{ marginTop: 2 }}>
              {d.getDate()}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function Schedule() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ kinds?: string; teacher?: string }>();
  const { lessons, now, profile, groupSchedules, scheduleImportedAt, importGroupSchedule } = useStore();
  const [askImport, setAskImport] = useState(false);
  const published = profile ? findGroup(groupSchedules, profile.group) : undefined;
  const hasUpdate = !!published?.publishedAt && published.lessons.length > 0 && (!scheduleImportedAt || published.publishedAt > scheduleImportedAt);
  const [mode, setMode] = useState<'day' | 'week'>('day');
  const [day, setDay] = useState(() => new Date(now));

  const monday = mondayOf(day);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const kinds = params.kinds ? (params.kinds.split(',') as ClassKind[]) : null;
  const teacher = params.teacher || null;
  const filtered = useMemo(
    () => lessons.filter((x) => (!kinds || kinds.includes(x.kind)) && (!teacher || x.teacher === teacher)),
    [lessons, kinds, teacher],
  );
  const list = lessonsOn(filtered, day);
  const isToday = sameDay(day, now);
  const weekLabel = `${dayMonthShort(days[0])} – ${dayMonthShort(days[6])}`;
  const shiftWeek = (n: number) => setDay(addDays(day, n * 7));

  return (
    <Screen>
      <Header
        back={false}
        title="Расписание"
        subtitle={profile?.group ? `Группа ${profile.group}` : undefined}
        right={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <IconButton icon="sliders" label="Фильтры" dot={!!kinds || !!teacher} onPress={() => router.push('/schedule/filters')} />
            <IconButton icon="plus" label="Добавить занятие" onPress={() => router.push(`/schedule/edit?weekday=${weekdayOf(day)}`)} />
          </View>
        }
      />

      {hasUpdate ? (
        <Card tone="success" style={{ padding: 18, marginBottom: 16 }}>
          <Txt size={16} weight="bold">
            Деканат опубликовал расписание {profile?.group}
          </Txt>
          <Txt size={13} color={c.secondary} style={{ marginTop: 6 }}>
            {published!.lessons.length} {plural(published!.lessons.length, ['занятие', 'занятия', 'занятий'])} в неделю • обновлено {ago(new Date(published!.publishedAt!), now)}
          </Txt>
          <Button title="Загрузить расписание группы" icon="download" style={{ marginTop: 14 }} onPress={() => (lessons.length ? setAskImport(true) : importGroupSchedule())} />
        </Card>
      ) : null}

      {lessons.length === 0 && !hasUpdate ? (
        <Card tone="soft" style={{ padding: 18, marginBottom: 16 }}>
          <Txt size={16} weight="bold">
            Расписание пока пустое
          </Txt>
          <Txt size={13} color={c.secondary} style={{ marginTop: 6 }}>
            Внесите свои пары один раз — они будут повторяться каждую неделю. Приложение напомнит о начале занятия и покажет окна между парами.
          </Txt>
          <Button title="Добавить первую пару" icon="plus" style={{ marginTop: 14 }} onPress={() => router.push('/schedule/edit?weekday=1')} />
        </Card>
      ) : null}

      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'day', label: 'День' },
          { value: 'week', label: 'Неделя' },
        ]}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16 }}>
        <IconButton icon="chevron-left" label="Предыдущая неделя" onPress={() => shiftWeek(-1)} />
        <Pressable accessibilityRole="button" accessibilityLabel="К сегодняшнему дню" onPress={() => setDay(new Date(now))} style={{ flex: 1, alignItems: 'center' }}>
          <Txt size={14} weight="semibold">
            {weekLabel}
          </Txt>
          {!days.some((d) => sameDay(d, now)) ? (
            <Txt size={12} color={c.primary} style={{ marginTop: 2 }}>
              Вернуться к сегодня
            </Txt>
          ) : null}
        </Pressable>
        <IconButton icon="chevron-right" label="Следующая неделя" onPress={() => shiftWeek(1)} />
      </View>

      {mode === 'day' ? (
        <>
          <DayStrip days={days} value={day} onChange={setDay} now={now} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 14 }}>
            <Txt size={18} weight="bold">
              {WEEKDAYS_FULL[weekdayOf(day) - 1]}, {dayMonth(day)}
            </Txt>
            <Txt size={12} color={c.secondary}>
              {list.length ? `${list.length} ${plural(list.length, ['занятие', 'занятия', 'занятий'])}` : 'Нет занятий'}
            </Txt>
          </View>

          {list.length === 0 ? (
            <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
              <Txt size={16} weight="semibold">
                {kinds || teacher ? 'Нет занятий по фильтрам' : 'Свободный день'}
              </Txt>
              <Txt size={13} color={c.secondary} style={{ marginTop: 6, textAlign: 'center' }}>
                {kinds || teacher ? 'Измените фильтры, чтобы увидеть занятия.' : 'В этот день пар нет. Нажмите «+», чтобы добавить.'}
              </Txt>
            </Card>
          ) : (
            <View>
              <View style={{ position: 'absolute', left: 48, top: 8, bottom: 8, width: 2, backgroundColor: c.track }} />
              {list.map((item, i) => {
                const prev = list[i - 1];
                const gap = prev ? toMin(item.start) - toMin(prev.end) : 0;
                const live = isToday && toMin(item.start) <= nowMin(now) && nowMin(now) < toMin(item.end);
                const nextUp = isToday && !live && toMin(item.start) > nowMin(now) && !list.some((x) => toMin(x.start) > nowMin(now) && toMin(x.start) < toMin(item.start));
                return (
                  <Fragment key={item.id}>
                    {gap >= 40 ? (
                      <View style={{ marginLeft: 68, marginBottom: 12 }}>
                        <Card
                          tone="success"
                          onPress={() => router.push(`/schedule/gap?date=${day.toISOString()}&from=${prev.end}&to=${item.start}`)}
                          style={{ paddingVertical: 12 }}
                          accessibilityLabel="Свободное окно"
                        >
                          <Txt size={11} weight="bold" color={c.success} upper>
                            Окно • найти где посидеть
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
                        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: live || nextUp ? c.primary : c.secondary, marginTop: 4, marginLeft: 2 }} />
                      </View>
                      <View style={{ flex: 1 }}>
                        {live ? (
                          <Txt size={11} weight="bold" color={c.primary} upper style={{ marginBottom: 6 }}>
                            Идёт сейчас
                          </Txt>
                        ) : null}
                        <TimelineClass item={item} first={live || nextUp} />
                      </View>
                    </View>
                  </Fragment>
                );
              })}
            </View>
          )}
          <Hint style={{ textAlign: 'center' }}>Пары повторяются каждую неделю. Время — по часам телефона.</Hint>
        </>
      ) : (
        <>
          <SectionTitle title="Неделя" right={weekLabel} />
          <Grid min={260} max={2}>
          {days.map((d) => {
            const ls = lessonsOn(filtered, d);
            const today = sameDay(d, now);
            return (
              <Card
                key={d.getTime()}
                onPress={() => {
                  setDay(d);
                  setMode('day');
                }}
                tone={today ? 'soft' : undefined}
                style={{ marginBottom: 10 }}
                accessibilityLabel={`${WEEKDAYS_FULL[weekdayOf(d) - 1]}, ${dayMonth(d)}`}
              >
                <Txt size={14} weight="semibold" color={today ? c.primary : c.text}>
                  {WEEKDAYS_SHORT[weekdayOf(d) - 1]} • {dayMonth(d)}
                  {today ? ' • сегодня' : ''}
                </Txt>
                <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                  {ls.length ? `${ls.length} ${plural(ls.length, ['занятие', 'занятия', 'занятий'])} • ${ls[0].start}–${ls[ls.length - 1].end}` : 'Занятий нет'}
                </Txt>
                {ls.length ? (
                  <Txt size={12} color={c.secondary} style={{ marginTop: 4 }} numberOfLines={1}>
                    {ls.map((l) => l.title).join(' · ')}
                  </Txt>
                ) : null}
              </Card>
            );
          })}
          </Grid>
        </>
      )}
      <Dialog
        visible={askImport}
        onClose={() => setAskImport(false)}
        title="Заменить расписание?"
        text="Ваши текущие пары заменятся расписанием, которое опубликовал деканат. Дедлайны и брони останутся."
        primary={{
          title: 'Заменить',
          onPress: () => {
            setAskImport(false);
            importGroupSchedule();
          },
        }}
        secondary={{ title: 'Отмена', onPress: () => setAskImport(false) }}
      />
    </Screen>
  );
}
