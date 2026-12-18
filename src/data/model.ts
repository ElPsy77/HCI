/**
 * Модель данных MVP. Всё, что вводит студент, хранится на телефоне (AsyncStorage).
 * Справочники (аудитории, места для учёбы, темы заявок) — общие для всех.
 */
import { addDays, at, hhmm, nowMin, relDateTime, sameDay, startOfDay, toMin, weekdayOf } from '../lib/time';
import { floorOf, mainFloors } from './floors';

/* ---------- Типы ---------- */

export type ClassKind = 'lecture' | 'lab' | 'seminar' | 'practice';
export const kindLabel: Record<ClassKind, string> = {
  lecture: 'Лекция',
  lab: 'Лабораторная',
  seminar: 'Семинар',
  practice: 'Практика',
};

export type Profile = { name: string; studentId: string; group: string; program: string; course: number };

/** Занятие из расписания. Повторяется каждую неделю. weekday: 1 = ПН … 7 = ВС. */
export type Lesson = {
  id: string;
  weekday: number;
  start: string;
  end: string;
  title: string;
  kind: ClassKind;
  teacher: string;
  roomId: string;
};

export type Subtask = { id: string; title: string; done: boolean };
export type Task = {
  id: string;
  title: string;
  subject: string;
  description: string;
  /** ISO-строка срока сдачи. */
  due: string;
  done: boolean;
  doneAt?: string;
  subtasks: Subtask[];
  /** За сколько минут напомнить (0 — без напоминания). */
  remind: number;
};
export type TaskStatus = 'done' | 'overdue' | 'today' | 'upcoming';

export type Booking = { id: string; roomId: string; start: string; end: string; purpose: string };

export type ContactRole = 'teacher' | 'curator' | 'dean' | 'other';
export const roleLabel: Record<ContactRole, string> = {
  teacher: 'Преподаватель',
  curator: 'Куратор',
  dean: 'Деканат',
  other: 'Контакт',
};
export type Contact = {
  id: string;
  name: string;
  role: ContactRole;
  subject: string;
  email: string;
  phone: string;
  telegram: string;
  office: string;
  hours: string;
};

export type RequestStatus = 'sent' | 'review' | 'answered' | 'closed';
export const requestStatusLabel: Record<RequestStatus, string> = { sent: 'Отправлено', review: 'На рассмотрении', answered: 'Есть ответ', closed: 'Закрыто' };
export type UniRequest = {
  id: string;
  topic: string;
  details: string;
  toName: string;
  toEmail: string;
  createdAt: string;
  status: RequestStatus;
  note?: string;
  /** Как отправлено: письмом с почты студента или через Orbis (попадает во входящие панели деканата). */
  channel?: 'email' | 'app';
  fromName?: string;
  fromGroup?: string;
  /** Ответ деканата из панели (демо). */
  answer?: string;
  answeredAt?: string;
  /** Демо: заявка другого студента — видна только во входящих панели деканата. */
  other?: boolean;
};

/* ---------- Данные панели деканата (демо) ---------- */

export type Announcement = {
  id: string;
  title: string;
  text: string;
  /** 'all' или код группы. */
  audience: string;
  important: boolean;
  createdAt: string;
};

export type Closure = { id: string; roomId: string; from: string; to: string; reason: string };

export type GroupSchedule = { lessons: Lesson[]; publishedAt?: string; updatedAt?: string };

export const closureReasons = ['Ремонт', 'Мероприятие', 'Экзамен', 'Другое'];

export const announcementFor = (a: Announcement, group?: string) => a.audience === 'all' || (!!group && a.audience.toLowerCase() === group.toLowerCase());

export function activeClosure(roomId: string, start: Date, end: Date, closures: Closure[]) {
  return closures.find((c) => c.roomId === roomId && new Date(c.from).getTime() < end.getTime() && start.getTime() < new Date(c.to).getTime());
}

/* ---------- Справочники ---------- */

export const requestTopics = ['Справка об обучении', 'Справка для военкомата', 'Пересдача', 'Академический отпуск', 'Перевод в другую группу', 'Другое'];

export const remindOptions = [
  { value: 0, label: 'Без напоминания' },
  { value: 60, label: 'За 1 час до срока' },
  { value: 180, label: 'За 3 часа до срока' },
  { value: 1440, label: 'За 1 день до срока' },
];
export const remindLabel = (m: number) => remindOptions.find((o) => o.value === m)?.label ?? `За ${m} мин`;

export const BUILDING = 'Главный корпус';

export type Room = {
  id: string;
  title: string;
  kind: 'room' | 'lab' | 'cowork';
  floor: number;
  capacity: number;
  equipment: string;
  amenities: string;
};

/** Все аудитории с планов этажей. Вместимость и оснащение — примерные. */
export const allRoomIds = mainFloors.flatMap((f) => f.rooms.map((r) => r.id).filter((x): x is string => !!x));

const special: Record<string, Partial<Room>> = {
  '207': { title: 'Лаборатория 207', kind: 'lab', equipment: 'Компьютеры' },
  '210': { capacity: 60 },
  '301': { capacity: 40 },
  cw3: { title: 'Коворкинг на 3 этаже', kind: 'cowork', floor: 3, capacity: 40, equipment: '—', amenities: 'Розетки, Wi‑Fi' },
};

export function roomInfo(id: string): Room {
  const n = parseInt(id, 10);
  const seed = Number.isNaN(n) ? 0 : n;
  return {
    id,
    title: `Аудитория ${id}`,
    kind: 'room',
    floor: Number.isNaN(n) ? 1 : Math.floor(n / 100),
    capacity: 18 + (seed % 5) * 6,
    equipment: seed % 2 ? 'Проектор' : 'Доска',
    amenities: seed % 3 ? 'Розетки' : '—',
    ...special[id],
  };
}

export const isKnownRoom = (id: string) => allRoomIds.includes(id) || id in special;

export const studyPlaces = [
  { id: 'cw3', title: 'Коворкинг на 3 этаже', meta: '3 этаж • у атриума', features: 'Розетки • Wi‑Fi' },
  { id: 'lib5', title: 'Библиотека', meta: '5 этаж', features: 'Тихая зона • Wi‑Fi' },
  { id: 'hall1', title: 'Холл у входа', meta: '1 этаж', features: 'Wi‑Fi' },
];

/* ---------- Производные данные ---------- */

export function taskStatus(t: Task, now = new Date()): TaskStatus {
  if (t.done) return 'done';
  const due = new Date(t.due);
  if (due.getTime() < now.getTime()) return 'overdue';
  if (sameDay(due, now)) return 'today';
  return 'upcoming';
}

export const taskDueLabel = (t: Task, now = new Date()) => relDateTime(new Date(t.due), now);

export const sortTasks = (ts: Task[]) => [...ts].sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());

export const lessonsOnWeekday = (ls: Lesson[], weekday: number) =>
  ls.filter((l) => l.weekday === weekday).sort((a, b) => toMin(a.start) - toMin(b.start));

export const lessonsOn = (ls: Lesson[], d: Date) => lessonsOnWeekday(ls, weekdayOf(d));

/** Текущее или ближайшее занятие (в пределах недели) и дата, на которую оно приходится. */
export function nextLesson(ls: Lesson[], now = new Date()): { lesson: Lesson; date: Date; ongoing: boolean } | undefined {
  for (let i = 0; i < 7; i++) {
    const day = addDays(startOfDay(now), i);
    const list = lessonsOn(ls, day);
    for (const l of list) {
      if (i === 0 && toMin(l.end) <= nowMin(now)) continue;
      const ongoing = i === 0 && toMin(l.start) <= nowMin(now);
      return { lesson: l, date: at(day, l.start), ongoing };
    }
  }
  return undefined;
}

/** Окна между парами от 40 минут. */
export function gapsOn(ls: Lesson[], d: Date) {
  const list = lessonsOn(ls, d);
  const gaps: { from: string; to: string; minutes: number; before: Lesson; after: Lesson }[] = [];
  for (let i = 1; i < list.length; i++) {
    const m = toMin(list[i].start) - toMin(list[i - 1].end);
    if (m >= 40) gaps.push({ from: list[i - 1].end, to: list[i].start, minutes: m, before: list[i - 1], after: list[i] });
  }
  return gaps;
}

export const bookingActive = (b: Booking, now = new Date()) => new Date(b.end).getTime() > now.getTime();
export const bookingLabel = (b: Booking, now = new Date()) =>
  `${relDateTime(new Date(b.start), now).split(',')[0]}, ${hhmm(new Date(b.start))} – ${hhmm(new Date(b.end))}`;

const overlaps = (a1: number, a2: number, b1: number, b2: number) => a1 < b2 && b1 < a2;

/**
 * Занятость аудитории в интервале по данным, которые есть на телефоне:
 * ваше расписание и ваши брони. В серверной версии сюда добавится общая загрузка.
 */
export function roomBusy(roomId: string, start: Date, end: Date, lessons: Lesson[], bookings: Booking[], closures: Closure[] = []) {
  const s = start.getTime();
  const e = end.getTime();
  const cl = activeClosure(roomId, start, end, closures);
  if (cl) return { busy: true as const, closed: true as const, reason: `Закрыта деканатом: ${cl.reason.toLowerCase()}` };
  const b = bookings.find((x) => x.roomId === roomId && overlaps(s, e, new Date(x.start).getTime(), new Date(x.end).getTime()));
  if (b) return { busy: true as const, reason: `Ваша бронь ${hhmm(new Date(b.start))}–${hhmm(new Date(b.end))}` };
  const day = startOfDay(start);
  const l = lessonsOn(lessons, start).find(
    (x) => x.roomId === roomId && overlaps(s, e, at(day, x.start).getTime(), at(day, x.end).getTime()),
  );
  if (l) return { busy: true as const, reason: `${l.title} ${l.start}–${l.end}` };
  return { busy: false as const };
}

/** Следующее событие в аудитории сегодня (ваша пара или бронь) — «свободна до …». */
export function roomFreeUntil(roomId: string, now: Date, lessons: Lesson[], bookings: Booking[], closures: Closure[] = []) {
  const times: number[] = [];
  for (const c of closures) {
    const f = new Date(c.from);
    if (c.roomId === roomId && sameDay(f, now) && f.getTime() > now.getTime()) times.push(f.getHours() * 60 + f.getMinutes());
  }
  for (const l of lessonsOn(lessons, now)) if (l.roomId === roomId && toMin(l.start) > nowMin(now)) times.push(toMin(l.start));
  for (const b of bookings) {
    const s = new Date(b.start);
    if (b.roomId === roomId && sameDay(s, now) && s.getTime() > now.getTime()) times.push(s.getHours() * 60 + s.getMinutes());
  }
  return times.length ? Math.min(...times) : undefined;
}

/* ---------- Уведомления внутри приложения ---------- */

export type Notice = {
  id: string;
  title: string;
  text: string;
  tag: string;
  tone: 'primary' | 'warning' | 'success' | 'danger';
  icon: 'calendar' | 'bell' | 'check' | 'alert-circle' | 'map-pin' | 'mail';
  at: Date;
  href: string;
};

export function buildNotices(
  s: { lessons: Lesson[]; tasks: Task[]; bookings: Booking[]; requests: UniRequest[]; announcements?: Announcement[]; group?: string },
  now = new Date(),
): Notice[] {
  const out: Notice[] = [];
  for (const a of s.announcements ?? []) {
    if (announcementFor(a, s.group) && now.getTime() - new Date(a.createdAt).getTime() < 14 * 86400000)
      out.push({ id: `ann-${a.id}`, title: a.title, text: a.text, tag: a.important ? 'Важно • деканат' : 'Деканат', tone: a.important ? 'danger' : 'primary', icon: 'bell', at: new Date(a.createdAt), href: `/home/news/${a.id}` });
  }
  for (const t of s.tasks) {
    const st = taskStatus(t, now);
    const due = new Date(t.due);
    if (st === 'overdue') out.push({ id: `od-${t.id}`, title: 'Срок сдачи прошёл', text: `${t.title} • ${taskDueLabel(t, now)}`, tag: 'Дедлайн', tone: 'danger', icon: 'alert-circle', at: due, href: `/tasks/${t.id}` });
    else if (st !== 'done' && due.getTime() - now.getTime() < 36 * 3600000)
      out.push({ id: `soon-${t.id}-${t.due}`, title: st === 'today' ? 'Срок сдачи сегодня' : 'Срок сдачи завтра', text: `${t.title} • ${taskDueLabel(t, now)}`, tag: 'Напоминание', tone: 'warning', icon: 'bell', at: new Date(Math.min(now.getTime(), due.getTime() - 3600000)), href: `/tasks/${t.id}` });
    else if (st === 'done' && t.doneAt && now.getTime() - new Date(t.doneAt).getTime() < 3 * 86400000)
      out.push({ id: `done-${t.id}`, title: 'Задача выполнена', text: t.title, tag: '', tone: 'success', icon: 'check', at: new Date(t.doneAt), href: `/tasks/${t.id}` });
  }
  const nl = nextLesson(s.lessons, now);
  if (nl && sameDay(nl.date, now)) {
    out.push({
      id: `ls-${nl.lesson.id}-${nl.date.toDateString()}`,
      title: nl.ongoing ? 'Сейчас идёт занятие' : 'Следующее занятие',
      text: `${nl.lesson.title} • ${nl.lesson.start}, ауд. ${nl.lesson.roomId}`,
      tag: 'Расписание',
      tone: 'primary',
      icon: 'calendar',
      at: new Date(Math.min(now.getTime(), nl.date.getTime())),
      href: `/schedule/class/${nl.lesson.id}`,
    });
  }
  for (const b of s.bookings) {
    const st = new Date(b.start);
    if (bookingActive(b, now) && st.getTime() - now.getTime() < 24 * 3600000)
      out.push({ id: `bk-${b.id}`, title: 'Бронь аудитории', text: `Ауд. ${b.roomId} • ${bookingLabel(b, now)}`, tag: 'Карта', tone: 'primary', icon: 'map-pin', at: new Date(Math.min(now.getTime(), st.getTime())), href: '/map/bookings' });
  }
  for (const r of s.requests) {
    if (r.answeredAt && r.answer && (r.status === 'answered' || r.status === 'closed'))
      out.push({ id: `ans-${r.id}-${r.answeredAt}`, title: 'Деканат ответил на заявку', text: `${r.topic}: ${r.answer}`, tag: 'Заявки', tone: 'success', icon: 'mail', at: new Date(r.answeredAt), href: `/profile/request/${r.id}` });
    else if (r.status === 'review')
      out.push({ id: `rv-${r.id}`, title: 'Заявка на рассмотрении', text: r.topic, tag: 'Заявки', tone: 'primary', icon: 'mail', at: new Date(r.createdAt), href: `/profile/request/${r.id}` });
    if (r.status === 'sent' && now.getTime() - new Date(r.createdAt).getTime() > 3 * 86400000)
      out.push({ id: `rq-${r.id}`, title: 'Нет ответа на заявку', text: `${r.topic} • отправлена ${relDateTime(new Date(r.createdAt), now)}`, tag: 'Заявки', tone: 'warning', icon: 'mail', at: new Date(r.createdAt), href: '/profile/requests' });
  }
  return out.sort((a, b) => b.at.getTime() - a.at.getTime());
}

/** Аудитории, свободные в интервале по вашим данным (ваши пары и брони). */
export function freeRooms(start: Date, end: Date, lessons: Lesson[], bookings: Booking[], floor?: number, closures: Closure[] = []) {
  return allRoomIds.filter((id) => (floor ? roomInfo(id).floor === floor : true) && !roomBusy(id, start, end, lessons, bookings, closures).busy);
}

/* ---------- Маршрут по плану этажа ---------- */

export type RouteStep = { title: string; hint: string; meta: string };

/**
 * Пошаговый маршрут от главного входа до аудитории, построенный по плану этажа:
 * ближайшая к аудитории лестница и сторона коридора. Направления — по схеме.
 */
export function routeSteps(roomId: string): RouteStep[] {
  const floor = mainFloors.find((f) => f.rooms.some((r) => r.id === roomId));
  const info = roomInfo(roomId);
  if (!floor) {
    return [
      { title: 'Главный вход', hint: 'ул. Манаса, 34/1', meta: 'Старт' },
      { title: info.title, hint: 'Этой аудитории нет на схеме — уточните у охраны или на информационном стенде.', meta: 'Финиш' },
    ];
  }
  const room = floor.rooms.find((r) => r.id === roomId)!;
  const cx = (room.box[0] + room.box[2]) / 2;
  const cy = (room.box[1] + room.box[3]) / 2;
  const near = floor.stairs.reduce(
    (best, s) => {
      const d = Math.hypot(s[0] - cx, s[1] - cy);
      return d < best.d ? { s, d } : best;
    },
    { s: floor.stairs[0] ?? [cx, cy], d: Infinity },
  );
  const xs = floor.wings.flatMap((w) => [w[0], w[2]]);
  const ys = floor.wings.flatMap((w) => [w[1], w[3]]);
  const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
  const side = `${cy < midY ? 'верхней' : 'нижней'} части схемы, ${cx < midX ? 'слева' : 'справа'}`;
  const far = near.d > 160;
  // Примерно: 100 единиц схемы ≈ 12 м, 70 м/мин шагом.
  const walkMin = Math.max(1, Math.round((near.d * 0.12) / 70));
  const steps: RouteStep[] = [{ title: 'Главный вход', hint: 'ул. Манаса, 34/1 — пройдите турникеты в холл.', meta: 'Старт • 1 этаж' }];
  if (floor.n > 1) {
    steps.push({
      title: `Поднимитесь на ${floor.n} этаж`,
      hint: floor.n >= 4 ? 'Удобнее на лифте, он у центральной лестницы.' : 'По лестнице или на лифте.',
      meta: `≈ ${floor.n >= 4 ? 1 + Math.ceil(floor.n / 4) : floor.n - 1} мин`,
    });
  }
  steps.push({
    title: far ? 'Пройдите по коридору' : 'От лестницы сразу к аудитории',
    hint: `Аудитория в ${side}. Ориентир — подсвеченная на схеме лестница.`,
    meta: `≈ ${walkMin} мин`,
  });
  steps.push({ title: info.title, hint: `${floor.n} этаж • ${BUILDING}`, meta: 'Финиш' });
  return steps;
}

export const routeMinutes = (roomId: string) => {
  const f = floorOf(roomId) ?? 1;
  return 1 + (f > 1 ? (f >= 4 ? 1 + Math.ceil(f / 4) : f - 1) : 0) + 1;
};

export const requestStatusTone: Record<RequestStatus, 'primary' | 'warning' | 'success' | 'neutral'> = { sent: 'primary', review: 'warning', answered: 'success', closed: 'neutral' };
