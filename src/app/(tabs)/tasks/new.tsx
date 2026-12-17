import { useGoBack } from '../../../components/useGoBack';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Header, Input, Label, Note, Screen, Select } from '../../../components/ui';
import { useStore } from '../../../state/store';

const subjectOptions = ['Базы данных', 'Структуры данных', 'Алгоритмы', 'Методы исследования', 'Взаимодействие человека и компьютера', 'Дискретная математика'];
const dates = ['Сегодня, 14 октября', '15 октября', '16 октября', '17 октября', '18 октября', '20 октября', '24 октября'];
const times = ['09:00', '12:00', '15:00', '18:00', '21:00', '23:59'];
const reminders = ['За 15 минут до срока', 'За 1 час до срока', 'За 1 день до срока', 'Без напоминания'];

export default function NewTask() {
  const goBack = useGoBack();
  const { addTask } = useStore();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<string>();
  const [date, setDate] = useState<string>();
  const [time, setTime] = useState('23:59');
  const [reminder, setReminder] = useState('За 1 час до срока');
  const ok = title.trim().length > 0 && !!subject && !!date;

  return (
    <Screen>
      <Header title="Новый дедлайн" subtitle="Заполните данные задачи" />
      <Label>Название</Label>
      <Input value={title} onChangeText={setTitle} placeholder="Например, лабораторная работа" />
      <Label>Предмет</Label>
      <Select value={subject} placeholder="Выберите предмет" title="Предмет" options={subjectOptions} onChange={setSubject} />
      <Label>Срок сдачи</Label>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Select value={date} placeholder="Выбрать дату" title="Дата" icon="calendar" options={dates} onChange={setDate} style={{ flex: 1.9 }} />
        <Select value={time} title="Время" options={times} onChange={setTime} style={{ flex: 1 }} />
      </View>
      <Label>Напоминание</Label>
      <Select value={reminder} title="Напоминание" icon="bell" options={reminders} onChange={setReminder} />
      <View style={{ marginTop: 24 }}>
        <Note title="Не забудем напомнить" text="Вы сможете изменить напоминание позже." />
      </View>
      <Button
        title="Создать задачу"
        disabled={!ok}
        style={{ marginTop: 28 }}
        onPress={() => {
          addTask({ title: title.trim(), subject: subject!, date: date!, time, reminder });
          goBack();
        }}
      />
    </Screen>
  );
}
