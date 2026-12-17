import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Card, Chevron, Header, Input, Screen, SectionTitle, Txt } from '../../../components/ui';
import { contacts } from '../../../data/mock';
import { useTheme } from '../../../theme/theme';

function PersonRow({ title, subtitle, online, onPress }: { title: string; subtitle: string; online?: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Card onPress={onPress} style={{ marginBottom: 12 }} accessibilityLabel={title}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt size={15} weight="semibold">
              {title}
            </Txt>
            {online ? (
              <Txt size={11} weight="semibold" color={c.success}>
                В сети
              </Txt>
            ) : null}
          </View>
          <Txt size={12} color={c.secondary} style={{ marginTop: 6 }}>
            {subtitle}
          </Txt>
        </View>
        <Chevron />
      </View>
    </Card>
  );
}

export default function NewDialog() {
  const [q, setQ] = useState('');
  const s = q.trim().toLowerCase();
  const teachers = contacts.filter((p) => p.role === 'teacher' && (!s || (p.name + p.subject).toLowerCase().includes(s)));
  const curator = contacts.find((p) => p.role === 'curator')!;

  return (
    <Screen>
      <Header title="Новый диалог" subtitle="Выберите, кому хотите написать" />
      <Input icon="search" value={q} onChangeText={setQ} placeholder="Предмет или преподаватель" onClear={() => setQ('')} />
      <SectionTitle title="Преподаватели по предметам" />
      {teachers.map((p) => (
        <PersonRow key={p.id} title={p.subject} subtitle={`${p.name} • преподаватель`} online={p.online} onPress={() => router.push(`/profile/chat/${p.id}`)} />
      ))}
      <SectionTitle title="Группа и университет" />
      <PersonRow title="Куратор группы" subtitle={`${curator.name} • группа SE-2201`} online={curator.online} onPress={() => router.push(`/profile/chat/${curator.id}`)} />
      <PersonRow title="Деканат" subtitle="Вопросы и официальные запросы" onPress={() => router.push('/profile/dean')} />
    </Screen>
  );
}
