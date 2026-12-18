// Демо-данные из макета. Все имена, аудитории и сроки — примерные.

export type ClassKind = 'lecture' | 'lab' | 'seminar' | 'practice';

export const kindLabel: Record<ClassKind, string> = {
  lecture: 'Лекция',
  lab: 'Лабораторная',
  seminar: 'Семинар',
  practice: 'Практика',
};

export type ClassItem = {
  id: string;
  title: string;
  kind: ClassKind;
  teacher: string;
  start: string;
  end: string;
  room: string;
  roomId: string;
  building: string;
};

export const student = {
  name: 'Арман',
  id: '20220124',
  course: 3,
  group: 'SE-2201',
  program: 'Программная инженерия',
  university: 'IITU',
};

export const today = { weekday: 'Вторник', date: '14 октября', short: 'ВТ', day: 14 };

export const todayClasses: ClassItem[] = [
  {
    id: 'ds',
    title: 'Структуры данных',
    kind: 'lecture',
    teacher: 'А. Касенова',
    start: '10:00',
    end: '11:50',
    room: 'Аудитория 309',
    roomId: '309',
    building: 'Главный корпус',
  },
  {
    id: 'db',
    title: 'Базы данных',
    kind: 'lab',
    teacher: 'М. Садыкова',
    start: '13:00',
    end: '14:50',
    room: 'Лаборатория 207',
    roomId: '207',
    building: 'Главный корпус',
  },
  {
    id: 'dm',
    title: 'Дискретная математика',
    kind: 'seminar',
    teacher: 'Т. Нурланов',
    start: '15:00',
    end: '15:50',
    room: 'Аудитория 406',
    roomId: '406',
    building: 'Главный корпус',
  },
];

export const weekDays = [
  { short: 'ПН', day: 13, label: '13 октября', count: 2, range: '09:00 – 12:50' },
  { short: 'ВТ', day: 14, label: '14 октября', count: 3, range: '10:00 – 15:50' },
  { short: 'СР', day: 15, label: '15 октября', count: 2, range: '10:00 – 13:50' },
  { short: 'ЧТ', day: 16, label: '16 октября', count: 3, range: '09:00 – 14:50' },
  { short: 'ПТ', day: 17, label: '17 октября', count: 1, range: '11:00 – 12:50' },
  { short: 'СБ', day: 18, label: '18 октября', count: 0, range: '' },
  { short: 'ВС', day: 19, label: '19 октября', count: 0, range: '' },
];

const weekdayNames: Record<string, string> = {
  ПН: 'Понедельник',
  ВТ: 'Вторник',
  СР: 'Среда',
  ЧТ: 'Четверг',
  ПТ: 'Пятница',
  СБ: 'Суббота',
  ВС: 'Воскресенье',
};
export const weekdayName = (short: string) => weekdayNames[short] ?? short;

// Занятия в другие дни недели (для переключения дня в расписании).
export const classesByDay: Record<number, ClassItem[]> = {
  13: [
    { ...todayClasses[2], id: 'dm-13', start: '09:00', end: '10:50' },
    { ...todayClasses[0], id: 'alg-13', title: 'Алгоритмы', kind: 'practice', teacher: 'Е. Жумабеков', start: '11:00', end: '12:50', room: 'Аудитория 301', roomId: '301' },
  ],
  14: todayClasses,
  15: [
    { ...todayClasses[0], id: 'eng-15', title: 'Английский язык', kind: 'practice', teacher: 'С. Ли', start: '10:00', end: '11:50', room: 'Аудитория 310', roomId: '310' },
    { ...todayClasses[0], id: 'hci-15', title: 'Взаимодействие человека и компьютера', kind: 'lecture', teacher: 'Р. Абенова', start: '12:00', end: '13:50' },
  ],
  16: [
    { ...todayClasses[1], id: 'db-16', start: '09:00', end: '10:50' },
    { ...todayClasses[0], id: 'ds-16', kind: 'seminar', start: '11:00', end: '11:50', room: 'Аудитория 305', roomId: '305' },
    { ...todayClasses[0], id: 'rm-16', title: 'Методы исследования', teacher: 'Г. Омарова', start: '13:00', end: '14:50', room: 'Аудитория 406', roomId: '406' },
  ],
  17: [{ ...todayClasses[0], id: 'alg-17', title: 'Алгоритмы', kind: 'lab', teacher: 'Е. Жумабеков', start: '11:00', end: '12:50', room: 'Лаборатория 207', roomId: '207' }],
  18: [],
  19: [],
};

export const allClasses = Object.values(classesByDay).flat();
export const findClass = (id: string) => allClasses.find((c) => c.id === id);

export type Subtask = { id: string; title: string; done: boolean };
export type Task = {
  id: string;
  title: string;
  subject: string;
  subjectTag: string;
  description: string;
  dueLabel: string;
  dueDate: string;
  status: 'overdue' | 'today' | 'upcoming';
  done: boolean;
  doneLabel?: string;
  subtasks: Subtask[];
  reminder: string;
};

export const initialTasks: Task[] = [
  {
    id: 't-alg',
    title: 'Тест по алгоритмам',
    subject: 'Алгоритмы',
    subjectTag: 'Алгоритмы',
    description: 'Пройти тест в системе обучения по темам сортировок и графов.',
    dueLabel: '13 окт., 23:59',
    dueDate: '13 октября • 23:59',
    status: 'overdue',
    done: false,
    subtasks: [],
    reminder: 'За 1 час до срока',
  },
  {
    id: 't-rm',
    title: 'Отчёт об исследовании',
    subject: 'Методы исследования',
    subjectTag: 'Исследования',
    description: 'Описать методику и результаты интервью с пользователями.',
    dueLabel: 'Сегодня, 18:00',
    dueDate: '14 октября • 18:00',
    status: 'today',
    done: false,
    subtasks: [
      { id: 's1', title: 'Собрать результаты интервью', done: true },
      { id: 's2', title: 'Написать выводы', done: false },
      { id: 's3', title: 'Оформить отчёт', done: false },
    ],
    reminder: 'За 1 час до срока',
  },
  {
    id: 't-db',
    title: 'Задание по базам данных',
    subject: 'Базы данных',
    subjectTag: 'Базы данных',
    description: 'Спроектировать схему базы данных и подготовить запросы к таблицам.',
    dueLabel: 'Сегодня, 23:59',
    dueDate: '14 октября • 23:59',
    status: 'today',
    done: false,
    subtasks: [
      { id: 's1', title: 'Составить схему таблиц', done: true },
      { id: 's2', title: 'Определить связи', done: true },
      { id: 's3', title: 'Написать запросы', done: false },
      { id: 's4', title: 'Проверить и отправить', done: false },
    ],
    reminder: 'За 1 час до срока',
  },
  {
    id: 't-hci',
    title: 'Макеты интерфейса',
    subject: 'Взаимодействие человека и компьютера',
    subjectTag: 'Дизайн',
    description: 'Подготовить макеты основных экранов приложения в Figma.',
    dueLabel: '18 окт., 17:00',
    dueDate: '18 октября • 17:00',
    status: 'upcoming',
    done: false,
    subtasks: [],
    reminder: 'За 1 день до срока',
  },
  {
    id: 't-lab3',
    title: 'Лабораторная работа № 3',
    subject: 'Программирование',
    subjectTag: 'Программирование',
    description: 'Реализовать связный список и тесты к нему.',
    dueLabel: '13 окт.',
    dueDate: '13 октября • 23:59',
    status: 'upcoming',
    done: true,
    doneLabel: '13 октября',
    subtasks: [],
    reminder: 'За 1 час до срока',
  },
  {
    id: 't-proj',
    title: 'Отчёт по проекту',
    subject: 'Методы исследования',
    subjectTag: 'Исследования',
    description: 'Промежуточный отчёт по групповому проекту.',
    dueLabel: '10 окт.',
    dueDate: '10 октября • 18:00',
    status: 'upcoming',
    done: true,
    doneLabel: '10 октября',
    subtasks: [],
    reminder: 'За 1 час до срока',
  },
  {
    id: 't-algp',
    title: 'Практика по алгоритмам',
    subject: 'Алгоритмы',
    subjectTag: 'Алгоритмы',
    description: 'Решить задачи на динамическое программирование.',
    dueLabel: '6 окт.',
    dueDate: '6 октября • 23:59',
    status: 'upcoming',
    done: true,
    doneLabel: '6 октября',
    subtasks: [],
    reminder: 'За 1 час до срока',
  },
];

export const subjects = ['Базы данных', 'Исследования', 'Дизайн', 'Алгоритмы'];

export type Room = {
  id: string;
  title: string;
  kind: 'room' | 'lab' | 'cowork';
  building: string;
  floor: number;
  capacity: number;
  equipment: string;
  amenities: string;
  status: string;
  next?: string;
};

export const rooms: Room[] = [
  { id: '301', title: 'Аудитория 301', kind: 'room', building: 'Главный корпус', floor: 3, capacity: 40, equipment: 'Проектор', amenities: 'Розетки', status: 'Свободна' },
  { id: '302', title: 'Аудитория 302', kind: 'room', building: 'Главный корпус', floor: 3, capacity: 24, equipment: 'Доска', amenities: 'Розетки', status: 'Пара в 12:00' },
  { id: '303', title: 'Аудитория 303', kind: 'room', building: 'Главный корпус', floor: 3, capacity: 28, equipment: 'Проектор', amenities: '—', status: 'Свободна' },
  { id: '309', title: 'Аудитория 309', kind: 'room', building: 'Главный корпус', floor: 3, capacity: 30, equipment: 'Проектор', amenities: 'Розетки', status: 'Пара в 10:00', next: 'Структуры данных • 10:00–11:50' },
  { id: '305', title: 'Аудитория 305', kind: 'room', building: 'Главный корпус', floor: 3, capacity: 20, equipment: 'Проектор', amenities: 'Розетки', status: 'Свободна до 13:00' },
  { id: '307', title: 'Аудитория 307', kind: 'room', building: 'Главный корпус', floor: 3, capacity: 24, equipment: '—', amenities: 'Розетки', status: 'Свободна до 14:00' },
  { id: '310', title: 'Аудитория 310', kind: 'room', building: 'Главный корпус', floor: 3, capacity: 18, equipment: '—', amenities: 'Розетки', status: 'Свободна до 11:30' },
  { id: '312', title: 'Аудитория 312', kind: 'room', building: 'Главный корпус', floor: 3, capacity: 16, equipment: 'Проектор', amenities: '—', status: 'Свободна до 13:30' },
  { id: '406', title: 'Аудитория 406', kind: 'room', building: 'Главный корпус', floor: 4, capacity: 36, equipment: 'Проектор', amenities: 'Розетки', status: 'Пара в 15:00', next: 'Дискретная математика • 15:00–15:50' },
  { id: '207', title: 'Лаборатория 207', kind: 'lab', building: 'Главный корпус', floor: 2, capacity: 20, equipment: 'Компьютеры', amenities: 'Розетки', status: 'Пара в 13:00', next: 'Базы данных • 13:00–14:50' },
  { id: '210', title: 'Аудитория 210', kind: 'room', building: 'Главный корпус', floor: 2, capacity: 26, equipment: 'Проектор', amenities: 'Розетки', status: 'Свободна' },
  { id: 'cw3', title: 'Коворкинг на 3 этаже', kind: 'cowork', building: 'Главный корпус', floor: 3, capacity: 40, equipment: '—', amenities: 'Розетки, Wi‑Fi', status: 'Открыт до 21:00' },
];

export const findRoom = (id: string) => rooms.find((r) => r.id === id);

/** Карточка любой аудитории: из списка выше или собранная по номеру (для всех комнат с плана). */
export function roomInfo(id: string): Room {
  const known = findRoom(id);
  if (known) return known;
  const n = parseInt(id, 10);
  const seed = Number.isNaN(n) ? 0 : n;
  return {
    id,
    title: `Аудитория ${id}`,
    kind: 'room',
    building: 'Главный корпус',
    floor: Number.isNaN(n) ? 1 : Math.floor(n / 100),
    capacity: 18 + (seed % 5) * 6,
    equipment: seed % 2 ? 'Проектор' : 'Доска',
    amenities: seed % 3 ? 'Розетки' : '—',
    status: 'Свободна',
  };
}

export const freeNow = [
  { id: '305', until: '13:00', meta: '3 этаж • 20 мест • розетки' },
  { id: '301', until: '12:30', meta: '3 этаж • 40 мест • проектор' },
  { id: '310', until: '11:30', meta: '3 этаж • 18 мест • розетки' },
];

export const freeAtTime = [
  { id: '305', until: '13:00', meta: '20 мест • розетки • проектор' },
  { id: '307', until: '14:00', meta: '24 места • розетки' },
  { id: '312', until: '13:30', meta: '16 мест • проектор' },
];

export const studyPlaces = [
  { id: 'cw3', title: 'Коворкинг на 3 этаже', meta: '3 этаж • рядом с ауд. 309', features: 'Розетки • беспроводной интернет' },
  { id: 'quiet', title: 'Тихая зона', meta: '2 этаж • рядом с библиотекой', features: 'Розетки • беспроводной интернет' },
  { id: 'rest', title: 'Зона отдыха', meta: '1 этаж • у главного входа', features: 'Беспроводной интернет' },
];

export const routeSteps = [
  { title: 'Дойдите до лифта', meta: 'Главный вход • 1 этаж', hint: 'От главного входа прямо по коридору', time: '1 этаж • около 1 минуты', heading: 'Идите к лифту' },
  { title: 'Поднимитесь на 3 этаж', meta: 'Лифт • переход между этажами', hint: 'Нажмите кнопку «3» в лифте', time: 'Лифт • около 1 минуты', heading: 'Поднимитесь на 3 этаж' },
  { title: 'Выйдите в коридор', meta: 'Поверните налево', hint: 'Из лифта поверните налево', time: '3 этаж • меньше минуты', heading: 'Выйдите в коридор' },
  { title: 'Аудитория 309', meta: 'Дверь слева по коридору', hint: 'Дверь слева по коридору', time: '3 этаж • вы на месте', heading: 'Аудитория 309' },
];

export type Contact = {
  id: string;
  name: string;
  role: 'teacher' | 'curator';
  subject: string;
  online: boolean;
  hours: string;
  dept: string;
  office: string;
  quick: string[];
};

export const contacts: Contact[] = [
  { id: 'sadykova', name: 'М. Садыкова', role: 'teacher', subject: 'Базы данных', online: true, hours: 'до 17:00', dept: 'Кафедра информационных систем', office: 'Главный корпус • 206', quick: ['По лабораторной', 'Срок сдачи', 'Консультация'] },
  { id: 'kasenova', name: 'А. Касенова', role: 'teacher', subject: 'Структуры данных', online: false, hours: '10:00–16:00', dept: 'Кафедра компьютерных наук', office: 'Главный корпус • 605', quick: ['По лекции', 'Срок сдачи', 'Консультация'] },
  { id: 'zhumabekov', name: 'Е. Жумабеков', role: 'teacher', subject: 'Алгоритмы', online: false, hours: '10:00–18:00', dept: 'Кафедра компьютерных наук', office: 'Главный корпус • 604', quick: ['По практике', 'Срок сдачи', 'Консультация'] },
  { id: 'imanova', name: 'Д. Иманова', role: 'curator', subject: 'Куратор группы SE-2201', online: true, hours: 'до 17:00', dept: 'Куратор группы SE-2201', office: 'Главный корпус • 101', quick: ['Группа', 'Расписание', 'Организация'] },
];

export const findContact = (id: string) => contacts.find((c) => c.id === id);

export type Message = { id: string; mine: boolean; text: string; time: string };

export const initialChats: Record<string, Message[]> = {
  sadykova: [
    { id: '1', mine: true, text: 'Здравствуйте! Что нужно приложить к лабораторной?', time: '09:21' },
    { id: '2', mine: false, text: 'Здравствуйте, Арман! Приложите схему таблиц и запросы. Срок сдачи сегодня до 23:59.', time: '09:27' },
    { id: '3', mine: true, text: 'Спасибо, всё понятно!', time: '09:30' },
  ],
  imanova: [
    { id: '1', mine: true, text: 'Здравствуйте! Подскажите, где посмотреть изменения расписания?', time: '09:10' },
    { id: '2', mine: false, text: 'Здравствуйте! Все переносы отображаются в расписании и в разделе уведомлений.', time: '09:18' },
    { id: '3', mine: true, text: 'Спасибо за помощь!', time: '09:22' },
  ],
};

export type RequestStatus = 'sent' | 'review' | 'answered';
export type Request = { id: string; title: string; to: string; date: string; status: RequestStatus };

export const initialRequests: Request[] = [
  { id: 'r1', title: 'Справка об обучении', to: 'Деканат', date: 'сегодня, 09:30', status: 'sent' },
  { id: 'r2', title: 'Расписание консультаций', to: 'Куратор', date: '13 октября', status: 'review' },
  { id: 'r3', title: 'Перенос практики', to: 'Куратор', date: '10 октября', status: 'answered' },
];

export const requestTopics = ['Справка об обучении', 'Академический отпуск', 'Перевод в другую группу', 'Пересдача', 'Другое'];

export type Notice = {
  id: string;
  title: string;
  text: string;
  tag: string;
  tone: 'primary' | 'warning' | 'success';
  icon: 'calendar' | 'bell' | 'check';
  ago: string;
  section: 'today' | 'earlier';
  href: string;
};

export const initialNotices: Notice[] = [
  { id: 'n1', title: 'Изменилась аудитория', text: 'Английский язык • завтра, 10:00', tag: 'Расписание', tone: 'primary', icon: 'calendar', ago: '10 мин', section: 'today', href: '/schedule/change' },
  { id: 'n2', title: 'Срок сдачи сегодня', text: 'Задание по базам данных • 23:59', tag: 'Напоминание', tone: 'warning', icon: 'bell', ago: '41 мин', section: 'today', href: '/tasks/t-db' },
  { id: 'n3', title: 'Задача завершена', text: 'Лабораторная по программированию', tag: '', tone: 'success', icon: 'check', ago: 'Вчера', section: 'earlier', href: '/tasks/t-lab3' },
];

export type Booking = { id: string; roomId: string; date: string; time: string; purpose: string; active: boolean };

export const initialBookings: Booking[] = [
  { id: 'b-305', roomId: '305', date: 'Сегодня, 14 октября', time: '11:50 – 12:50', purpose: 'Самоподготовка', active: true },
  { id: 'b-210', roomId: '210', date: '10 октября', time: '14:00 – 15:00', purpose: 'Самоподготовка', active: false },
  { id: 'b-207', roomId: '207', date: '6 октября', time: '12:00 – 13:00', purpose: 'Командная работа', active: false },
];

export const groups = [
  { id: 'SE-2201', program: 'Программная инженерия', course: 3 },
  { id: 'SE-2202', program: 'Программная инженерия', course: 3 },
  { id: 'IS-2201', program: 'Информационные системы', course: 3 },
  { id: 'CS-2301', program: 'Компьютерные науки', course: 2 },
];

export const semesters = [
  { id: 'autumn', title: 'Осенний семестр', hint: 'Текущий учебный период' },
  { id: 'spring', title: 'Весенний семестр', hint: 'Следующий учебный период' },
];

export const languages = [
  { id: 'ru', title: 'Русский', hint: 'Русский', short: 'RU' },
  { id: 'kk', title: 'Қазақша', hint: 'Казахский', short: 'KZ' },
  { id: 'en', title: 'English', hint: 'Английский', short: 'EN' },
] as const;

export type LangId = (typeof languages)[number]['id'];
