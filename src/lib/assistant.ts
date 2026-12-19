import type { Booking, Closure, Lesson, Profile, Task } from '../data/model';
import { WEEKDAYS_FULL, WEEKDAYS_SHORT, weekdayOf } from './time';

/**
 * Адрес сервиса ассистента (функция Vercel). Можно переопределить при сборке через
 * EXPO_PUBLIC_ASSISTANT_URL (GitHub Actions → переменная репозитория ASSISTANT_URL).
 */
export const ASSISTANT_URL = (process.env.EXPO_PUBLIC_ASSISTANT_URL || 'https://orbis-iitu-assistant.vercel.app').replace(/\/$/, '');

export type ChatTurn = { role: 'user' | 'model'; text: string };

const iso = (d: Date) => {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const p = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}${sign}${p(off / 60)}:${p(off % 60)}`;
};

/** Данные студента, которые уходят ассистенту: только то, что нужно для ответа, и без ФИО. */
export function buildContext(o: { now: Date; profile?: Profile | null; lessons: Lesson[]; tasks: Task[]; bookings: Booking[]; closures: Closure[]; share: boolean }) {
  const base = { now: iso(o.now), weekday: WEEKDAYS_FULL[weekdayOf(o.now) - 1] };
  if (!o.share) return base;
  return {
    ...base,
    group: o.profile?.group,
    course: o.profile?.course,
    lessons: [...o.lessons]
      .sort((a, b) => a.weekday - b.weekday || a.start.localeCompare(b.start))
      .map((l) => ({ day: WEEKDAYS_SHORT[l.weekday - 1], start: l.start, end: l.end, title: l.title, room: l.roomId, teacher: l.teacher, kind: l.kind })),
    tasks: o.tasks
      .filter((t) => !t.done)
      .sort((a, b) => a.due.localeCompare(b.due))
      .slice(0, 15)
      .map((t) => ({ title: t.title, due: iso(new Date(t.due)), course: t.subject, done: t.done })),
    bookings: o.bookings
      .filter((b) => new Date(b.end).getTime() > o.now.getTime())
      .map((b) => ({ room: b.roomId, start: iso(new Date(b.start)), end: iso(new Date(b.end)) })),
    closures: o.closures
      .filter((c) => new Date(c.to).getTime() > o.now.getTime())
      .map((c) => ({ room: c.roomId, until: iso(new Date(c.to)), reason: c.reason })),
  };
}

export async function askAssistant(message: string, history: ChatTurn[], context: object, signal?: AbortSignal) {
  if (!ASSISTANT_URL) throw new Error('Ассистент не подключён в этой сборке.');
  const res = await fetch(`${ASSISTANT_URL}/api/assistant`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message, history: history.slice(-6), context }),
    signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Ошибка ${res.status}`);
  return data as { id: string; answer: string; model: string; ms: number };
}
