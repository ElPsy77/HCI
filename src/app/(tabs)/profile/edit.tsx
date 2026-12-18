import { useState } from 'react';
import { View } from 'react-native';
import { Button, Chip, Header, Input, Label, Screen } from '../../../components/ui';
import { useGoBack } from '../../../components/useGoBack';
import { useStore } from '../../../state/store';

export default function EditProfile() {
  const goBack = useGoBack();
  const { profile, updateProfile } = useStore();
  const [name, setName] = useState(profile?.name ?? '');
  const [group, setGroup] = useState(profile?.group ?? '');
  const [studentId, setStudentId] = useState(profile?.studentId ?? '');
  const [program, setProgram] = useState(profile?.program ?? '');
  const [course, setCourse] = useState(profile?.course ?? 1);
  const ok = name.trim() && group.trim();

  return (
    <Screen narrow>
      <Header title="Мой профиль" subtitle="Хранится только на этом телефоне" />
      <Label>Имя и фамилия</Label>
      <Input value={name} onChangeText={setName} placeholder="Как к вам обращаться" />
      <Label>Группа</Label>
      <Input value={group} onChangeText={setGroup} placeholder="Например, SE-2202" autoCapitalize="characters" />
      <Label>Курс</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[1, 2, 3, 4].map((n) => (
          <Chip key={n} label={`${n}`} active={course === n} onPress={() => setCourse(n)} />
        ))}
      </View>
      <Label>Образовательная программа</Label>
      <Input value={program} onChangeText={setProgram} placeholder="Например, Программная инженерия" />
      <Label>Студенческий ID</Label>
      <Input value={studentId} onChangeText={setStudentId} placeholder="Необязательно" keyboardType="number-pad" />
      <Button
        title="Сохранить"
        disabled={!ok}
        style={{ marginTop: 28 }}
        onPress={() => {
          updateProfile({ name: name.trim(), group: group.trim(), studentId: studentId.trim(), program: program.trim(), course });
          goBack();
        }}
      />
    </Screen>
  );
}
