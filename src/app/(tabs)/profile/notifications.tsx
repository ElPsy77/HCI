import { useGoBack } from '../../../components/useGoBack';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Hint, Header, Label, OptionPair, Screen, Toggle, Txt } from '../../../components/ui';
import { ensurePermission, notificationsSupported } from '../../../lib/notify';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

function ToggleRow({ title, text, value, onChange, border }: { title: string; text: string; value: boolean; onChange: (v: boolean) => void; border?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderTopWidth: border ? 1 : 0, borderTopColor: c.border }}>
      <View style={{ flex: 1 }}>
        <Txt size={15} weight="semibold">
          {title}
        </Txt>
        <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
          {text}
        </Txt>
      </View>
      <Toggle value={value} onChange={onChange} label={title} />
    </View>
  );
}

export default function NotificationSettings() {
  const goBack = useGoBack();
  const { c } = useTheme();
  const { settings, updateSettings } = useStore();
  const [draft, setDraft] = useState(settings);
  const set = (p: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...p }));

  return (
    <Screen narrow>
      <Header title="Уведомления" subtitle="Настройте важные напоминания" />
      <Label>Перед занятием</Label>
      <Card style={{ paddingVertical: 4 }}>
        <ToggleRow title="Напоминать о паре" text="Получать уведомление перед началом" value={draft.remindClass} onChange={(v) => set({ remindClass: v })} />
        {draft.remindClass ? (
          <View style={{ borderTopWidth: 1, borderTopColor: c.border, paddingVertical: 14 }}>
            <Txt size={11} weight="bold" color={c.secondary} upper style={{ marginBottom: 12 }}>
              За сколько минут
            </Txt>
            <OptionPair<15 | 30>
              value={draft.remindMinutes}
              onChange={(v) => set({ remindMinutes: v })}
              options={[
                { value: 15, label: '15 минут' },
                { value: 30, label: '30 минут' },
              ]}
            />
          </View>
        ) : null}
      </Card>
      <Label>Учёба</Label>
      <Card style={{ paddingVertical: 4 }}>
        <ToggleRow title="Дедлайны" text="Напоминания о сроках сдачи" value={draft.remindDeadlines} onChange={(v) => set({ remindDeadlines: v })} />
      </Card>
      <Hint>
        {notificationsSupported
          ? 'Время напоминания можно изменить для каждой задачи отдельно. Уведомления приходят, даже если приложение закрыто.'
          : 'В браузере push-уведомления недоступны — напоминания видны внутри приложения. Установите приложение на телефон, чтобы получать их.'}
      </Hint>
      <Button
        title="Сохранить"
        style={{ marginTop: 24 }}
        onPress={async () => {
          updateSettings(draft);
          if (draft.remindClass || draft.remindDeadlines) await ensurePermission();
          goBack();
        }}
      />
    </Screen>
  );
}
