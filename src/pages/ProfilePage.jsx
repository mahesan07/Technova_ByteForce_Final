import { useState } from 'react';
import {
  Mail, CreditCard, School, Award, CalendarDays, Target, Save,
  CheckCircle2, GraduationCap, Medal, Footprints, Flame as FlameIcon,
  Target as TargetIcon, Wrench, Moon, Trophy,
} from 'lucide-react';
import { profileData, learningProgress, completedCourses, assessmentSummary, achievements, notificationPrefs } from '../data/profile';
import StatusBadge from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import Button from '../components/Button';
import { useToast } from '../context/ToastContext';

const achievementIcons = {
  footprints: Footprints,
  check: CheckCircle2,
  flame: FlameIcon,
  trophy: Trophy,
  award: Medal,
  target: TargetIcon,
  wrench: Wrench,
  moon: Moon,
};

export default function ProfilePage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: profileData.name,
    email: profileData.email,
    school: profileData.school,
    bio: profileData.bio,
  });
  const [prefs, setPrefs] = useState({ courses: true, practice: true, assessments: true, results: true, announcements: true, system: true });

  const initials = form.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  const save = (what) => {
    showToast(`${what} saved (mock — no backend).`, 'success', 'Saved');
  };

  const togglePref = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div className="page-shell" style={{ maxWidth: 1240 }}>
      <div className="page-head">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal details, learning progress and preferences.</p>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '340px 1fr', alignItems: 'start' }}>
        <div className="flex-col gap-24">
          <div className="card card-pad" style={{ textAlign: 'center' }}>
            <div className="avatar lg" style={{ width: 96, height: 96, borderRadius: 28, margin: '0 auto 14px', fontSize: 34, background: `linear-gradient(135deg, ${profileData.avatarColor}, #60a5fa)` }}>
              {initials}
            </div>
            <h2 className="card-title" style={{ fontSize: 19 }}>{profileData.name}</h2>
            <p className="muted small">{profileData.grade}</p>
            <div className="flex gap-8 justify-center mt-12 wrap">
              <StatusBadge tone="blue">{profileData.level}</StatusBadge>
              <StatusBadge tone="purple">{profileData.proficiency}</StatusBadge>
              <StatusBadge tone="green">{profileData.streak}-day streak</StatusBadge>
            </div>
            <div className="divider" />
            <div className="info-row">
              <span className="k flex items-center gap-8"><Mail size={14} /> Email</span>
              <span className="v small">{profileData.email}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><CreditCard size={14} /> Student ID</span>
              <span className="v">{profileData.studentId}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><School size={14} /> School</span>
              <span className="v">{profileData.school}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><CalendarDays size={14} /> Joined</span>
              <span className="v">{profileData.joined}</span>
            </div>
          </div>

          <div className="card card-pad">
            <div className="flex items-center gap-8 mb-12">
              <Award size={17} color="var(--primary)" />
              <span className="semibold">Quick stats</span>
            </div>
            <div className="info-row">
              <span className="k">Total points</span>
              <span className="v">{profileData.points.toLocaleString()}</span>
            </div>
            <div className="info-row">
              <span className="k">Learning streak</span>
              <span className="v">{profileData.streak} days</span>
            </div>
            <div className="info-row">
              <span className="k">Level</span>
              <span className="v">{profileData.level}</span>
            </div>
            <div className="info-row">
              <span className="k">Proficiency</span>
              <span className="v">{profileData.proficiency}</span>
            </div>
            <div className="info-row">
              <span className="k">Course completion</span>
              <span className="v">{profileData.completion}%</span>
            </div>
            <div className="mt-16">
              <div className="flex justify-between small mb-8">
                <span className="semibold">Progress to {profileData.nextLevel}</span>
                <span className="muted">{profileData.levelProgress}%</span>
              </div>
              <ProgressBar value={profileData.levelProgress} />
            </div>
            <div className="mt-16">
              <div className="flex justify-between small mb-8">
                <span className="semibold">Course completion</span>
                <span className="muted">{profileData.completion}%</span>
              </div>
              <ProgressBar value={profileData.completion} tone="green" />
            </div>
          </div>
        </div>

        <div className="flex-col gap-24">
          <div className="card card-pad">
            <h2 className="section-title">Personal information</h2>
            <div className="grid grid-2">
              <div className="field">
                <label htmlFor="p-name">Full name</label>
                <input id="p-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="p-email">Email</label>
                <input id="p-email" className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="p-school">School</label>
                <input id="p-school" className="input" value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="p-id">Student ID (placeholder)</label>
                <input id="p-id" className="input" value={profileData.studentId} readOnly />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label htmlFor="p-bio">About me</label>
                <textarea id="p-bio" className="textarea" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </div>
            </div>
            <Button onClick={() => save('Personal information')}>
              <Save size={16} /> Save changes
            </Button>
          </div>

          <div className="card card-pad">
            <h2 className="section-title">Learning progress</h2>
            <div className="flex-col gap-16">
              {learningProgress.map((c) => (
                <div key={c.course}>
                  <div className="flex justify-between small mb-8">
                    <span className="semibold">{c.course}</span>
                    <span className="muted">{c.progress}%</span>
                  </div>
                  <ProgressBar value={c.progress} tone={c.progress === 100 ? 'green' : 'blue'} />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-2" style={{ gap: 24 }}>
            <div className="card card-pad">
              <h2 className="section-title">Completed courses</h2>
              {completedCourses.map((c, i) => (
                <div key={i} className="list-row">
                  <div className="stat-icon green" style={{ width: 40, height: 40, borderRadius: 12 }}>
                    <GraduationCap size={18} />
                  </div>
                  <div className="grow">
                    <div className="semibold small">{c.name}</div>
                    <div className="tiny muted">{c.completedOn} · {c.accuracy}% accuracy</div>
                  </div>
                  <StatusBadge tone="green">{c.badges} badges</StatusBadge>
                </div>
              ))}
            </div>

            <div className="card card-pad">
              <h2 className="section-title">Assessment summary</h2>
              {assessmentSummary.map((a, i) => (
                <div key={i} className="list-row">
                  <div className="stat-icon orange" style={{ width: 40, height: 40, borderRadius: 12 }}>
                    <Target size={18} />
                  </div>
                  <div className="grow">
                    <div className="semibold small">{a.name}</div>
                    <div className="tiny muted">{a.date}</div>
                  </div>
                  <div className="text-right">
                    <div className="semibold small">{a.score}</div>
                    <span className="tiny">{a.grade}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad">
            <h2 className="section-title">Achievements</h2>
            <div className="grid grid-4" style={{ gap: 14 }}>
              {achievements.map((a) => {
                const Icon = achievementIcons[a.icon] || Trophy;
                return (
                  <div key={a.id} className={`achievement ${a.unlocked ? '' : 'locked'}`}>
                    <div className="achievement-icon" style={{ background: a.unlocked ? 'var(--primary-soft)' : 'var(--surface-3)', color: a.unlocked ? 'var(--primary)' : 'var(--text-faint)' }}>
                      <Icon size={24} />
                    </div>
                    <div className="achievement-name">{a.name}</div>
                    <div className="achievement-desc">{a.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card card-pad">
            <h2 className="section-title">Notification preferences</h2>
            <div className="flex-col gap-4">
              {notificationPrefs.map((p) => (
                <div key={p.id} className="list-row" style={{ padding: '10px 4px' }}>
                  <div className="grow">
                    <div className="semibold small">{p.label}</div>
                    <div className="tiny muted">{p.desc}</div>
                  </div>
                  <span className={`toggle ${prefs[p.key] ? 'on' : ''}`} onClick={() => togglePref(p.key)} role="switch" aria-checked={prefs[p.key]} />
                </div>
              ))}
            </div>
            <Button variant="secondary" className="mt-8" onClick={() => save('Notification preferences')}>
              <Save size={16} /> Save preferences
            </Button>
          </div>

          <div className="grid grid-2" style={{ gap: 24 }}>
            <div className="card card-pad">
              <h2 className="section-title">Change password</h2>
              <p className="tiny muted mb-16">Placeholder — no real authentication is implemented.</p>
              <div className="field">
                <label htmlFor="p-old">Current password</label>
                <input id="p-old" className="input" type="password" placeholder="••••••••" />
              </div>
              <div className="field">
                <label htmlFor="p-new">New password</label>
                <input id="p-new" className="input" type="password" placeholder="••••••••" />
              </div>
              <div className="field">
                <label htmlFor="p-confirm">Confirm new password</label>
                <input id="p-confirm" className="input" type="password" placeholder="••••••••" />
              </div>
              <Button variant="secondary" onClick={() => save('Password')}>
                Update password
              </Button>
            </div>

            <div className="card card-pad">
              <h2 className="section-title">Account settings</h2>
              <div className="flex-col gap-4">
                {[
                  { label: 'Profile visibility to classmates', on: true },
                  { label: 'Email digest summary', on: false },
                  { label: 'Show leaderboard rank', on: true },
                  { label: 'Two-step verification (mock)', on: false },
                ].map((item, i) => (
                  <div key={i} className="list-row" style={{ padding: '10px 4px' }}>
                    <span className="grow semibold small">{item.label}</span>
                    <span className={`toggle ${item.on ? 'on' : ''}`} role="switch" aria-checked={item.on} />
                  </div>
                ))}
              </div>
              <Button variant="danger-outline" className="mt-8" onClick={() => showToast('This action is disabled in the demo.', 'warning', 'Account')}>
                Deactivate account
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
