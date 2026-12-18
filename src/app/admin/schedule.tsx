import { useState } from 'react';
import { View } from 'react-native';
import { Empty, Panel, Split } from '../../components/admin/parts';
import { isTime, normTime, TimeInput } from '../../components/pickers';
import { Badge, Button, Chip, Header, Input, Label, Screen, Txt } from '../../components/ui';
import { ClassKind, isKnownRoom, kindLabel, Lesson, lessonsOnWeekday } from '../../data/model';
import { ago, fromMin, toMin, WEEKDAYS_FULL, WEEKDAYS_SHORT } from '../../lib/time';
import { useStore } from '../../state/store';
import { useTheme } from '../../theme/theme';

const kinds: ClassKind[] = ['lecture', 'practice', 'lab', 'seminar'];

export default function AdminSchedule() {
  const { c } = useTheme();
  const { groupSchedules, saveGroupLesson, deleteGroupLesson, setGroupLessons, publishGroupSchedule, profile, lessons, now } = useStore();
  const known = Array.from(new Set([...Object.keys(groupSchedules), ...(profile?.group ? [profile.group] : [])]));
  const [group, setGroup] = useState(known[0] ?? 'SE-2201');
  const [newGroup, setNewGroup] = useState('');
  const sched = groupSchedules[group];
  const list = sched?.lessons ?? [];
  const dirty = !!sched && (!sched.publishedAt || (sched.updatedAt ?? '') > sched.publishedAt);

  const [editId, setEditId] = useState<string>();
  const [wd, setWd] = useState(1);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<ClassKind>('lecture');
  const [teacher, setTeacher] = useState('');
  const [room, setRoom] = useState('');
  const timesOk = isTime(start) && isTime(end) && toMin(normTime(end)) > toMin(normTime(start));
  const ok = title.trim() && room.trim() && timesOk;

  const reset = () => {
    setEditId(undefined);
    setStart('');
    setEnd('');
    setTitle('');
    setTeacher('');
    setRoom('');
  };
  const edit = (l: Lesson) => {
    setEditId(l.id);
    setWd(l.weekday);
    setStart(l.start);
    setEnd(l.end);
    setTitle(l.title);
    setKind(l.kind);
    setTeacher(l.teacher);
    setRoom(l.roomId);
  };

  return (
    <Screen wide>
      <Header back={false} title="Расписание групп" subtitle="Студенты загружают опубликованное расписание в одно касание" />
      <Label>Группа</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        {Array.from(new Set([...known, group])).map((g) => (
          <Chip
            key={g}
            label={g}
            active={g === group}
            onPress={() => {
              setGroup(g);
              reset();
            }}
          />
        ))}
        <View style={{ width: 200 }}>
          <Input value={newGroup} onChangeText={setNewGroup} placeholder="Новая группа" autoCapitalize="characters" onSubmitEditing={() => newGroup.trim() && (setGroup(newGroup.trim().toUpperCase()), setNewGroup(''))} />
        </View>
        {newGroup.trim() ? (
          <Button
            small
            title="Добавить"
            onPress={() => {
              setGroup(newGroup.trim().toUpperCase());
              setNewGroup('');
            }}
          />
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 18, marginBottom: 18 }}>
        {sched?.publishedAt ? <Badge label={dirty ? 'Есть неопубликованные изменения' : `Опубликовано ${ago(new Date(sched.publishedAt), now)}`} tone={dirty ? 'warning' : 'success'} /> : <Badge label="Не опубликовано" tone="neutral" />}
        <View style={{ flex: 1 }} />
        {lessons.length && !list.length ? <Button small variant="secondary" title="Скопировать из приложения студента" onPress={() => setGroupLessons(group, lessons)} /> : null}
        <Button small title="Опубликовать для студентов" icon="send" disabled={!list.length || !dirty} onPress={() => publishGroupSchedule(group)} />
      </View>

      <Split
        left={
          <Panel title={`Неделя ${group} • ${list.length} занятий`}>
            {list.length ? (
              [1, 2, 3, 4, 5, 6, 7]
                .filter((d) => lessonsOnWeekday(list, d).length)
                .map((d) => (
                  <View key={d} style={{ paddingVertical: 10, borderTopWidth: d === 1 ? 0 : 1, borderTopColor: c.border }}>
                    <Txt size={12} weight="bold" color={c.secondary} upper>
                      {WEEKDAYS_FULL[d - 1]}
                    </Txt>
                    {lessonsOnWeekday(list, d).map((l) => (
                      <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}>
                        <Txt size={13} weight="semibold" style={{ width: 92 }}>
                          {l.start}–{l.end}
                        </Txt>
                        <View style={{ flex: 1 }}>
                          <Txt size={14} weight="medium" numberOfLines={1}>
                            {l.title}
                          </Txt>
                          <Txt size={11} color={c.secondary} numberOfLines={1}>
                            {kindLabel[l.kind]} • ауд. {l.roomId}
                            {l.teacher ? ` • ${l.teacher}` : ''}
                          </Txt>
                        </View>
                        <Button small variant="soft" title="Изм." onPress={() => edit(l)} />
                        <Button small variant="secondary" title="✕" onPress={() => deleteGroupLesson(group, l.id)} />
                      </View>
                    ))}
                  </View>
                ))
            ) : (
              <Empty text="Занятий нет. Добавьте их справа или скопируйте из приложения студента." />
            )}
          </Panel>
        }
        right={
          <Panel title={editId ? 'Изменить занятие' : 'Добавить занятие'}>
            <Label>День</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {WEEKDAYS_SHORT.map((d, i) => (
                <Chip key={d} label={d} active={wd === i + 1} onPress={() => setWd(i + 1)} />
              ))}
            </View>
            <Label>Время</Label>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TimeInput
                value={start}
                onChange={(t) => {
                  setStart(t);
                  if (isTime(t) && !end) setEnd(fromMin(toMin(normTime(t)) + 50));
                }}
                placeholder="Начало"
              />
              <TimeInput value={end} onChange={setEnd} placeholder="Конец" />
            </View>
            <Label>Предмет</Label>
            <Input value={title} onChangeText={setTitle} placeholder="Например, Базы данных" />
            <Label>Тип</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {kinds.map((k) => (
                <Chip key={k} label={kindLabel[k]} active={kind === k} onPress={() => setKind(k)} />
              ))}
            </View>
            <Label>Аудитория</Label>
            <Input value={room} onChangeText={setRoom} placeholder="Например, 309" />
            {room.trim() && !isKnownRoom(room.trim()) ? (
              <Txt size={12} color={c.warning} style={{ marginTop: 4 }}>
                Нет на плане главного корпуса
              </Txt>
            ) : null}
            <Label>Преподаватель</Label>
            <Input value={teacher} onChangeText={setTeacher} placeholder="ФИО" />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
              <Button
                title={editId ? 'Сохранить' : 'Добавить'}
                disabled={!ok}
                style={{ flex: 1 }}
                onPress={() => {
                  saveGroupLesson(group, { id: editId, weekday: wd, start: normTime(start), end: normTime(end), title: title.trim(), kind, teacher: teacher.trim(), roomId: room.trim() });
                  reset();
                }}
              />
              {editId ? <Button title="Отмена" variant="secondary" onPress={reset} /> : null}
            </View>
          </Panel>
        }
      />
    </Screen>
  );
}
