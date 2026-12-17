import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Header, Hint, Input, Label, Screen, Select, Txt } from '../../../components/ui';
import { requestTopics } from '../../../data/mock';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

export default function Dean() {
  const { c } = useTheme();
  const params = useLocalSearchParams<{ topic?: string }>();
  const { addRequest } = useStore();
  const [topic, setTopic] = useState(params.topic && requestTopics.includes(params.topic) ? params.topic : requestTopics[0]);
  const [text, setText] = useState('');
  const [file, setFile] = useState(false);

  return (
    <Screen>
      <Header title="Обращение в деканат" subtitle="Опишите вопрос, и мы передадим запрос" />
      <Label>Тема запроса</Label>
      <Select value={topic} title="Тема запроса" options={requestTopics} onChange={setTopic} />
      <Label>Описание вопроса</Label>
      <Input value={text} onChangeText={setText} placeholder="Напишите, какая помощь вам нужна…" multiline />
      <Hint style={{ marginTop: 10 }}>Не указывайте пароли и платёжные данные.</Hint>
      <Label>Дополнительные детали</Label>
      <Card onPress={() => setFile(!file)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }} accessibilityLabel="Прикрепить файл">
        <Feather name={file ? 'file' : 'paperclip'} size={18} color={c.primary} />
        <Txt size={14} weight="semibold" color={c.primary} style={{ flex: 1 }}>
          {file ? 'zayavlenie.pdf' : 'Прикрепить файл'}
        </Txt>
        <Txt size={11} color={c.secondary}>
          {file ? 'Убрать' : 'Необязательно'}
        </Txt>
      </Card>
      <Button
        title="Отправить"
        disabled={!text.trim()}
        style={{ marginTop: 28 }}
        onPress={() => {
          addRequest(topic, 'Деканат');
          router.replace('/profile/requests');
        }}
      />
      <View>
        <Hint>Статус запроса появится в разделе «Мои обращения».</Hint>
      </View>
    </Screen>
  );
}
