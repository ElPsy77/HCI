import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button, Card, Dialog, EmptyState, Header, InfoTable, Screen, Txt } from '../../../../components/ui';
import { roleLabel } from '../../../../data/model';
import { call, mailto, telegram } from '../../../../lib/links';
import { useStore } from '../../../../state/store';
import { useTheme } from '../../../../theme/theme';

export default function ContactScreen() {
  const { c } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { contacts, deleteContact, profile } = useStore();
  const [ask, setAsk] = useState(false);
  const p = contacts.find((x) => x.id === id);
  if (!p) {
    return (
      <Screen>
        <Header title="Контакт" />
        <EmptyState icon="user" title="Контакт удалён" text="Его больше нет в списке." />
      </Screen>
    );
  }
  const sign = profile ? `\n\n${profile.name}, ${profile.group}` : '';
  return (
    <Screen>
      <Header title={p.name} subtitle={roleLabel[p.role]} />
      <Card tone="soft">
        <Txt size={12} color={c.secondary}>
          {p.subject || roleLabel[p.role]}
        </Txt>
        <Txt size={18} weight="bold" style={{ marginTop: 6 }}>
          {p.name}
        </Txt>
      </Card>
      <InfoTable
        rows={[
          { label: 'Почта', value: p.email || '—' },
          { label: 'Телефон', value: p.phone || '—' },
          { label: 'Telegram', value: p.telegram || '—' },
          { label: 'Кабинет', value: p.office || '—' },
          { label: 'Часы связи', value: p.hours || '—' },
        ]}
      />
      {p.email ? <Button title="Написать письмо" icon="mail" style={{ marginTop: 24 }} onPress={() => mailto(p.email, p.subject ? `Вопрос по предмету «${p.subject}»` : '', `Здравствуйте!${sign}`)} /> : null}
      {p.telegram ? <Button title="Открыть Telegram" icon="send" variant="secondary" style={{ marginTop: 12 }} onPress={() => telegram(p.telegram)} /> : null}
      {p.phone ? <Button title="Позвонить" icon="phone" variant="secondary" style={{ marginTop: 12 }} onPress={() => call(p.phone)} /> : null}
      {p.role === 'dean' || p.role === 'curator' ? (
        <Button title="Создать обращение" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push(`/profile/request/new?to=${p.id}`)} />
      ) : null}
      <Button title="Изменить" variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push(`/profile/contact/edit?id=${p.id}`)} />
      <Button title="Удалить" variant="secondary" style={{ marginTop: 12 }} onPress={() => setAsk(true)} />
      <Dialog
        visible={ask}
        onClose={() => setAsk(false)}
        title="Удалить контакт?"
        text={p.name}
        primary={{
          title: 'Удалить',
          variant: 'danger',
          onPress: () => {
            setAsk(false);
            deleteContact(p.id);
            router.navigate('/profile/contacts');
          },
        }}
        secondary={{ title: 'Отмена', onPress: () => setAsk(false) }}
      />
    </Screen>
  );
}
