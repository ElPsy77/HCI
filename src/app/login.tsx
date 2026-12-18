import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Input, Label, Screen, Txt } from '../components/ui';
import { useStore } from '../state/store';
import { useTheme } from '../theme/theme';

/**
 * Создание профиля. В MVP нет сервера, поэтому это не вход в аккаунт:
 * данные сохраняются только на этом устройстве.
 */
export default function Onboarding() {
  const { c } = useTheme();
  const { createProfile } = useStore();
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [group, setGroup] = useState('');
  const [program, setProgram] = useState('');
  const [course, setCourse] = useState('');
  const ok = name.trim().length > 1 && group.trim().length > 1;

  const start = (withDemo: boolean) => {
    createProfile(
      {
        name: name.trim() || 'Студент',
        studentId: studentId.trim(),
        group: group.trim().toUpperCase() || 'SE-2201',
        program: program.trim(),
        course: Math.min(6, Math.max(1, parseInt(course, 10) || 1)),
      },
      withDemo,
    );
    router.replace('/home');
  };

  return (
    <Screen narrow>
      <View style={{ marginTop: 6 }}>
        <Txt size={24} weight="bold" color={c.primary}>
          orbis
        </Txt>
        <Txt size={10} weight="bold" color={c.secondary} upper>
          Помощник студента МУИТ
        </Txt>
      </View>

      <Txt size={28} weight="bold" style={{ marginTop: 30 }}>
        Добро пожаловать
      </Txt>
      <Txt size={14} color={c.secondary} style={{ marginTop: 8 }}>
        Расписание, дедлайны, карта корпуса и заявки в деканат — в одном приложении.
      </Txt>

      <Label>Как вас зовут</Label>
      <Input value={name} onChangeText={setName} placeholder="Имя" autoCapitalize="words" />

      <Label>Группа</Label>
      <Input value={group} onChangeText={setGroup} placeholder="Например, SE-2201" autoCapitalize="characters" />

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Label>Студенческий ID</Label>
          <Input value={studentId} onChangeText={setStudentId} placeholder="Необязательно" keyboardType="number-pad" />
        </View>
        <View style={{ width: 96 }}>
          <Label>Курс</Label>
          <Input value={course} onChangeText={(t) => setCourse(t.replace(/\D/g, '').slice(0, 1))} placeholder="1–6" keyboardType="number-pad" />
        </View>
      </View>

      <Label>Специальность</Label>
      <Input value={program} onChangeText={setProgram} placeholder="Необязательно" />

      <Button title="Начать" disabled={!ok} style={{ marginTop: 24 }} onPress={() => start(false)} />
      <Button
        title="Начать с примером данных"
        variant="secondary"
        style={{ marginTop: 12 }}
        onPress={() => start(true)}
      />

      <Card tone="soft" style={{ marginTop: 20 }}>
        <Txt size={13} weight="semibold" color={c.onPrimarySoft}>
          Данные хранятся только на этом телефоне
        </Txt>
        <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
          Это MVP: аккаунтов и сервера пока нет. «Пример данных» заполнит расписание, дедлайны и контакты, чтобы быстро
          показать приложение.
        </Txt>
      </Card>
    </Screen>
  );
}
