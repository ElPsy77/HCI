import { router } from 'expo-router';
import { View } from 'react-native';
import { Card, Header, Hint, Screen, SectionTitle, Txt, Grid } from '../../../components/ui';
import { useTheme } from '../../../theme/theme';

const now = [
  ['Расписание', 'Свои пары по неделям, окна между парами, напоминание перед началом'],
  ['Дедлайны', 'Сроки с датой и временем, подзадачи, push-напоминания'],
  ['Карта корпуса', 'Планы 10 этажей главного корпуса, поиск аудитории, пошаговый маршрут'],
  ['Аудитории', 'Брони с проверкой пересечений, подбор аудитории на окно'],
  ['Связь', 'Контакты преподавателей и деканата, письмо и Telegram в одно касание'],
  ['Обращения', 'Готовое письмо в деканат и отслеживание статуса'],
] as const;

const next = [
  ['Этап 1 • Пилот', 'Сервер и вход через университетский аккаунт; синхронизация между устройствами; казахский и английский'],
  ['Этап 2 • Интеграция', 'Расписание и дедлайны из Platonus/LMS автоматически; общая загрузка аудиторий; справочник сотрудников'],
  ['Этап 3 • Сервисы', 'Электронные заявки в деканат со статусами; объявления факультета; аналитика для университета'],
] as const;

export default function About() {
  const { c } = useTheme();
  return (
    <Screen wide>
      <Header title="О проекте" subtitle="Orbis — помощник студента МУИТ" />
      <Card tone="primary" style={{ padding: 18 }}>
        <Txt size={22} weight="bold" color={c.onPrimary}>
          orbis
        </Txt>
        <Txt size={14} color={c.onPrimary} style={{ marginTop: 8 }}>
          Одно приложение для учебного дня: где пара, что сдавать, куда идти и кому написать.
        </Txt>
        <Txt size={11} color={c.onPrimaryMuted} style={{ marginTop: 14 }}>
          MVP • версия 0.9 • работает без сервера
        </Txt>
      </Card>

      <SectionTitle title="Проблема" />
      <Card>
        <Txt size={13}>
          Информация разбросана: расписание в Platonus, дедлайны в LMS и чатах, номера аудиторий нужно искать по корпусу, контакты деканата — у старост. Первокурсникам и приезжим студентам сложнее всего.
        </Txt>
      </Card>

      <SectionTitle title="Что уже работает" />
      <Grid min={300} max={3} gap={8}>
      {now.map(([t, d]) => (
        <Card key={t} style={{ marginBottom: 8 }}>
          <Txt size={14} weight="semibold">
            {t}
          </Txt>
          <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
            {d}
          </Txt>
        </Card>
      ))}
      </Grid>

      <SectionTitle title="Панель деканата" />
      <Card tone="soft" onPress={() => router.push('/admin')} accessibilityLabel="Открыть панель деканата">
        <Txt size={14} weight="semibold">
          Открыть демо-панель деканата →
        </Txt>
        <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
          Объявления, расписание групп, закрытие аудиторий, ответы на заявки и справочник. Изменения сразу видны в приложении студента на этом устройстве.
        </Txt>
      </Card>

      <SectionTitle title="Ограничения MVP" />
      <Card tone="warning">
        <Txt size={13}>
          Данные хранятся только на телефоне и вводятся студентом. Занятость аудиторий учитывает лишь ваше расписание и брони. Брони — личные отметки, а не официальное бронирование.
        </Txt>
      </Card>

      <SectionTitle title="План развития" />
      {next.map(([t, d], i) => (
        <View key={t} style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={12} weight="bold" color={c.onPrimarySoft}>
              {i + 1}
            </Txt>
          </View>
          <View style={{ flex: 1 }}>
            <Txt size={14} weight="semibold">
              {t}
            </Txt>
            <Txt size={12} color={c.secondary} style={{ marginTop: 4 }}>
              {d}
            </Txt>
          </View>
        </View>
      ))}

      <SectionTitle title="Конфиденциальность" />
      <Card>
        <Txt size={13}>
          Приложение не собирает данные и не передаёт их на сервер. Карта города загружается с OpenStreetMap. Стереть всё можно в настройках.
        </Txt>
      </Card>
      <Hint>Независимый студенческий проект; не является официальным приложением университета.</Hint>
    </Screen>
  );
}
