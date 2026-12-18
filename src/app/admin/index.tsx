import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Empty, Kpi, Panel, Split } from '../../components/admin/parts';
import { Badge, Button, Card, Dialog, Grid, Header, Note, Screen, Txt } from '../../components/ui';
import { requestStatusLabel, requestStatusTone } from '../../data/model';
import { ago, fullDate } from '../../lib/time';
import { useStore } from '../../state/store';
import { useTheme } from '../../theme/theme';

export default function AdminHome() {
  const { c } = useTheme();
  const { announcements, requests, closures, groupSchedules, staff, now, loadAdminDemo, resetAdmin } = useStore();
  const [ask, setAsk] = useState<'demo' | 'reset'>();
  const inbox = requests.filter((r) => r.channel === 'app');
  const fresh = inbox.filter((r) => r.status === 'sent').length;
  const closedNow = closures.filter((x) => new Date(x.from) <= now && new Date(x.to) > now).length;
  const groups = Object.values(groupSchedules).filter((g) => g.publishedAt).length;
  const recentNews = announcements.filter((a) => now.getTime() - new Date(a.createdAt).getTime() < 14 * 86400000).length;
  const empty = !announcements.length && !closures.length && !staff.length && !Object.keys(groupSchedules).length;

  return (
    <Screen wide>
      <Header back={false} title="Обзор" subtitle={fullDate(now)} />
      {empty ? (
        <Card tone="soft" style={{ padding: 20, marginBottom: 18 }}>
          <Txt size={17} weight="bold">
            Панель пока пустая
          </Txt>
          <Txt size={13} color={c.secondary} style={{ marginTop: 6 }}>
            Заполните пример: объявления, расписание группы, закрытые аудитории, справочник и пару заявок от студентов. Удобно для презентации.
          </Txt>
          <Button title="Заполнить примером" icon="zap" style={{ marginTop: 14, alignSelf: 'flex-start' }} onPress={loadAdminDemo} />
        </Card>
      ) : null}
      <Grid min={200} max={4}>
        <Kpi n={fresh} label="Новые заявки" hint={`${inbox.length} всего через Orbis`} tone={fresh ? 'danger' : 'success'} />
        <Kpi n={recentNews} label="Объявления" hint="за 14 дней" />
        <Kpi n={closedNow} label="Закрыто аудиторий" hint="прямо сейчас" tone={closedNow ? 'warning' : 'success'} />
        <Kpi n={groups} label="Группы с расписанием" hint="опубликовано" />
      </Grid>

      <View style={{ height: 8 }} />
      <Split
        ratio={1.3}
        left={
          <Panel title="Последние заявки" right={<Button small variant="soft" title="Все заявки" onPress={() => router.navigate('/admin/requests')} />}>
            {inbox.length ? (
              inbox.slice(0, 5).map((r, i) => (
                <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: c.border }}>
                  <View style={{ flex: 1 }}>
                    <Txt size={14} weight="semibold">
                      {r.topic}
                    </Txt>
                    <Txt size={12} color={c.secondary} style={{ marginTop: 2 }}>
                      {r.fromName ?? 'Студент'}
                      {r.fromGroup ? `, ${r.fromGroup}` : ''} • {ago(new Date(r.createdAt), now)}
                    </Txt>
                  </View>
                  <Badge label={requestStatusLabel[r.status]} tone={requestStatusTone[r.status]} />
                </View>
              ))
            ) : (
              <Empty text="Заявок пока нет. Студент отправляет их из приложения: Профиль → Обращения → «Через Orbis»." />
            )}
          </Panel>
        }
        right={
          <Panel title="Быстрые действия">
            <View style={{ gap: 10, paddingTop: 10 }}>
              <Button title="Новое объявление" icon="bell" onPress={() => router.navigate('/admin/news')} />
              <Button title="Закрыть аудиторию" variant="secondary" icon="map-pin" onPress={() => router.navigate('/admin/rooms')} />
              <Button title="Расписание группы" variant="secondary" icon="calendar" onPress={() => router.navigate('/admin/schedule')} />
              <Button title="Открыть приложение студента" variant="secondary" icon="smartphone" onPress={() => router.navigate('/')} />
            </View>
          </Panel>
        }
      />

      <View style={{ marginTop: 18 }}>
        <Note
          title="Что изменится в настоящей версии"
          text="Вход сотрудников через университетский аккаунт и роли (деканат, куратор, администратор), хранение на сервере, рассылка push-уведомлений всем студентам, импорт расписания из Platonus."
        />
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
        {!empty ? <Button small variant="secondary" title="Заполнить примером заново" onPress={() => setAsk('demo')} /> : null}
        {!empty ? <Button small variant="secondary" title="Очистить данные панели" onPress={() => setAsk('reset')} /> : null}
      </View>

      <Dialog
        visible={!!ask}
        onClose={() => setAsk(undefined)}
        title={ask === 'reset' ? 'Очистить панель?' : 'Заполнить примером?'}
        text={ask === 'reset' ? 'Удалятся объявления, расписания групп, закрытия аудиторий, справочник и демо-заявки других студентов.' : 'Текущие данные панели заменятся примером. Данные студента не изменятся.'}
        primary={{
          title: ask === 'reset' ? 'Очистить' : 'Заполнить',
          variant: ask === 'reset' ? 'danger' : 'primary',
          onPress: () => {
            if (ask === 'reset') resetAdmin();
            else loadAdminDemo();
            setAsk(undefined);
          },
        }}
        secondary={{ title: 'Отмена', onPress: () => setAsk(undefined) }}
      />
    </Screen>
  );
}
