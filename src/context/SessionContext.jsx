import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { notificationsData } from '../data/notifications';

const SessionContext = createContext(null);
const SESSION_KEY = 'curiomath_session';
const MISTAKES_KEY = 'curiomath_mistakes';

function readStored(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function SessionProvider({ children }) {
  const [session, setSession] = useState(() => readStored(SESSION_KEY));
  const [notifications, setNotifications] = useState(() =>
    readStored('curiomath_notifications') ?? notificationsData,
  );
  const [mistakes, setMistakes] = useState(() => readStored(MISTAKES_KEY) ?? []);
  const [practiceCount, setPracticeCount] = useState(() => readStored('curiomath_practice_count') ?? 0);

  const authed = Boolean(session);

  const login = useCallback((user = {}) => {
    const next = {
      email: user.email ?? 'suryaaganesan07@gmail.com',
      name: user.name ?? 'Surya',
      role: user.role ?? 'student',
      at: Date.now(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const toggleRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }, []);

  const deleteNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const addMistake = useCallback((question, courseName) => {
    setMistakes((prev) => {
      const next = [
        { id: `m-${Date.now()}`, question, courseName, addedAt: new Date().toLocaleDateString() },
        ...prev,
      ];
      localStorage.setItem(MISTAKES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const recordPractice = useCallback(() => {
    setPracticeCount((prev) => {
      const next = prev + 1;
      localStorage.setItem('curiomath_practice_count', JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      authed,
      session,
      login,
      logout,
      notifications,
      markAllRead,
      toggleRead,
      deleteNotification,
      unreadCount,
      mistakes,
      addMistake,
      recordPractice,
      practiceCount,
    }),
    [authed, session, login, logout, notifications, markAllRead, toggleRead, deleteNotification, unreadCount, mistakes, addMistake, recordPractice, practiceCount],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
