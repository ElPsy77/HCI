import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Chip, Header, Input, Label, Note, Screen, Txt } from '../../../../components/ui';
import { requestTopics } from '../../../../data/model';
import { mailto } from '../../../../lib/links';
import { useStore } from '../../../../state/store';
import { useTheme } from '../../../../theme/theme';

export default function NewRequest() {
  const { c } = useTheme();
  const { to, topic: topicParam } = useLocalSearchParams<{ to?: string; topic?: string }>();
  const { contacts, profile, addRequest } = useStore();
  const recipients = contacts.filter((x) => x.email && (x.role === 'dean' || x.role === 'curator' || x.role === 'other'));
  const initial = recipients.find((x) => x.id === to) ?? recipients[0];
  const [topic, setTopic] = useState(topicParam ?? requestTopics[0]);
  const [details, setDetails] = useState('');
  const [toId, setToId] = useState<string | undefined>(initial?.id);
  const [manual, setManual] = useState('');
  const rec = recipients.find((x) => x.id === toId);
  const email = rec ? rec.email : manual.trim();
  const emailOk = /^\S+@\S+\.\S+$/.test(email);
  const ok = emailOk && (topic !== 'Другое' || details.trim());

  const body = [
    'Здравствуйте!',
    '',
    `Прошу рассмотреть обращение: ${topic.toLowerCase()}.`,
    details.trim() ? `\n${details.trim()}` : '',
    '',
    profile ? `${profile.name}\nГруппа ${profile.group}, ${profile.course} курс${profile.studentId ? `\nID ${profile.studentId}` : ''}` : '',
  ]
    .filter((x, i) => x !== '' || i < 2)
    .join('\n');

  return (
    <Screen narrow>
      <Header title="Новое обращение" subtitle="Письмо уйдёт с вашей почты" />
      <Label>Тема</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {requestTopics.map((t) => (
          <Chip key={t} label={t} active={topic === t} onPress={() => setTopic(t)} />
        ))}
      </View>
      <Label>Подробности</Label>
      <Input value={details} onChangeText={setDetails} placeholder="Куда нужна справка, по какому предмету пересдача…" multiline />
      <Label>Кому</Label>
      {recipients.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {recipients.map((r) => (
            <Chip key={r.id} label={r.name} active={toId === r.id} onPress={() => setToId(r.id)} />
          ))}
          <Chip label="Другой адрес" active={!toId} onPress={() => setToId(undefined)} />
        </View>
      ) : null}
      {!rec ? (
        <View style={{ marginTop: recipients.length ? 10 : 0 }}>
          <Input value={manual} onChangeText={setManual} placeholder="Почта деканата или куратора" keyboardType="email-address" autoCapitalize="none" />
          {!recipients.length ? (
            <Txt size={12} color={c.secondary} style={{ marginTop: 6 }}>
              Совет: добавьте деканат в «Контакты», и адрес будет подставляться сам.
            </Txt>
          ) : null}
        </View>
      ) : (
        <Txt size={12} color={c.secondary} style={{ marginTop: 6 }}>
          {rec.email}
        </Txt>
      )}
      <View style={{ marginTop: 20 }}>
        <Note title="Как это работает" text="Откроется почтовое приложение с готовым письмом. После отправки обращение появится в списке — отмечайте, когда придёт ответ." />
      </View>
      <Button
        title="Открыть письмо"
        icon="mail"
        disabled={!ok}
        style={{ marginTop: 24 }}
        onPress={() => {
          mailto(email, `${topic}${profile ? ` — ${profile.name}, ${profile.group}` : ''}`, body);
          const r = addRequest({ topic, details: details.trim(), toName: rec?.name ?? email, toEmail: email });
          router.replace(`/profile/request/${r.id}`);
        }}
      />
    </Screen>
  );
}
