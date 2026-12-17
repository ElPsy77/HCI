import { useState } from 'react';
import { Alert } from 'react-native';
import { Button, Card, Header, Hint, Input, Label, RowCard, Screen, Txt } from '../../../components/ui';
import { useTheme } from '../../../theme/theme';

export default function About() {
  const { c } = useTheme();
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <Screen>
      <Header title="О приложении" subtitle="Информация и обратная связь" />
      <Card>
        <Txt size={22} weight="bold" color={c.primary}>
          orbis
        </Txt>
        <Txt size={14} weight="semibold" style={{ marginTop: 6 }}>
          Помощник студента IITU
        </Txt>
        <Txt size={11} color={c.secondary} style={{ marginTop: 14 }}>
          Версия 1.0.0
        </Txt>
      </Card>
      <Label>Обратная связь</Label>
      <Txt size={13} color={c.secondary} style={{ marginTop: -4, marginBottom: 12 }}>
        Ваш отзыв поможет сделать приложение лучше.
      </Txt>
      <Input value={text} onChangeText={(t) => { setText(t); setSent(false); }} placeholder="Расскажите, что можно улучшить…" multiline />
      <Hint style={{ marginTop: 10 }}>Не указывайте пароли и личные данные.</Hint>
      <Button
        title={sent ? 'Спасибо за отзыв!' : 'Отправить отзыв'}
        disabled={!text.trim() || sent}
        style={{ marginTop: 22 }}
        onPress={() => {
          setSent(true);
          setText('');
        }}
      />
      <RowCard
        title="Условия и конфиденциальность"
        onPress={() => Alert.alert('Условия и конфиденциальность', 'Orbis хранит ваши задачи и настройки только на этом устройстве. Учебные данные в демо-версии вымышлены.')}
      />
    </Screen>
  );
}
