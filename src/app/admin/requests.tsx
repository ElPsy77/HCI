import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Empty, Panel, Split } from '../../components/admin/parts';
import { Badge, Button, Header, Input, InfoTable, Label, Screen, Segmented, Txt } from '../../components/ui';
import { requestStatusLabel, requestStatusTone } from '../../data/model';
import { ago, fullDate, hhmm } from '../../lib/time';
import { useStore } from '../../state/store';
import { useTheme } from '../../theme/theme';

type Filter = 'new' | 'work' | 'done' | 'all';

const templates = ['Справка готова, заберите в каб. 105 с 10:00 до 16:00.', 'Заявка принята, ответ будет в течение 3 рабочих дней.', 'Нужны дополнительные документы — подойдите в деканат.'];

export default function AdminRequests() {
  const { c } = useTheme();
  const { requests, answerRequest, now } = useStore();
  const [filter, setFilter] = useState<Filter>('new');
  const inbox = requests.filter((r) => r.channel === 'app');
  const list = inbox.filter((r) => filter === 'all' || (filter === 'new' ? r.status === 'sent' : filter === 'work' ? r.status === 'review' || r.status === 'answered' : r.status === 'closed'));
  const [sel, setSel] = useState<string>();
  const r = inbox.find((x) => x.id === sel) ?? list[0];
  const [answer, setAnswer] = useState('');
  const [answerFor, setAnswerFor] = useState<string>();
  if (r && answerFor !== r.id) {
    setAnswerFor(r.id);
    setAnswer(r.answer ?? '');
  }
  const count = (f: Filter) => inbox.filter((x) => (f === 'new' ? x.status === 'sent' : f === 'work' ? x.status === 'review' || x.status === 'answered' : x.status === 'closed')).length;

  return (
    <Screen wide>
      <Header back={false} title="Заявки" subtitle="Обращения студентов, отправленные через Orbis" />
      <Segmented
        value={filter}
        onChange={(f) => {
          setFilter(f);
          setSel(undefined);
        }}
        options={[
          { value: 'new', label: `Новые ${count('new')}` },
          { value: 'work', label: `В работе ${count('work')}` },
          { value: 'done', label: 'Закрытые' },
          { value: 'all', label: 'Все' },
        ]}
      />
      <View style={{ height: 18 }} />
      <Split
        left={
          <Panel title={`Список • ${list.length}`}>
            {list.length ? (
              list.map((x, i) => {
                const on = r?.id === x.id;
                return (
                  <Pressable
                    key={x.id}
                    onPress={() => setSel(x.id)}
                    accessibilityRole="button"
                    style={{ paddingVertical: 12, paddingHorizontal: 10, marginHorizontal: -10, borderRadius: 12, backgroundColor: on ? c.primarySoft : 'transparent', borderTopWidth: i && !on ? 1 : 0, borderTopColor: c.border }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Txt size={14} weight="semibold" style={{ flex: 1 }}>
                        {x.topic}
                      </Txt>
                      <Badge label={requestStatusLabel[x.status]} tone={requestStatusTone[x.status]} />
                    </View>
                    <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
                      {x.fromName ?? 'Студент'}
                      {x.fromGroup ? `, ${x.fromGroup}` : ''} • {ago(new Date(x.createdAt), now)}
                    </Txt>
                  </Pressable>
                );
              })
            ) : (
              <Empty text={inbox.length ? 'В этом разделе пусто.' : 'Заявок нет. В приложении студента: Профиль → Обращения → Новое → «Через Orbis».'} />
            )}
          </Panel>
        }
        right={
          r ? (
            <Panel title={r.topic} right={<Badge label={requestStatusLabel[r.status]} tone={requestStatusTone[r.status]} />}>
              <InfoTable
                rows={[
                  { label: 'Студент', value: r.fromName ?? '—' },
                  { label: 'Группа', value: r.fromGroup ?? '—' },
                  { label: 'Получено', value: `${fullDate(new Date(r.createdAt))}, ${hhmm(new Date(r.createdAt))}` },
                ]}
              />
              {r.details ? (
                <>
                  <Label>Текст заявки</Label>
                  <Txt size={14}>{r.details}</Txt>
                </>
              ) : null}
              <Label>Ответ студенту</Label>
              <Input value={answer} onChangeText={setAnswer} placeholder="Напишите ответ — студент увидит его в приложении" multiline />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                {templates.map((t) => (
                  <Pressable key={t} onPress={() => setAnswer(t)} accessibilityRole="button" style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, backgroundColor: c.bg, borderWidth: 1, borderColor: c.border }}>
                    <Txt size={12} color={c.secondary} numberOfLines={1}>
                      {t.length > 38 ? `${t.slice(0, 38)}…` : t}
                    </Txt>
                  </Pressable>
                ))}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
                <Button title="Отправить ответ" icon="send" disabled={!answer.trim()} onPress={() => answerRequest(r.id, 'answered', answer)} />
                {r.status === 'sent' ? <Button title="Взять в работу" variant="secondary" onPress={() => answerRequest(r.id, 'review')} /> : null}
                {r.status !== 'closed' ? (
                  <Button title="Закрыть" variant="secondary" onPress={() => answerRequest(r.id, 'closed', answer)} />
                ) : (
                  <Button title="Вернуть в работу" variant="secondary" onPress={() => answerRequest(r.id, 'review')} />
                )}
              </View>
            </Panel>
          ) : (
            <Panel title="Заявка">
              <Empty text="Выберите заявку слева." />
            </Panel>
          )
        }
      />
    </Screen>
  );
}
