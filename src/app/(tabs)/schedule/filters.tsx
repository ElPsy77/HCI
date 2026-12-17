import { router } from 'expo-router';
import { useState } from 'react';
import { Button, Card, CheckRow, Header, Label, Screen, Select } from '../../../components/ui';
import { ClassKind, contacts } from '../../../data/mock';

const kindOptions: { value: ClassKind; label: string }[] = [
  { value: 'lecture', label: 'Лекция' },
  { value: 'lab', label: 'Лабораторная' },
  { value: 'practice', label: 'Практика' },
];

export default function Filters() {
  const [group, setGroup] = useState('Моя группа');
  const [teacher, setTeacher] = useState('Все преподаватели');
  const [kinds, setKinds] = useState<ClassKind[]>(['lecture', 'lab', 'practice']);
  const toggle = (k: ClassKind) => setKinds((ks) => (ks.includes(k) ? ks.filter((x) => x !== k) : [...ks, k]));

  return (
    <Screen>
      <Header title="Фильтры" subtitle="Настройте своё расписание" />
      <Label>Группа</Label>
      <Select value={group} title="Группа" options={['Моя группа', 'SE-2202', 'IS-2201']} onChange={setGroup} />
      <Label>Преподаватель</Label>
      <Select value={teacher} title="Преподаватель" options={['Все преподаватели', ...contacts.filter((x) => x.role === 'teacher').map((x) => x.name)]} onChange={setTeacher} />
      <Label>Тип занятия</Label>
      <Card style={{ paddingVertical: 2 }}>
        {kindOptions.map((k, i) => (
          <CheckRow key={k.value} label={k.label} checked={kinds.includes(k.value)} onPress={() => toggle(k.value)} last={i === kindOptions.length - 1} />
        ))}
      </Card>
      <Button
        title="Показать занятия"
        style={{ marginTop: 32 }}
        onPress={() => router.navigate({ pathname: '/schedule', params: kinds.length === 3 ? {} : { kinds: kinds.join(',') || 'none' } })}
      />
      <Button
        title="Сбросить фильтры"
        variant="secondary"
        style={{ marginTop: 12 }}
        onPress={() => {
          setGroup('Моя группа');
          setTeacher('Все преподаватели');
          setKinds(['lecture', 'lab', 'practice']);
          router.navigate({ pathname: '/schedule', params: { kinds: '' } });
        }}
      />
    </Screen>
  );
}
