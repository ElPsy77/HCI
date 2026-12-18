import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { IconButton } from '../../../components/IconButton';
import { Button, Card, EmptyState, Header, Hint, Screen, Segmented, Txt, Grid } from '../../../components/ui';
import { Contact, ContactRole, roleLabel } from '../../../data/model';
import { call, mailto, telegram } from '../../../lib/links';
import { useStore } from '../../../state/store';
import { useTheme } from '../../../theme/theme';

function ContactCard({ p }: { p: Contact }) {
  const { c } = useTheme();
  return (
    <Card onPress={() => router.push(`/profile/contact/${p.id}`)} style={{ marginBottom: 12 }} accessibilityLabel={p.name}>
      <Txt size={16} weight="semibold">
        {p.name}
      </Txt>
      <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
        {[p.subject || roleLabel[p.role], p.hours].filter(Boolean).join(' • ')}
      </Txt>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
        {p.email ? <Button small variant="soft" title="Почта" icon="mail" onPress={() => mailto(p.email)} /> : null}
        {p.telegram ? <Button small variant="soft" title="Telegram" icon="send" onPress={() => telegram(p.telegram)} /> : null}
        {p.phone ? <Button small variant="soft" title="Позвонить" icon="phone" onPress={() => call(p.phone)} /> : null}
      </View>
    </Card>
  );
}

type Tab = 'all' | ContactRole;

export default function Contacts() {
  const { contacts } = useStore();
  const [tab, setTab] = useState<Tab>('all');
  const list = contacts.filter((x) => tab === 'all' || x.role === tab || (tab === 'dean' && x.role === 'other'));

  return (
    <Screen wide>
      <Header title="Контакты" subtitle="Преподаватели, куратор и деканат" right={<IconButton icon="plus" label="Добавить контакт" onPress={() => router.push('/profile/contact/edit')} />} />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'all', label: 'Все' },
          { value: 'teacher', label: 'Препод.' },
          { value: 'curator', label: 'Куратор' },
          { value: 'dean', label: 'Деканат' },
        ]}
      />
      <View style={{ height: 16 }} />
      {list.length ? (
        <Grid min={320} max={3}>{list.map((p) => <ContactCard key={p.id} p={p} />)}</Grid>
      ) : (
        <>
          <EmptyState icon="users" title="Контактов пока нет" text="Добавьте почту или Telegram преподавателей и куратора — чтобы написать им в одно касание." />
          <Button title="Добавить контакт" style={{ marginTop: 20 }} onPress={() => router.push('/profile/contact/edit')} />
        </>
      )}
      <Button title="Обращения в деканат" variant="secondary" style={{ marginTop: 18 }} onPress={() => router.push('/profile/requests')} />
      <Hint>Контакты вы вносите сами. В полной версии справочник будет подтягиваться из системы университета.</Hint>
    </Screen>
  );
}
