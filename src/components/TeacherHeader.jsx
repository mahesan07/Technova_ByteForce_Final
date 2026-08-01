import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Sigma, LogOut, ChevronDown } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import Modal from './Modal';
import Button from './Button';

const navItems = [
  {
    to: '/teacher/dashboard',
    label: 'Dashboard',
    icon: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10',
  },
  {
    to: '/teacher/courses',
    label: 'Courses',
    icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  },
  {
    to: '/teacher/courses/edit',
    label: 'Edit Courses',
    icon: 'M11 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5m-1.414-9.414a2 2 0 1 1 2.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  },
  {
    to: '/teacher/students',
    label: 'Students',
    icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  },
  {
    to: '/teacher/leaderboard',
    label: 'Leaderboard',
    icon: 'M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0V4zM7 6H4v1a4 4 0 0 0 4 4M17 6h3v1a4 4 0 0 1-4 4',
  },
];

export default function TeacherHeader() {
  const { session, logout } = useSession();
  const navigate = useNavigate();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const displayName = session?.name || 'Surya Ganesan';
  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const confirmLogout = () => {
    logout();
    setLogoutOpen(false);
    navigate('/login');
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/teacher/dashboard" className="brand">
          <span className="brand-mark">
            <Sigma size={22} strokeWidth={2.5} />
          </span>
          <span>CurioMath</span>
          <span className="badge badge-blue">Teacher</span>
        </Link>

        <nav className="main-nav" aria-label="Teacher navigation">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.icon} />
              </svg>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <NavLink to="/teacher/profile" className={({ isActive }) => `profile-chip ${isActive ? 'active' : ''}`}>
            <span className="avatar">{initials}</span>
            <span className="profile-name">{displayName.split(' ')[0]}</span>
            <ChevronDown size={16} color="#64748b" />
          </NavLink>
          <button className="btn btn-danger-outline btn-sm" onClick={() => setLogoutOpen(true)}>
            <LogOut size={16} /> Logout
          </button>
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
            <Button variant="danger" onClick={confirmLogout}>
              Logout
            </Button>
          </>
        }
      >
        <p className="muted">
          Are you sure you want to log out? Your mock session data will be cleared. You will be
          returned to the login page.
        </p>
      </Modal>
    </header>
  );
}
