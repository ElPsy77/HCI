import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Chip, Header, Input, Label, Screen, Txt } from '../../../../components/ui';
import { ContactRole, roleLabel } from '../../../../data/model';
import { useStore } from '../../../../state/store';
import { useTheme } from '../../../../theme/theme';

const roles: ContactRole[] = ['teacher', 'curator', 'dean', 'other'];

export default function EditContact() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { contacts, saveContact, lessons } = useStore();
  const ex = id ? contacts.find((x) => x.id === id) : undefined;
  const [name, setName] = useState(ex?.name ?? '');
  const [role, setRole] = useState<ContactRole>(ex?.role ?? 'teacher');
  const [subject, setSubject] = useState(ex?.subject ?? '');
  const [email, setEmail] = useState(ex?.email ?? '');
  const [phone, setPhone] = useState(ex?.phone ?? '');
  const [tg, setTg] = useState(ex?.telegram ?? '');
  const [office, setOffice] = useState(ex?.office ?? '');
  const [hours, setHours] = useState(ex?.hours ?? '');
  const emailBad = email.trim() !== '' && !/^\S+@\S+\.\S+$/.test(email.trim());
  const ok = name.trim() && !emailBad && (email.trim() || phone.trim() || tg.trim() || office.trim());
  const teachers = Array.from(new Set(lessons.map((l) => l.teacher).filter((t) => t && !contacts.some((x) => x.name === t))));
  const subjects = Array.from(new Set(lessons.map((l) => l.title)));

  return (
    <Screen narrow>
      <Header title={ex ? 'Изменить контакт' : 'Новый контакт'} subtitle="Сохраняется на телефоне" />
      <Label>Кто это</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {roles.map((r) => (
          <Chip key={r} label={roleLabel[r]} active={role === r} onPress={() => setRole(r)} />
        ))}
      </View>
      <Label>Имя</Label>
      <Input value={name} onChangeText={setName} placeholder={role === 'dean' ? 'Например, Деканат ФИТ' : 'ФИО'} />
      {!ex && role === 'teacher' && teachers.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {teachers.slice(0, 6).map((t) => (
            <Chip
              key={t}
              label={t}
              active={name === t}
              onPress={() => {
                setName(t);
                const l = lessons.find((x) => x.teacher === t);
                if (l && !subject) setSubject(l.title);
              }}
            />
          ))}
        </View>
      ) : null}
      {role === 'teacher' ? (
        <>
          <Label>Предмет</Label>
          <Input value={subject} onChangeText={setSubject} placeholder="Например, Базы данных" />
          {subjects.length && !subject ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {subjects.slice(0, 6).map((s) => (
                <Chip key={s} label={s} onPress={() => setSubject(s)} />
              ))}
            </View>
          ) : null}
        </>
      ) : null}
      <Label>Почта</Label>
      <Input value={email} onChangeText={setEmail} placeholder="name@iitu.edu.kz" keyboardType="email-address" autoCapitalize="none" />
      {emailBad ? (
        <Txt size={12} color={c.danger} style={{ marginTop: 4 }}>
          Проверьте адрес
        </Txt>
      ) : null}
      <Label>Telegram</Label>
      <Input value={tg} onChangeText={setTg} placeholder="@username" autoCapitalize="none" />
      <Label>Телефон</Label>
      <Input value={phone} onChangeText={setPhone} placeholder="+7 …" keyboardType="phone-pad" />
      <Label>Кабинет</Label>
      <Input value={office} onChangeText={setOffice} placeholder="Например, 105" />
      <Label>Часы связи</Label>
      <Input value={hours} onChangeText={setHours} placeholder="Например, Пн–Пт 10:00–17:00" />
      <Txt size={12} color={c.secondary} style={{ marginTop: 12 }}>
        Нужны имя и хотя бы один способ связи.
      </Txt>
      <Button
        title="Сохранить"
        disabled={!ok}
        style={{ marginTop: 20 }}
        onPress={() => {
          const newId = saveContact({ id: ex?.id, name: name.trim(), role, subject: role === 'teacher' ? subject.trim() : '', email: email.trim(), phone: phone.trim(), telegram: tg.trim(), office: office.trim(), hours: hours.trim() });
          router.replace(`/profile/contact/${newId}`);
        }}
      />
    </Screen>
  );
}
