import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Badge, Button, Card, Dialog, EmptyState, Header, InfoTable, Input, Label, Screen, Txt } from '../../../../components/ui';
import { requestStatusLabel, requestStatusTone as statusTone } from '../../../../data/model';
import { mailto } from '../../../../lib/links';
import { ago, dayMonth } from '../../../../lib/time';
import { useStore } from '../../../../state/store';
import { useTheme } from '../../../../theme/theme';

export default function RequestScreen() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { requests, setRequestStatus, deleteRequest, now } = useStore();
  const r = requests.find((x) => x.id === id);
  const [note, setNote] = useState(r?.note ?? '');
  const [ask, setAsk] = useState(false);
  if (!r) {
    return (
      <Screen>
        <Header title="Обращение" />
        <EmptyState icon="file-text" title="Обращение удалено" text="Его больше нет в списке." />
      </Screen>
    );
  }
  return (
    <Screen>
      <Header title="Обращение" subtitle={`Создано ${ago(new Date(r.createdAt), now)}`} />
      <Card>
        <Badge label={requestStatusLabel[r.status]} tone={statusTone[r.status]} />
        <Txt size={18} weight="bold" style={{ marginTop: 12 }}>
          {r.topic}
        </Txt>
        {r.details ? (
          <Txt size={13} color={c.secondary} style={{ marginTop: 8 }}>
            {r.details}
          </Txt>
        ) : null}
      </Card>
      {r.answer ? (
        <Card tone="success" style={{ marginTop: 12 }}>
          <Txt size={11} weight="bold" color={c.success} upper>
            Ответ деканата{r.answeredAt ? ` • ${ago(new Date(r.answeredAt), now)}` : ''}
          </Txt>
          <Txt size={14} style={{ marginTop: 8 }}>
            {r.answer}
          </Txt>
        </Card>
      ) : null}
      <InfoTable
        rows={[
          { label: 'Кому', value: r.toName },
          { label: 'Способ', value: r.channel === 'app' ? 'Через Orbis' : 'Письмом' },
          ...(r.toEmail ? [{ label: 'Почта', value: r.toEmail }] : []),
          { label: 'Дата', value: dayMonth(new Date(r.createdAt)) },
        ]}
      />
      <Label>Заметка (номер справки, ответ, дата получения)</Label>
      <Input value={note} onChangeText={setNote} onBlur={() => setRequestStatus(r.id, r.status, note)} placeholder="Необязательно" multiline />
      {r.status === 'sent' && r.channel !== 'app' ? <Button title="Пришёл ответ" style={{ marginTop: 24 }} onPress={() => setRequestStatus(r.id, 'answered', note)} /> : null}
      {r.status !== 'closed' ? (
        <Button title="Закрыть обращение" variant={r.status === 'answered' ? 'primary' : 'secondary'} style={{ marginTop: 12 }} onPress={() => setRequestStatus(r.id, 'closed', note)} />
      ) : (
        <Button title="Открыть снова" variant="secondary" style={{ marginTop: 24 }} onPress={() => setRequestStatus(r.id, 'sent', note)} />
      )}
      {r.toEmail ? <Button title="Написать повторно" variant="secondary" style={{ marginTop: 12 }} onPress={() => mailto(r.toEmail, `Повторно: ${r.topic}`, `Здравствуйте! Напоминаю о моём обращении от ${dayMonth(new Date(r.createdAt))}.`)} /> : null}
      <Button title="Удалить" variant="secondary" style={{ marginTop: 12 }} onPress={() => setAsk(true)} />
      <Dialog
        visible={ask}
        onClose={() => setAsk(false)}
        title="Удалить обращение?"
        text="Письмо в почте останется, удалится только запись в приложении."
        primary={{
          title: 'Удалить',
          variant: 'danger',
          onPress: () => {
            setAsk(false);
            deleteRequest(r.id);
            router.navigate('/profile/requests');
          },
        }}
        secondary={{ title: 'Отмена', onPress: () => setAsk(false) }}
      />
    </Screen>
  );
}
