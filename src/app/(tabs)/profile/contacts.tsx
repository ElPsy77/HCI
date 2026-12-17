import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { TeacherAvatar } from '../../../components/domain';
import { Button, Card, Header, Hint, Note, RowCard, Screen, SectionTitle, Segmented, Txt } from '../../../components/ui';
import { Contact, contacts } from '../../../data/mock';
import { useTheme } from '../../../theme/theme';

function ContactCard({ p }: { p: Contact }) {
  const { c } = useTheme();
  return (
    <Card onPress={() => router.push(`/profile/teacher/${p.id}`)} style={{ marginBottom: 12 }} accessibilityLabel={p.name}>
      <Txt size={16} weight="semibold">
        {p.name}
      </Txt>
      <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
        {p.subject}
      </Txt>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {p.online ? <TeacherAvatar online /> : null}
          <Txt size={12} weight={p.online ? 'semibold' : 'regular'} color={p.online ? c.success : c.secondary}>
            {p.online ? `В сети • ${p.hours}` : `Рабочее время • ${p.hours}`}
          </Txt>
        </View>
        <Button small variant="soft" title="Чат ›" onPress={() => router.push(`/profile/chat/${p.id}`)} />
      </View>
    </Card>
  );
}

export default function Contacts() {
  const { c } = useTheme();
  const [tab, setTab] = useState<'teachers' | 'curator' | 'dean'>('teachers');

  return (
    <Screen>
      <Header
        title="Связь"
        subtitle="Связь с университетом"
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Новый диалог"
            onPress={() => router.push('/profile/new-dialog')}
            style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}
          >
            <Feather name="plus" size={24} color={c.onPrimary} />
          </Pressable>
        }
      />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'teachers', label: 'Преподаватели' },
          { value: 'curator', label: 'Куратор' },
          { value: 'dean', label: 'Деканат' },
        ]}
      />
      {tab === 'teachers' ? (
        <>
          <SectionTitle title="Преподаватели по предметам" />
          {contacts.filter((x) => x.role === 'teacher').map((p) => (
            <ContactCard key={p.id} p={p} />
          ))}
        </>
      ) : tab === 'curator' ? (
        <>
          <SectionTitle title="Куратор группы" />
          {contacts.filter((x) => x.role === 'curator').map((p) => (
            <ContactCard key={p.id} p={p} />
          ))}
        </>
      ) : (
        <>
          <SectionTitle title="Деканат" />
          <RowCard title="Обращение в деканат" subtitle="Справки, переводы, официальные запросы" icon="file-text" onPress={() => router.push('/profile/dean')} />
          <Note title="Часы приёма" text="Пн–Пт • 09:00–17:00, главный корпус, кабинет 105" />
        </>
      )}
      <Button title="Мои обращения" variant="secondary" style={{ marginTop: 18 }} onPress={() => router.push('/profile/requests')} />
      <Hint>Контакты и часы связи приведены для примера</Hint>
    </Screen>
  );
}
