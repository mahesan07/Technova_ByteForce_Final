import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Bell, Trash2, CheckCheck, Settings, BellOff, GraduationCap,
  ClipboardList, Megaphone, Trophy, BookOpen,
} from 'lucide-react';
import { notificationCategories } from '../data/notifications';
import { useSession } from '../context/SessionContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';

const categoryIcon = {
  Courses: { icon: BookOpen, tone: 'blue' },
  Practice: { icon: GraduationCap, tone: 'green' },
  Assessments: { icon: ClipboardList, tone: 'orange' },
  'Teacher Announcements': { icon: Megaphone, tone: 'purple' },
  Results: { icon: Trophy, tone: 'orange' },
  System: { icon: Settings, tone: 'grey' },
};

export default function NotificationsPage() {
  const { notifications, markAllRead, toggleRead, deleteNotification, unreadCount } = useSession();
  const { showToast } = useToast();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const filtered = notifications.filter((n) => {
    if (category !== 'All' && n.category !== category) return false;
    if (unreadOnly && n.read) return false;
    if (query && !`${n.title} ${n.description}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page-shell" style={{ maxWidth: 1080 }}>
      <div className="page-head">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">
            {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}.` : 'You are all caught up.'}
          </p>
        </div>
        <div className="btn-group">
          <Button variant="secondary" onClick={() => { markAllRead(); showToast('All notifications marked as read.', 'success'); }}>
            <CheckCheck size={16} /> Mark all as read
          </Button>
          <Button variant="secondary" onClick={() => showToast('Notification preferences saved (mock).', 'info', 'Preferences')}>
            <Settings size={16} /> Preferences
          </Button>
        </div>
      </div>

      <div className="flex wrap gap-12 items-center mb-24" style={{ justifyContent: 'space-between' }}>
        <div className="chips">
          {notificationCategories.map((c) => (
            <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
          <button className={`chip ${unreadOnly ? 'active' : ''}`} onClick={() => setUnreadOnly((v) => !v)}>
            <BellOff size={14} /> Unread only
          </button>
        </div>
        <div style={{ position: 'relative', width: 300 }}>
          <Search size={17} style={{ position: 'absolute', left: 14, top: 12, color: 'var(--text-faint)' }} />
          <input
            className="input"
            style={{ paddingLeft: 40 }}
            placeholder="Search notifications…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Bell}
            title="No notifications here"
            message="Nothing matches your current filter or search. Try clearing the filters."
          />
        </div>
      ) : (
        <div className="flex-col gap-12">
          {filtered.map((n) => {
            const meta = categoryIcon[n.category] || { icon: Bell, tone: 'grey' };
            const Icon = meta.icon;
            return (
              <div key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`}>
                <div className={`stat-icon ${meta.tone}`} style={{ width: 46, height: 46, borderRadius: 13, flexShrink: 0 }}>
                  <Icon size={21} />
                </div>
                <div className="grow">
                  <div className="flex items-center gap-8 wrap mb-4">
                    {!n.read && <span className="dot dot-blue" />}
                    <span className="semibold">{n.title}</span>
                    <StatusBadge tone="grey">{n.category}</StatusBadge>
                  </div>
                  <p className="small muted">{n.description}</p>
                  <div className="flex items-center justify-between mt-8 wrap gap-8">
                    <span className="tiny faint">{n.time}</span>
                    <div className="flex items-center gap-8">
                      {n.action && (
                        <Link to={n.action.path} className="btn btn-ghost btn-sm">{n.action.label}</Link>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => toggleRead(n.id)}>
                        {n.read ? 'Mark unread' : 'Mark read'}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => { deleteNotification(n.id); showToast('Notification deleted.', 'info'); }} aria-label="Delete notification">
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
