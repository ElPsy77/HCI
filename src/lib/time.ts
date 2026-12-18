/** Работа с датами без библиотек: всё по локальному времени телефона. */

export const WEEKDAYS_SHORT = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
export const WEEKDAYS_FULL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONTHS_SHORT = ['янв.', 'фев.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сен.', 'окт.', 'ноя.', 'дек.'];

/** День недели 1 = понедельник … 7 = воскресенье. */
export const weekdayOf = (d: Date) => ((d.getDay() + 6) % 7) + 1;

export const pad = (n: number) => String(n).padStart(2, '0');
export const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** '10:30' → минуты от начала суток. */
export const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
};
export const fromMin = (m: number) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
export const nowMin = (d = new Date()) => d.getHours() * 60 + d.getMinutes();

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
export const sameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime();

/** Понедельник недели, в которую попадает дата. */
export const mondayOf = (d: Date) => addDays(startOfDay(d), 1 - weekdayOf(d));

/** Дата + время 'HH:MM' → Date. */
export const at = (day: Date, time: string) => {
  const m = toMin(time);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(m / 60), m % 60);
};

export const dayMonth = (d: Date) => `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
export const dayMonthShort = (d: Date) => `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
export const fullDate = (d: Date) => `${WEEKDAYS_FULL[weekdayOf(d) - 1]}, ${dayMonth(d)}`;

/** «Сегодня», «Завтра», «Вчера» или «18 окт.». */
export function relDay(d: Date, now = new Date()) {
  const diff = Math.round((startOfDay(d).getTime() - startOfDay(now).getTime()) / 86400000);
  if (diff === 0) return 'Сегодня';
  if (diff === 1) return 'Завтра';
  if (diff === -1) return 'Вчера';
  return dayMonthShort(d);
}

/** «Сегодня, 18:00». */
export const relDateTime = (d: Date, now = new Date()) => `${relDay(d, now)}, ${hhmm(d)}`;

/** «через 25 мин», «через 2 ч 10 мин». */
export function inTime(minutes: number) {
  if (minutes < 1) return 'сейчас';
  if (minutes < 60) return `через ${minutes} мин`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `через ${h} ч ${m} мин` : `через ${h} ч`;
}

/** «2 мин назад», «3 ч назад», «вчера». */
export function ago(d: Date, now = new Date()) {
  const min = Math.round((now.getTime() - d.getTime()) / 60000);
  if (min < 1) return 'только что';
  if (min < 60) return `${min} мин`;
  if (min < 60 * 24) return `${Math.floor(min / 60)} ч`;
  return relDay(d, now) === 'Вчера' ? 'Вчера' : dayMonthShort(d);
}

export function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 5) return 'Доброй ночи';
  if (h < 12) return 'Доброе утро';
  if (h < 18) return 'Добрый день';
  return 'Добрый вечер';
}

/** Склонение: plural(3, ['занятие','занятия','занятий']). */
export function plural(n: number, forms: [string, string, string]) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

export const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
