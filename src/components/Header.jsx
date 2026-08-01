import { Link, NavLink } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, User, HelpCircle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useSession } from '../context/SessionContext';
import Modal from './Modal';
import Button from './Button';
import { profileData } from '../data/profile';

const navItems = [
  { to: '/student/dashboard', label: 'Dashboard', icon: 'layout' },
  { to: '/student/learn', label: 'Learn', icon: 'book' },
  { to: '/student/practice', label: 'Practice', icon: 'graduation' },
  { to: '/student/assessments', label: 'Assessments', icon: 'sigma' },
  { to: '/student/mathai', label: 'MathAI', icon: 'sparkles' },
];

const navIconMap = {
  layout: 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',
  book: 'M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z',
  graduation: 'M22 10L12 5 2 10l10 5 10-5zM6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 10v6',
  sigma: 'M18 7V5H6l8 7-8 7h12v-2',
  sparkles: 'M12 3l1.9 5.8L19.7 10.7l-5.8 1.9L12 18.4l-1.9-5.8-5.8-1.9 5.8-1.9zM19 15l.8 2.4 2.4.8-2.4.8L19 21.4l-.8-2.4-2.4-.8 2.4-.8z',
};

export default function Header() {
  const { unreadCount, logout } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const initials = profileData.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/student/dashboard" className="brand">
          <span className="brand-mark">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d={navIconMap.sigma} />
            </svg>
          </span>
          <span>CurioMath</span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={navIconMap[item.icon]} />
              </svg>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <Link to="/student/notifications" className="icon-btn" aria-label="Notifications" title="Notifications">
            <Bell size={20} />
            {unreadCount > 0 && <span className="count-badge">{unreadCount}</span>}
          </Link>

          <div className="popover-wrap" ref={wrapRef}>
            <button className="profile-chip" onClick={() => setMenuOpen((v) => !v)} aria-label="Profile menu">
              <span className="avatar">{initials}</span>
              <span className="profile-name">{profileData.name.split(' ')[0]}</span>
              <ChevronDown size={16} color="#64748b" />
            </button>

            {menuOpen && (
              <div className="popover">
                <div className="popover-head">
                  <div className="profile-name">{profileData.name}</div>
                  <div className="profile-role">{profileData.grade}</div>
                </div>
                <Link to="/student/profile" className="popover-item" onClick={() => setMenuOpen(false)}>
                  <User size={17} /> My Profile
                </Link>
                <Link to="/student/teacher-help" className="popover-item" onClick={() => setMenuOpen(false)}>
                  <HelpCircle size={17} /> Teacher Help
                </Link>
                <div className="popover-sep" />
                <button
                  className="popover-item danger"
                  onClick={() => {
                    setMenuOpen(false);
                    setLogoutOpen(true);
                  }}
                >
                  <LogOut size={17} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Log out of CurioMath?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setLogoutOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={logout}>
              Logout
            </Button>
          </>
        }
      >
        <p className="muted">Are you sure you want to log out? Your mock session data will be cleared.</p>
      </Modal>
    </header>
  );
}
