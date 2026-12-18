import { useState } from 'react';
import { View } from 'react-native';
import { Empty, Panel, Split } from '../../components/admin/parts';
import { Badge, Button, Chip, Header, Input, Label, Screen, Toggle, Txt } from '../../components/ui';
import { Announcement } from '../../data/model';
import { ago } from '../../lib/time';
import { useStore } from '../../state/store';
import { useTheme } from '../../theme/theme';

export default function AdminNews() {
  const { c } = useTheme();
  const { announcements, saveAnnouncement, deleteAnnouncement, groupSchedules, profile, now } = useStore();
  const [editId, setEditId] = useState<string>();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [audience, setAudience] = useState('all');
  const [custom, setCustom] = useState('');
  const [important, setImportant] = useState(false);
  const groups = Array.from(new Set([...(profile?.group ? [profile.group] : []), ...Object.keys(groupSchedules), ...announcements.map((a) => a.audience).filter((a) => a !== 'all')]));
  const aud = audience === 'custom' ? custom.trim().toUpperCase() : audience;
  const ok = title.trim() && text.trim() && aud;

  const reset = () => {
    setEditId(undefined);
    setTitle('');
    setText('');
    setAudience('all');
    setCustom('');
    setImportant(false);
  };
  const edit = (a: Announcement) => {
    setEditId(a.id);
    setTitle(a.title);
    setText(a.text);
    setAudience(a.audience);
    setImportant(a.important);
  };

  return (
    <Screen wide>
      <Header back={false} title="Объявления" subtitle="Новости и важные сообщения для студентов" />
      <Split
        left={
          <Panel title={editId ? 'Изменить объявление' : 'Новое объявление'}>
            <Label>Заголовок</Label>
            <Input value={title} onChangeText={setTitle} placeholder="Например, Перенос экзамена" />
            <Label>Текст</Label>
            <Input value={text} onChangeText={setText} placeholder="Что важно знать студентам" multiline />
            <Label>Кому</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Chip label="Всем студентам" active={audience === 'all'} onPress={() => setAudience('all')} />
              {groups.map((g) => (
                <Chip key={g} label={g} active={audience === g} onPress={() => setAudience(g)} />
              ))}
              <Chip label="Другая группа" active={audience === 'custom'} onPress={() => setAudience('custom')} />
            </View>
            {audience === 'custom' ? (
              <View style={{ marginTop: 10 }}>
                <Input value={custom} onChangeText={setCustom} placeholder="Код группы, например IS-2202" autoCapitalize="characters" />
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 18 }}>
              <View style={{ flex: 1 }}>
                <Txt size={14} weight="semibold">
                  Важное
                </Txt>
                <Txt size={12} color={c.secondary}>
                  Выделяется цветом на главной у студента
                </Txt>
              </View>
              <Toggle value={important} onChange={setImportant} label="Важное" />
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
              <Button
                title={editId ? 'Сохранить' : 'Опубликовать'}
                icon="send"
                disabled={!ok}
                style={{ flex: 1 }}
                onPress={() => {
                  saveAnnouncement({ id: editId, title: title.trim(), text: text.trim(), audience: aud, important });
                  reset();
                }}
              />
              {editId ? <Button title="Отмена" variant="secondary" onPress={reset} /> : null}
            </View>
          </Panel>
        }
        right={
          <Panel title={`Опубликовано • ${announcements.length}`}>
            {announcements.length ? (
              announcements.map((a, i) => (
                <View key={a.id} style={{ paddingVertical: 14, borderTopWidth: i ? 1 : 0, borderTopColor: c.border }}>
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                    <Badge label={a.audience === 'all' ? 'Всем' : a.audience} tone="primary" />
                    {a.important ? <Badge label="Важно" tone="danger" /> : null}
                  </View>
                  <Txt size={15} weight="semibold" style={{ marginTop: 8 }}>
                    {a.title}
                  </Txt>
                  <Txt size={13} color={c.secondary} style={{ marginTop: 4 }} numberOfLines={3}>
                    {a.text}
                  </Txt>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
                    <Txt size={11} color={c.secondary} style={{ flex: 1 }}>
                      {ago(new Date(a.createdAt), now)}
                    </Txt>
                    <Button small variant="soft" title="Изменить" onPress={() => edit(a)} />
                    <Button small variant="secondary" title="Снять" onPress={() => deleteAnnouncement(a.id)} />
                  </View>
                </View>
              ))
            ) : (
              <Empty text="Объявлений нет. Опубликованные появятся у студентов на главной и в уведомлениях." />
            )}
          </Panel>
        }
      />
    </Screen>
  );
}
