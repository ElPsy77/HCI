/**
 * Пример заполнения — для презентации идеи. Загружается кнопкой «Заполнить примером»
 * при создании профиля или в настройках. Даты считаются от текущего момента.
 */
import { addDays, at, startOfDay, uid } from '../lib/time';
import type { Announcement, Booking, Closure, Contact, GroupSchedule, Lesson, Task, UniRequest } from './model';

export function demoLessons(): Lesson[] {
  const L = (weekday: number, start: string, end: string, title: string, kind: Lesson['kind'], teacher: string, roomId: string): Lesson => ({
    id: uid('ls'),
    weekday,
    start,
    end,
    title,
    kind,
    teacher,
    roomId,
  });
  return [
    L(1, '09:00', '10:50', 'Дискретная математика', 'lecture', 'Т. Нурланов', '406'),
    L(1, '11:00', '12:50', 'Алгоритмы', 'practice', 'Е. Жумабеков', '301'),
    L(2, '10:00', '11:50', 'Структуры данных', 'lecture', 'А. Касенова', '309'),
    L(2, '13:00', '14:50', 'Базы данных', 'lab', 'М. Садыкова', '207'),
    L(2, '15:00', '15:50', 'Дискретная математика', 'seminar', 'Т. Нурланов', '406'),
    L(3, '10:00', '11:50', 'Английский язык', 'practice', 'С. Ли', '310'),
    L(3, '12:00', '13:50', 'Взаимодействие человека и компьютера', 'lecture', 'Р. Абенова', '605'),
    L(4, '09:00', '10:50', 'Базы данных', 'lab', 'М. Садыкова', '207'),
    L(4, '11:00', '11:50', 'Структуры данных', 'seminar', 'А. Касенова', '305'),
    L(4, '13:00', '14:50', 'Методы исследования', 'lecture', 'Г. Омарова', '702'),
    L(5, '11:00', '12:50', 'Алгоритмы', 'lab', 'Е. Жумабеков', '207'),
  ];
}

export function demoTasks(now = new Date()): Task[] {
  const today = startOfDay(now);
  const T = (title: string, subject: string, description: string, due: Date, extra: Partial<Task> = {}): Task => ({
    id: uid('t'),
    title,
    subject,
    description,
    due: due.toISOString(),
    done: false,
    subtasks: [],
    remind: 60,
    ...extra,
  });
  const sub = (titles: [string, boolean][]) => titles.map(([title, done]) => ({ id: uid('s'), title, done }));
  return [
    T('Тест по алгоритмам', 'Алгоритмы', 'Пройти тест по сортировкам и графам.', at(addDays(today, -1), '23:59')),
    T('Задание по базам данных', 'Базы данных', 'Спроектировать схему БД и написать запросы.', at(today, '23:59'), {
      subtasks: sub([
        ['Составить схему таблиц', true],
        ['Определить связи', true],
        ['Написать запросы', false],
        ['Проверить и отправить', false],
      ]),
    }),
    T('Отчёт об исследовании', 'Методы исследования', 'Описать методику и результаты интервью.', at(addDays(today, 2), '18:00'), {
      subtasks: sub([
        ['Собрать результаты интервью', true],
        ['Написать выводы', false],
      ]),
    }),
    T('Макеты интерфейса', 'Взаимодействие человека и компьютера', 'Макеты основных экранов в Figma.', at(addDays(today, 5), '17:00'), { remind: 1440 }),
    T('Лабораторная работа № 3', 'Алгоритмы', 'Связный список и тесты к нему.', at(addDays(today, -3), '23:59'), {
      done: true,
      doneAt: at(addDays(today, -4), '20:15').toISOString(),
    }),
  ];
}

export function demoBookings(now = new Date()): Booking[] {
  const tomorrow = addDays(startOfDay(now), 1);
  return [{ id: uid('b'), roomId: '305', start: at(tomorrow, '12:00').toISOString(), end: at(tomorrow, '13:00').toISOString(), purpose: 'Самоподготовка' }];
}

export function demoContacts(): Contact[] {
  const C = (name: string, role: Contact['role'], subject: string, email: string, office: string, hours: string): Contact => ({
    id: uid('c'),
    name,
    role,
    subject,
    email,
    phone: '',
    telegram: '',
    office,
    hours,
  });
  return [
    C('М. Садыкова (пример)', 'teacher', 'Базы данных', 'sadykova@example.com', '206', 'Пн–Пт 10:00–17:00'),
    C('А. Касенова (пример)', 'teacher', 'Структуры данных', 'kasenova@example.com', '605', 'Вт, Чт 12:00–15:00'),
    C('Д. Иманова (пример)', 'curator', 'Куратор группы', 'imanova@example.com', '101', 'до 17:00'),
    C('Деканат (пример)', 'dean', 'Справки, заявления', 'dean@example.com', '105', 'Пн–Пт 9:00–18:00'),
  ];
}

export function demoRequests(now = new Date()): UniRequest[] {
  return [
    {
      id: uid('r'),
      topic: 'Справка об обучении',
      details: 'Прошу выдать справку с места учёбы для предоставления по месту требования.',
      toName: 'Деканат (пример)',
      toEmail: 'dean@example.com',
      createdAt: addDays(now, -4).toISOString(),
      status: 'sent',
    },
  ];
}

/** Пример данных панели деканата: объявления, расписание группы, закрытые аудитории, справочник, входящие. */
export function adminDemo(group: string) {
  const now = new Date();
  const h = (n: number) => new Date(now.getTime() + n * 3600000).toISOString();
  const tomorrow = addDays(startOfDay(now), 1);
  const announcements: Announcement[] = [
    { id: uid('an'), title: 'Перенос экзамена по алгоритмам', text: 'Экзамен переносится на следующий понедельник, 10:00, ауд. 301. Подробности — у куратора.', audience: group, important: true, createdAt: h(-2) },
    { id: uid('an'), title: 'День открытых дверей IT-компаний', text: 'В пятницу в актовом зале 1 этажа: стажировки и вакансии для студентов 2–4 курса.', audience: 'all', important: false, createdAt: h(-20) },
    { id: uid('an'), title: 'Приём справок до конца недели', text: 'Справки об обучении выдаются в каб. 105 с 10:00 до 16:00.', audience: 'all', important: false, createdAt: h(-50) },
  ];
  const closures: Closure[] = [
    { id: uid('cl'), roomId: '305', from: h(-1), to: h(72), reason: 'Ремонт' },
    { id: uid('cl'), roomId: '702', from: at(tomorrow, '14:00').toISOString(), to: at(tomorrow, '17:00').toISOString(), reason: 'Мероприятие' },
  ];
  const staff: Contact[] = [
    { id: uid('st'), name: 'Деканат факультета ИТ (пример)', role: 'dean', subject: 'Справки, заявления, академвопросы', email: 'dean@example.com', phone: '', telegram: '', office: '105', hours: 'Пн–Пт 9:00–18:00' },
    { id: uid('st'), name: 'Офис регистратора (пример)', role: 'other', subject: 'Транскрипты, пересдачи', email: 'registrar@example.com', phone: '', telegram: '', office: '108', hours: 'Пн–Пт 10:00–17:00' },
    { id: uid('st'), name: 'Библиотека (пример)', role: 'other', subject: 'Учебники и читальный зал', email: 'library@example.com', phone: '', telegram: '', office: '5 этаж', hours: 'Пн–Сб 9:00–19:00' },
  ];
  const groupSchedules: Record<string, GroupSchedule> = { [group]: { lessons: demoLessons(), publishedAt: h(-1) } };
  const requests: UniRequest[] = [
    { id: uid('r'), topic: 'Справка для военкомата', details: 'Нужна до пятницы.', toName: 'Деканат', toEmail: 'dean@example.com', createdAt: h(-5), status: 'sent', channel: 'app', fromName: 'А. Сериков (пример)', fromGroup: 'SE-2203', other: true },
    { id: uid('r'), topic: 'Пересдача', details: 'Дискретная математика, пропустил по болезни, справка есть.', toName: 'Деканат', toEmail: 'dean@example.com', createdAt: h(-28), status: 'review', channel: 'app', fromName: 'Д. Ахметова (пример)', fromGroup: 'IS-2201', other: true },
  ];
  return { announcements, closures, staff, groupSchedules, requests };
}
