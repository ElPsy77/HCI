import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { demoBookings, demoContacts, demoLessons, demoRequests, demoTasks } from '../data/demo';
import {
  Booking,
  buildNotices,
  Contact,
  Lesson,
  Notice,
  Profile,
  RequestStatus,
  roomBusy,
  Task,
  UniRequest,
} from '../data/model';
import { syncNotifications } from '../lib/notify';
import { uid } from '../lib/time';

export type Settings = {
  remindClass: boolean;
  remindMinutes: 15 | 30;
  remindDeadlines: boolean;
};

type Data = {
  profile: Profile | null;
  lessons: Lesson[];
  tasks: Task[];
  bookings: Booking[];
  contacts: Contact[];
  requests: UniRequest[];
  favorites: string[];
  readIds: string[];
  settings: Settings;
};

const empty: Data = {
  profile: null,
  lessons: [],
  tasks: [],
  bookings: [],
  contacts: [],
  requests: [],
  favorites: [],
  readIds: [],
  settings: { remindClass: true, remindMinutes: 15, remindDeadlines: true },
};

type Store = Data & {
  ready: boolean;
  loggedIn: boolean;
  /** Текущее время; обновляется раз в минуту, чтобы статусы «сейчас/через N мин» были живыми. */
  now: Date;

  createProfile: (p: Profile, withDemo: boolean) => void;
  updateProfile: (p: Partial<Profile>) => void;
  logout: () => void;
  resetAll: () => void;
  loadDemo: () => void;

  saveLesson: (l: Omit<Lesson, 'id'> & { id?: string }) => void;
  deleteLesson: (id: string) => void;

  saveTask: (t: Omit<Task, 'id' | 'done' | 'subtasks'> & { id?: string }) => string;
  toggleTaskDone: (id: string) => void;
  toggleSubtask: (taskId: string, subId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  deleteTask: (id: string) => void;

  toggleFavorite: (roomId: string) => void;

  /** Возвращает бронь или текст ошибки, если время занято. */
  addBooking: (b: Omit<Booking, 'id'>) => Booking | string;
  cancelBooking: (id: string) => void;

  saveContact: (c: Omit<Contact, 'id'> & { id?: string }) => string;
  deleteContact: (id: string) => void;

  addRequest: (r: Omit<UniRequest, 'id' | 'createdAt' | 'status'>) => UniRequest;
  setRequestStatus: (id: string, status: RequestStatus, note?: string) => void;
  deleteRequest: (id: string) => void;

  notices: Notice[];
  unread: number;
  markAllRead: () => void;

  updateSettings: (p: Partial<Settings>) => void;
};

const Ctx = createContext<Store | null>(null);
const KEY = 'orbis.mvp.v1';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Data>(empty);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const s = JSON.parse(raw) as Partial<Data>;
        setData({ ...empty, ...s, settings: { ...empty.settings, ...s.settings } });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [ready, data]);

  // Пересоздаём локальные напоминания, когда меняются задачи, расписание или настройки.
  useEffect(() => {
    if (!ready || !data.profile) return;
    syncNotifications({
      tasks: data.tasks,
      lessons: data.lessons,
      remindDeadlines: data.settings.remindDeadlines,
      remindClass: data.settings.remindClass,
      remindMinutes: data.settings.remindMinutes,
    });
  }, [ready, data.profile, data.tasks, data.lessons, data.settings]);

  const patch = useCallback((fn: (d: Data) => Partial<Data>) => setData((d) => ({ ...d, ...fn(d) })), []);

  const notices = useMemo(() => buildNotices(data, now), [data, now]);

  const value = useMemo<Store>(() => {
    const demo = () => ({
      lessons: demoLessons(),
      tasks: demoTasks(),
      bookings: demoBookings(),
      contacts: demoContacts(),
      requests: demoRequests(),
      favorites: ['309', '207', 'cw3'],
    });
    return {
      ...data,
      ready,
      loggedIn: !!data.profile,
      now,

      createProfile: (p, withDemo) => setData({ ...empty, profile: p, settings: data.settings, ...(withDemo ? demo() : {}) }),
      updateProfile: (p) => patch((d) => ({ profile: d.profile ? { ...d.profile, ...p } : null })),
      logout: () => patch(() => ({ profile: null })),
      resetAll: () => setData(empty),
      loadDemo: () => patch(() => demo()),

      saveLesson: (l) =>
        patch((d) => {
          if (l.id) return { lessons: d.lessons.map((x) => (x.id === l.id ? { ...x, ...l, id: x.id } : x)) };
          return { lessons: [...d.lessons, { ...l, id: uid('ls') }] };
        }),
      deleteLesson: (id) => patch((d) => ({ lessons: d.lessons.filter((x) => x.id !== id) })),

      saveTask: (t) => {
        const id = t.id ?? uid('t');
        patch((d) =>
          t.id
            ? { tasks: d.tasks.map((x) => (x.id === t.id ? { ...x, ...t, id: x.id } : x)) }
            : { tasks: [{ ...t, id, done: false, subtasks: [] }, ...d.tasks] },
        );
        return id;
      },
      toggleTaskDone: (id) =>
        patch((d) => ({
          tasks: d.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  done: !t.done,
                  doneAt: !t.done ? new Date().toISOString() : undefined,
                  subtasks: !t.done ? t.subtasks.map((s) => ({ ...s, done: true })) : t.subtasks,
                }
              : t,
          ),
        })),
      toggleSubtask: (taskId, subId) =>
        patch((d) => ({
          tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, subtasks: t.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)) } : t)),
        })),
      addSubtask: (taskId, title) =>
        patch((d) => ({
          tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, subtasks: [...t.subtasks, { id: uid('s'), title, done: false }] } : t)),
        })),
      deleteTask: (id) => patch((d) => ({ tasks: d.tasks.filter((t) => t.id !== id) })),

      toggleFavorite: (roomId) =>
        patch((d) => ({ favorites: d.favorites.includes(roomId) ? d.favorites.filter((x) => x !== roomId) : [...d.favorites, roomId] })),

      addBooking: (b) => {
        const start = new Date(b.start);
        const end = new Date(b.end);
        if (start.getTime() < Date.now() - 5 * 60000) return 'Это время уже прошло';
        const mine = data.bookings.find((x) => new Date(x.start).getTime() < end.getTime() && start.getTime() < new Date(x.end).getTime());
        if (mine) return `У вас уже есть бронь в это время: ауд. ${mine.roomId}`;
        const busy = roomBusy(b.roomId, start, end, data.lessons, []);
        if (busy.busy) return `В это время в аудитории занятие: ${busy.reason}`;
        const booking = { ...b, id: uid('b') };
        patch((d) => ({ bookings: [booking, ...d.bookings] }));
        return booking;
      },
      cancelBooking: (id) => patch((d) => ({ bookings: d.bookings.filter((b) => b.id !== id) })),

      saveContact: (c) => {
        const id = c.id ?? uid('c');
        patch((d) => (c.id ? { contacts: d.contacts.map((x) => (x.id === c.id ? { ...x, ...c, id: x.id } : x)) } : { contacts: [...d.contacts, { ...c, id }] }));
        return id;
      },
      deleteContact: (id) => patch((d) => ({ contacts: d.contacts.filter((x) => x.id !== id) })),

      addRequest: (r) => {
        const req: UniRequest = { ...r, id: uid('r'), createdAt: new Date().toISOString(), status: 'sent' };
        patch((d) => ({ requests: [req, ...d.requests] }));
        return req;
      },
      setRequestStatus: (id, status, note) =>
        patch((d) => ({ requests: d.requests.map((r) => (r.id === id ? { ...r, status, note: note ?? r.note } : r)) })),
      deleteRequest: (id) => patch((d) => ({ requests: d.requests.filter((r) => r.id !== id) })),

      notices,
      unread: notices.filter((n) => !data.readIds.includes(n.id)).length,
      markAllRead: () => patch(() => ({ readIds: notices.map((n) => n.id) })),

      updateSettings: (p) => patch((d) => ({ settings: { ...d.settings, ...p } })),
    };
  }, [data, ready, now, notices, patch]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
