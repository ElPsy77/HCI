import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button, Card, CheckRow, Header, Label, Screen, Select } from '../../../components/ui';
import { ClassKind, kindLabel } from '../../../data/model';
import { useStore } from '../../../state/store';

const all: ClassKind[] = ['lecture', 'practice', 'lab', 'seminar'];
const ALL_T = 'Все преподаватели';

export default function Filters() {
  const params = useLocalSearchParams<{ kinds?: string; teacher?: string }>();
  const { lessons } = useStore();
  const teachers = Array.from(new Set(lessons.map((l) => l.teacher).filter(Boolean)));
  const [teacher, setTeacher] = useState(params.teacher || ALL_T);
  const [kinds, setKinds] = useState<ClassKind[]>(all);
  const toggle = (k: ClassKind) => setKinds((ks) => (ks.includes(k) ? ks.filter((x) => x !== k) : [...ks, k]));

  return (
    <Screen narrow>
      <Header title="Фильтры" subtitle="Что показывать в расписании" />
      <Label>Преподаватель</Label>
      <Select value={teacher} title="Преподаватель" options={[ALL_T, ...teachers]} onChange={setTeacher} />
      <Label>Тип занятия</Label>
      <Card style={{ paddingVertical: 2 }}>
        {all.map((k, i) => (
          <CheckRow key={k} label={kindLabel[k]} checked={kinds.includes(k)} onPress={() => toggle(k)} last={i === all.length - 1} />
        ))}
      </Card>
      <Button
        title="Показать занятия"
        style={{ marginTop: 32 }}
        onPress={() =>
          router.navigate({
            pathname: '/schedule',
            params: { kinds: kinds.length === all.length ? '' : kinds.join(',') || 'none', teacher: teacher === ALL_T ? '' : teacher },
          })
        }
      />
      <Button
        title="Сбросить фильтры"
        variant="secondary"
        style={{ marginTop: 12 }}
        onPress={() => {
          setTeacher(ALL_T);
          setKinds(all);
          router.navigate({ pathname: '/schedule', params: { kinds: '', teacher: '' } });
        }}
      />
    </Screen>
  );
}
