import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button, Card, Dialog, EmptyState, Header, InfoTable, Screen, SectionTitle, Txt } from '../../../../components/ui';
import { BUILDING, isKnownRoom, kindLabel } from '../../../../data/model';
import { addDays, at, fullDate, inTime, nowMin, relDay, startOfDay, toMin, WEEKDAYS_FULL, weekdayOf } from '../../../../lib/time';
import { useStore } from '../../../../state/store';
import { useTheme } from '../../../../theme/theme';

export default function ClassCard() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lessons, now, deleteLesson, tasks } = useStore();
  const [askDelete, setAskDelete] = useState(false);
  const item = lessons.find((l) => l.id === id);

  if (!item) {
    return (
      <Screen>
        <Header title="Занятие" />
        <EmptyState icon="calendar" title="Занятие не найдено" text="Возможно, его удалили из расписания." />
        <Button title="К расписанию" style={{ marginTop: 20 }} onPress={() => router.navigate('/schedule')} />
      </Screen>
    );
  }

  // Ближайшая дата этого занятия.
  const today = weekdayOf(now);
  let offset = (item.weekday - today + 7) % 7;
  if (offset === 0 && toMin(item.end) <= nowMin(now)) offset = 7;
  const date = addDays(startOfDay(now), offset);
  const startAt = at(date, item.start);
  const ongoing = offset === 0 && toMin(item.start) <= nowMin(now);
  const minsTo = Math.round((startAt.getTime() - now.getTime()) / 60000);
  const related = tasks.filter((t) => !t.done && t.subject === item.title);

  return (
    <Screen>
      <Header title="Карточка пары" subtitle={`Каждый ${WEEKDAYS_FULL[item.weekday - 1].toLowerCase()}`} />
      <Card tone="primary" style={{ padding: 18 }}>
        <Txt size={11} weight="bold" color={c.onPrimaryMuted} upper>
          {kindLabel[item.kind]} • {relDay(date, now).toLowerCase()}
        </Txt>
        <Txt size={22} weight="bold" color={c.onPrimary} style={{ marginTop: 8 }}>
          {item.title}
        </Txt>
        <Txt size={15} weight="semibold" color={c.onPrimary} style={{ marginTop: 6 }}>
          {item.start} – {item.end}
        </Txt>
        <Txt size={12} color={c.onPrimaryMuted} style={{ marginTop: 18 }}>
          {ongoing ? 'Идёт сейчас' : minsTo < 24 * 60 ? `Начало ${inTime(minsTo)}` : `Следующее: ${fullDate(date)}`}
        </Txt>
      </Card>
      <SectionTitle title="Сведения" />
      <InfoTable
        rows={[
          { label: 'Преподаватель', value: item.teacher || '—' },
          { label: 'Тип занятия', value: kindLabel[item.kind] },
          { label: 'Аудитория', value: item.roomId },
          { label: 'Корпус', value: BUILDING },
        ]}
      />
      {related.length ? (
        <>
          <SectionTitle title="Дедлайны по предмету" />
          {related.map((t) => (
            <Card key={t.id} onPress={() => router.push(`/tasks/${t.id}`)} style={{ marginBottom: 10 }}>
              <Txt size={14} weight="semibold">
                {t.title}
              </Txt>
            </Card>
          ))}
        </>
      ) : null}
      {isKnownRoom(item.roomId) ? (
        <Button title="Построить маршрут" style={{ marginTop: 28 }} onPress={() => router.push(`/map/route?to=${item.roomId}`)} />
      ) : null}
      <Button title="Изменить" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push(`/schedule/edit?id=${item.id}`)} />
      <Button title="Удалить из расписания" variant="secondary" style={{ marginTop: 12 }} onPress={() => setAskDelete(true)} />
      <Dialog
        visible={askDelete}
        onClose={() => setAskDelete(false)}
        title="Удалить занятие?"
        text={`«${item.title}» пропадёт из расписания на всех неделях.`}
        primary={{
          title: 'Удалить',
          variant: 'danger',
          onPress: () => {
            setAskDelete(false);
            deleteLesson(item.id);
            router.navigate('/schedule');
          },
        }}
        secondary={{ title: 'Отмена', onPress: () => setAskDelete(false) }}
      />
    </Screen>
  );
}
