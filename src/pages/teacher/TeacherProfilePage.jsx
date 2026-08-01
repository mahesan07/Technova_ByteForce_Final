import { useState } from 'react';
import { Mail, CreditCard, School, Building2, Save, BookOpen, Users, CalendarDays, Settings, Bell } from 'lucide-react';
import { teacherProfile } from '../../data/teacher/dashboard';
import { teacherProfileDefaults } from '../../data/teacher/profile';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import { useToast } from '../../context/ToastContext';

export default function TeacherProfilePage() {
  const { showToast } = useToast();
  const [personal, setPersonal] = useState(teacherProfileDefaults.personal);
  const [teaching, setTeaching] = useState(teacherProfileDefaults.teaching);
  const [settings, setSettings] = useState(teacherProfileDefaults.settings);
  const [prefs, setPrefs] = useState(
    Object.fromEntries(teacherProfileDefaults.notificationPrefs.map((p) => [p.key, true])),
  );

  const initials = personal.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  const save = (section) => {
    showToast(`${section} saved (mock — no backend).`, 'success', 'Saved');
  };

  const togglePref = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div className="page-shell" style={{ maxWidth: 1240 }}>
      <div className="page-head">
        <div>
          <h1 className="page-title">Teacher Profile</h1>
          <p className="page-subtitle">Manage your personal details, teaching information and preferences.</p>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '340px 1fr', alignItems: 'start' }}>
        <div className="flex-col gap-24">
          <div className="card card-pad" style={{ textAlign: 'center' }}>
            <div className="avatar lg" style={{ width: 96, height: 96, borderRadius: 28, margin: '0 auto 14px', fontSize: 34, background: `linear-gradient(135deg, ${teacherProfile.avatarColor}, #60a5fa)` }}>
              {initials}
            </div>
            <h2 className="card-title" style={{ fontSize: 19 }}>{personal.name}</h2>
            <p className="muted small">{teaching.role}</p>
            <div className="flex gap-8 justify-center mt-12 wrap">
              <StatusBadge tone="blue">{teaching.department}</StatusBadge>
              <StatusBadge tone="green">{teacherProfile.activeStudents} students</StatusBadge>
            </div>
            <div className="divider" />
            <div className="info-row">
              <span className="k flex items-center gap-8"><Mail size={14} /> Email</span>
              <span className="v small">{personal.email}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><CreditCard size={14} /> Teacher ID</span>
              <span className="v">{teaching.teacherId}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><Building2 size={14} /> Department</span>
              <span className="v">{teaching.department}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><CalendarDays size={14} /> Joined</span>
              <span className="v">{teacherProfile.joined}</span>
            </div>
          </div>

          <div className="card card-pad">
            <div className="section-title">
              <BookOpen size={18} /> Courses Managed
            </div>
            {teacherProfileDefaults.coursesManaged.map((course) => (
              <div className="list-row" key={course.name} style={{ padding: '11px 0' }}>
                <span className="grow semibold small">{course.name}</span>
                <span className="tiny muted">{course.students} students</span>
                <StatusBadge tone={course.status === 'Published' ? 'green' : 'orange'}>{course.status}</StatusBadge>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-col gap-24">
          <div className="card card-pad">
            <div className="card-head">
              <h2 className="section-title"><Settings size={19} /> Personal Information</h2>
            </div>
            <div className="grid grid-2">
              <div className="field">
                <label>Full name</label>
                <input
                  className="input"
                  value={personal.name}
                  onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Email address</label>
                <input
                  className="input"
                  value={personal.email}
                  onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Phone number</label>
                <input
                  className="input"
                  value={personal.phone}
                  onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                />
              </div>
              <div className="field">
                <label>School</label>
                <input
                  className="input"
                  value={personal.school}
                  onChange={(e) => setPersonal({ ...personal, school: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button size="sm" onClick={() => save('Personal information')}>
                <Save size={15} /> Save
              </Button>
            </div>
          </div>

          <div className="card card-pad">
            <div className="card-head">
              <h2 className="section-title"><School size={19} /> Teaching Information</h2>
            </div>
            <div className="grid grid-2">
              <div className="field">
                <label>Role</label>
                <input
                  className="input"
                  value={teaching.role}
                  onChange={(e) => setTeaching({ ...teaching, role: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Teacher ID</label>
                <input className="input" value={teaching.teacherId} readOnly />
              </div>
              <div className="field">
                <label>Department</label>
                <input
                  className="input"
                  value={teaching.department}
                  onChange={(e) => setTeaching({ ...teaching, department: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Experience</label>
                <input
                  className="input"
                  value={teaching.experience}
                  onChange={(e) => setTeaching({ ...teaching, experience: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button size="sm" onClick={() => save('Teaching information')}>
                <Save size={15} /> Save
              </Button>
            </div>
          </div>

          <div className="card card-pad">
            <div className="card-head">
              <h2 className="section-title"><Settings size={19} /> Account Settings</h2>
            </div>
            <div className="flex-col gap-16">
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={settings.emailReports}
                  onChange={() => setSettings({ ...settings, emailReports: !settings.emailReports })}
                />
                Receive email reports about student progress
              </label>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={settings.weeklyDigest}
                  onChange={() => setSettings({ ...settings, weeklyDigest: !settings.weeklyDigest })}
                />
                Weekly class activity digest
              </label>
              <label className="check-row">
                <input
                  type="checkbox"
                  checked={settings.autoPublishResults}
                  onChange={() => setSettings({ ...settings, autoPublishResults: !settings.autoPublishResults })}
                />
                Auto-publish assessment results
              </label>
            </div>
            <div className="flex justify-end mt-16">
              <Button size="sm" onClick={() => save('Account settings')}>
                <Save size={15} /> Save
              </Button>
            </div>
          </div>

          <div className="card card-pad">
            <div className="card-head">
              <h2 className="section-title"><Bell size={19} /> Notification Preferences</h2>
            </div>
            <div className="flex-col gap-16">
              {teacherProfileDefaults.notificationPrefs.map((p) => (
                <label className="check-row" key={p.id}>
                  <input
                    type="checkbox"
                    checked={Boolean(prefs[p.key])}
                    onChange={() => togglePref(p.key)}
                  />
                  <span>
                    <span className="semibold small">{p.label}</span>
                    <span className="tiny muted" style={{ display: 'block' }}>{p.desc}</span>
                  </span>
                </label>
              ))}
            </div>
            <div className="flex justify-end mt-16">
              <Button size="sm" onClick={() => save('Notification preferences')}>
                <Save size={15} /> Save
              </Button>
            </div>
          </div>

          <div className="card card-pad flex items-center gap-12" style={{ borderColor: 'var(--danger-border)' }}>
            <Users size={20} style={{ color: 'var(--danger)' }} />
            <span className="grow small muted">
              This is a frontend demo. Nothing here is sent to a server or stored securely.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
