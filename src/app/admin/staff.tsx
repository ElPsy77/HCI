import { useState } from 'react';
import { View } from 'react-native';
import { Empty, Panel, Split } from '../../components/admin/parts';
import { Button, Chip, Header, Input, Label, Screen, Txt } from '../../components/ui';
import { Contact, ContactRole, roleLabel } from '../../data/model';
import { useStore } from '../../state/store';
import { useTheme } from '../../theme/theme';

const roles: ContactRole[] = ['dean', 'curator', 'teacher', 'other'];
const blank = { name: '', role: 'dean' as ContactRole, subject: '', email: '', phone: '', telegram: '', office: '', hours: '' };

export default function AdminStaff() {
  const { c } = useTheme();
  const { staff, saveStaff, deleteStaff } = useStore();
  const [f, setF] = useState<Omit<Contact, 'id'> & { id?: string }>(blank);
  const set = (p: Partial<Contact>) => setF((x) => ({ ...x, ...p }));
  const emailBad = f.email.trim() !== '' && !/^\S+@\S+\.\S+$/.test(f.email.trim());
  const ok = f.name.trim() && !emailBad && (f.email.trim() || f.phone.trim() || f.office.trim());

  return (
    <Screen wide>
      <Header back={false} title="Справочник" subtitle="Официальные контакты — видны всем студентам в разделе «Контакты»" />
      <Split
        left={
          <Panel title={f.id ? 'Изменить контакт' : 'Новый контакт'}>
            <Label>Тип</Label>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {roles.map((r) => (
                <Chip key={r} label={r === 'other' ? 'Служба' : roleLabel[r]} active={f.role === r} onPress={() => set({ role: r })} />
              ))}
            </View>
            <Label>Название или ФИО</Label>
            <Input value={f.name} onChangeText={(t) => set({ name: t })} placeholder="Например, Деканат ФИТ" />
            <Label>Чем помогает</Label>
            <Input value={f.subject} onChangeText={(t) => set({ subject: t })} placeholder="Справки, заявления, пересдачи" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Label>Почта</Label>
                <Input value={f.email} onChangeText={(t) => set({ email: t })} placeholder="dean@iitu.edu.kz" autoCapitalize="none" keyboardType="email-address" />
              </View>
              <View style={{ flex: 1 }}>
                <Label>Телефон</Label>
                <Input value={f.phone} onChangeText={(t) => set({ phone: t })} placeholder="+7 …" keyboardType="phone-pad" />
              </View>
            </View>
            {emailBad ? (
              <Txt size={12} color={c.danger} style={{ marginTop: 4 }}>
                Проверьте почту
              </Txt>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Label>Кабинет</Label>
                <Input value={f.office} onChangeText={(t) => set({ office: t })} placeholder="105" />
              </View>
              <View style={{ flex: 1 }}>
                <Label>Часы работы</Label>
                <Input value={f.hours} onChangeText={(t) => set({ hours: t })} placeholder="Пн–Пт 9:00–18:00" />
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
              <Button
                title={f.id ? 'Сохранить' : 'Добавить'}
                disabled={!ok}
                style={{ flex: 1 }}
                onPress={() => {
                  saveStaff({ ...f, name: f.name.trim(), email: f.email.trim() });
                  setF(blank);
                }}
              />
              {f.id ? <Button title="Отмена" variant="secondary" onPress={() => setF(blank)} /> : null}
            </View>
          </Panel>
        }
        right={
          <Panel title={`В справочнике • ${staff.length}`}>
            {staff.length ? (
              staff.map((s, i) => (
                <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: c.border }}>
                  <View style={{ flex: 1 }}>
                    <Txt size={14} weight="semibold">
                      {s.name}
                    </Txt>
                    <Txt size={12} color={c.secondary} style={{ marginTop: 2 }} numberOfLines={2}>
                      {[s.role === 'other' ? 'Служба' : roleLabel[s.role], s.subject, s.email, s.office && `каб. ${s.office}`, s.hours].filter(Boolean).join(' • ')}
                    </Txt>
                  </View>
                  <Button small variant="soft" title="Изм." onPress={() => setF(s)} />
                  <Button small variant="secondary" title="✕" onPress={() => deleteStaff(s.id)} />
                </View>
              ))
            ) : (
              <Empty text="Справочник пуст." />
            )}
          </Panel>
        }
      />
    </Screen>
  );
}
