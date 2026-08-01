import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Sigma, ArrowRight, ShieldCheck, TrendingUp, GraduationCap } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import Button from '../components/Button';

const STUDENT_EMAIL = 'suryaaganesan07@gmail.com';
const TEACHER_EMAIL = 'suryaag26@gmail.com';

export default function LoginPage() {
  const { login } = useSession();
  const navigate = useNavigate();
  const [email, setEmail] = useState(STUDENT_EMAIL);
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');
    setBusy(true);
    setTimeout(() => {
      const clean = email.trim().toLowerCase();
      if (clean === STUDENT_EMAIL) {
        login({ email: clean, name: 'Surya', role: 'student' });
        navigate('/student/dashboard');
      } else if (clean === TEACHER_EMAIL) {
        login({ email: clean, name: 'Surya Ganesan', role: 'teacher' });
        navigate('/teacher/dashboard');
      } else {
        setBusy(false);
        setError('This email is not registered as a CurioMath student or teacher.');
      }
    }, 450);
  };

  const demoLogin = () => {
    setBusy(true);
    setTimeout(() => {
      login({ email: STUDENT_EMAIL, name: 'Surya', role: 'student' });
      navigate('/student/dashboard');
    }, 350);
  };

  return (
    <div className="login-wrap">
      <div className="login-brand-panel">
        <div className="login-grid-overlay" />
        <div className="login-brand-content">
          <div className="flex items-center gap-12">
            <span className="brand-mark" style={{ width: 46, height: 46 }}>
              <Sigma size={26} strokeWidth={2.5} />
            </span>
            <span style={{ fontWeight: 800, fontSize: 22, letterSpacing: '-0.02em' }}>CurioMath</span>
          </div>

          <div className="login-quote">
            <h1>Master mathematics one curious step at a time.</h1>
            <p>
              Practice with guided hints, take graded assessments, track every concept and get
              teacher support â€” all in one focused workspace.
            </p>

            <div className="grid grid-3 mt-24">
              <MiniFeature icon={TrendingUp} label="Adaptive practice" />
              <MiniFeature icon={GraduationCap} label="Graded assessments" />
              <MiniFeature icon={ShieldCheck} label="Teacher support" />
            </div>
          </div>
        </div>

        <div className="login-brand-content muted small" style={{ fontSize: 12.5 }}>
          Â© 2026 CurioMath Â· Educational technology demo
        </div>
      </div>

      <div className="login-form-panel">
        <div className="login-card">
          <div className="flex items-center gap-12 mb-24">
            <span className="brand-mark" style={{ width: 44, height: 44 }}>
              <Sigma size={24} strokeWidth={2.5} />
            </span>
            <div>
              <h1 style={{ fontSize: 24 }}>Welcome back</h1>
              <p className="muted small">Log in to continue to your dashboard</p>
            </div>
          </div>

          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="login-email">Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={17} style={{ position: 'absolute', left: 14, top: 13, color: 'var(--text-faint)' }} />
                <input
                  id="login-email"
                  className="input"
                  type="email"
                  style={{ paddingLeft: 42 }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@curiomath.edu"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={17} style={{ position: 'absolute', left: 14, top: 13, color: 'var(--text-faint)' }} />
                <input
                  id="login-password"
                  className="input"
                  type="password"
                  style={{ paddingLeft: 42 }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                />
              </div>
            </div>

            <div className="flex justify-between items-center mb-24" style={{ marginTop: -4 }}>
              <label className="check-row small">
                <input type="checkbox" defaultChecked /> Remember me
              </label>
              <button type="button" className="btn btn-ghost btn-sm">
                Forgot password?
              </button>
            </div>

            {error && <p className="small" style={{ color: 'var(--danger)', marginBottom: 14 }}>{error}</p>}

            <Button type="submit" block size="lg" disabled={busy}>
              {busy ? 'Signing inâ€¦' : 'Log in'} <ArrowRight size={18} />
            </Button>
          </form>

          <div className="flex items-center gap-12 mt-24" style={{ color: 'var(--text-faint)', fontSize: 13 }}>
            <span className="grow" style={{ height: 1, background: 'var(--border)' }} />
            or
            <span className="grow" style={{ height: 1, background: 'var(--border)' }} />
          </div>

          <Button variant="secondary" block className="mt-16" size="lg" onClick={demoLogin} disabled={busy}>
            <GraduationCap size={18} /> Continue as demo student
          </Button>

          <p className="tiny muted mt-16" style={{ textAlign: 'center' }}>
            Frontend demo â€” mock login only, no real authentication.
          </p>
        </div>
      </div>
    </div>
  );
}

function MiniFeature({ icon: Icon, label }) {
  return (
    <div className="card" style={{ padding: 16, borderRadius: 16 }}>
      <div className="stat-icon blue" style={{ width: 40, height: 40, borderRadius: 12 }}>
        <Icon size={20} />
      </div>
      <p className="semibold small mt-8" style={{ marginTop: 10 }}>{label}</p>
    </div>
  );
}
