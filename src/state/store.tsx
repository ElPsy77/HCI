import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Booking,
  initialBookings,
  initialChats,
  initialNotices,
  initialRequests,
  initialTasks,
  LangId,
  Message,
  Notice,
  Request,
  student,
  Task,
} from '../data/mock';

type Settings = {
  remindClass: boolean;
  remindMinutes: 15 | 30;
  remindDeadlines: boolean;
  remindChanges: boolean;
  theme: 'light' | 'dark' | 'system';
};

type Store = {
  ready: boolean;
  loggedIn: boolean;
  login: (group: string) => void;
  logout: () => void;
  group: string;
  setGroup: (g: string) => void;
  semester: string;
  setSemester: (s: string) => void;
  lang: LangId;
  setLang: (l: LangId) => void;

  tasks: Task[];
  toggleTaskDone: (id: string) => void;
  toggleSubtask: (taskId: string, subId: string) => void;
  addTask: (t: { title: string; subject: string; date: string; time: string; reminder: string }) => void;
  deleteTask: (id: string) => void;

  favorites: string[];
  toggleFavorite: (roomId: string) => void;

  bookings: Booking[];
  addBooking: (b: Omit<Booking, 'id' | 'active'>) => Booking;

  notices: Notice[];
  unread: number;
  markAllRead: () => void;

  chats: Record<string, Message[]>;
  sendMessage: (contactId: string, text: string) => void;

  requests: Request[];
  addRequest: (title: string, to: string) => void;

  settings: Settings;
  updateSettings: (p: Partial<Settings>) => void;

  reminderShown: boolean;
  setReminderShown: () => void;
};

const tagFor: Record<string, string> = {
  'Методы исследования': 'Исследования',
  'Взаимодействие человека и компьютера': 'Дизайн',
};

const Ctx = createContext<Store | null>(null);
const KEY = 'orbis.store.v1';

const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [group, setGroup] = useState(student.group);
  const [semester, setSemester] = useState('autumn');
  const [lang, setLang] = useState<LangId>('ru');
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [favorites, setFavorites] = useState<string[]>(['309', '207', 'cw3']);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const notices: Notice[] = initialNotices;
  const [readIds, setReadIds] = useState<string[]>([]);
  const [chats, setChats] = useState<Record<string, Message[]>>(initialChats);
  const [requests, setRequests] = useState<Request[]>(initialRequests);
  const [settings, setSettings] = useState<Settings>({
    remindClass: true,
    remindMinutes: 15,
    remindDeadlines: true,
    remindChanges: true,
    theme: 'light',
  });
  const [reminderShown, setReminderShownState] = useState(false);

  // Сохраняем данные между запусками, чтобы изменения не терялись.
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const s = JSON.parse(raw);
        if (typeof s.loggedIn === 'boolean') setLoggedIn(s.loggedIn);
        if (s.group) setGroup(s.group);
        if (s.semester) setSemester(s.semester);
        if (s.lang) setLang(s.lang);
        if (Array.isArray(s.tasks)) setTasks(s.tasks);
        if (Array.isArray(s.favorites)) setFavorites(s.favorites);
        if (Array.isArray(s.bookings)) setBookings(s.bookings);
        if (Array.isArray(s.readIds)) setReadIds(s.readIds);
        if (s.chats) setChats(s.chats);
        if (Array.isArray(s.requests)) setRequests(s.requests);
        if (s.settings) setSettings((p) => ({ ...p, ...s.settings }));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(
      KEY,
      JSON.stringify({ loggedIn, group, semester, lang, tasks, favorites, bookings, readIds, chats, requests, settings }),
    ).catch(() => {});
  }, [ready, loggedIn, group, semester, lang, tasks, favorites, bookings, readIds, chats, requests, settings]);

  const toggleTaskDone = useCallback((id: string) => {
    setTasks((ts) =>
      ts.map((t) =>
        t.id === id
          ? {
              ...t,
              done: !t.done,
              doneLabel: !t.done ? '14 октября' : undefined,
              subtasks: !t.done ? t.subtasks.map((s) => ({ ...s, done: true })) : t.subtasks,
            }
          : t,
      ),
    );
  }, []);

  const toggleSubtask = useCallback((taskId: string, subId: string) => {
    setTasks((ts) =>
      ts.map((t) =>
        t.id === taskId ? { ...t, subtasks: t.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)) } : t,
      ),
    );
  }, []);

  const addTask: Store['addTask'] = useCallback(({ title, subject, date, time, reminder }) => {
    const isToday = date === 'Сегодня, 14 октября';
    const shortDate = date.replace('Сегодня, ', '').replace(' октября', ' окт.');
    setTasks((ts) => [
      {
        id: `t-${Date.now()}`,
        title,
        subject,
        subjectTag: tagFor[subject] ?? subject,
        description: 'Новая задача, добавленная вручную.',
        dueLabel: isToday ? `Сегодня, ${time}` : `${shortDate}, ${time}`,
        dueDate: `${date.replace('Сегодня, ', '')} • ${time}`,
        status: isToday ? 'today' : 'upcoming',
        done: false,
        subtasks: [],
        reminder,
      },
      ...ts,
    ]);
  }, []);

  const deleteTask = useCallback((id: string) => setTasks((ts) => ts.filter((t) => t.id !== id)), []);

  const toggleFavorite = useCallback(
    (roomId: string) => setFavorites((f) => (f.includes(roomId) ? f.filter((x) => x !== roomId) : [...f, roomId])),
    [],
  );

  const addBooking: Store['addBooking'] = useCallback((b) => {
    const booking: Booking = { ...b, id: `b-${Date.now()}`, active: true };
    setBookings((bs) => [booking, ...bs]);
    return booking;
  }, []);

  const sendMessage = useCallback((contactId: string, text: string) => {
    setChats((c) => ({
      ...c,
      [contactId]: [...(c[contactId] ?? []), { id: String(Date.now()), mine: true, text, time: nowTime() }],
    }));
  }, []);

  const addRequest = useCallback((title: string, to: string) => {
    setRequests((r) => [{ id: `r-${Date.now()}`, title, to, date: `сегодня, ${nowTime()}`, status: 'sent' }, ...r]);
  }, []);

  const value = useMemo<Store>(
    () => ({
      ready,
      loggedIn,
      login: (g: string) => {
        setGroup(g);
        setLoggedIn(true);
      },
      logout: () => setLoggedIn(false),
      group,
      setGroup,
      semester,
      setSemester,
      lang,
      setLang,
      tasks,
      toggleTaskDone,
      toggleSubtask,
      addTask,
      deleteTask,
      favorites,
      toggleFavorite,
      bookings,
      addBooking,
      notices,
      unread: notices.filter((n) => n.section === 'today' && !readIds.includes(n.id)).length,
      markAllRead: () => setReadIds(notices.map((n) => n.id)),
      chats,
      sendMessage,
      requests,
      addRequest,
      settings,
      updateSettings: (p) => setSettings((s) => ({ ...s, ...p })),
      reminderShown,
      setReminderShown: () => setReminderShownState(true),
    }),
    [ready, loggedIn, group, semester, lang, tasks, favorites, bookings, notices, readIds, chats, requests, settings, reminderShown, toggleTaskDone, toggleSubtask, addTask, deleteTask, toggleFavorite, addBooking, sendMessage, addRequest],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}

