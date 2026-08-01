import { ArrowLeft, Trophy, Star, Lock, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { profileData } from '../../../data/profile';
import { getCourseStats } from '../../../data/courseRepository';
import ProgressBar from '../../../components/ProgressBar';

const LEVELS = [
  { name: 'Explorer', min: 0, tone: 'green', desc: 'Start your maths journey.' },
  { name: 'Problem Solver', min: 500, tone: 'blue', desc: 'Solve practice sets confidently.' },
  { name: 'Math Wizard', min: 1200, tone: 'purple', desc: 'Ace courses and assessments.' },
  { name: 'Grand Master', min: 2500, tone: 'orange', desc: 'Master every level of maths.' },
];

export default function CourseLevelsPage() {
  const points = profileData.points;
  const stats = getCourseStats();
  const completedCourses = stats.filter((s) => s.progress >= 100).length;
  const totalMaterials = stats.reduce((sum, s) => sum + s.totalMaterials, 0);
  const completedMaterials = stats.reduce((sum, s) => sum + s.completedMaterials, 0);

  const currentIndex = LEVELS.reduce((acc, lvl, i) => (points >= lvl.min ? i : acc), 0);
  const current = LEVELS[currentIndex];
  const next = LEVELS[currentIndex + 1];

  return (
    <div className="page-shell">
      <Link to="/student/practice" className="back-link"><ArrowLeft size={15} /> Back to Practice</Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">Course Level System</h1>
          <p className="page-subtitle">
            Earn points through practice, assessments and course completion to climb the mastery levels.
          </p>
        </div>
      </div>

      <div className="card card-pad mb-24 level-hero">
        <div className="flex wrap gap-16 items-center">
          <div className="stat-icon blue" style={{ width: 56, height: 56, borderRadius: 16 }}>
            <Trophy size={26} />
          </div>
          <div className="grow">
            <div className="tiny muted">Current level</div>
            <div className="page-title" style={{ fontSize: 26 }}>{current.name}</div>
          </div>
          <div className="text-right">
            <div className="tiny muted">Points</div>
            <div className="page-title" style={{ fontSize: 26 }}>{points.toLocaleString()}</div>
          </div>
        </div>
        {next && (
          <div className="mt-16">
            <div className="flex justify-between tiny muted mb-8">
              <span>Progress to {next.name}</span>
              <span>{points.toLocaleString()} / {next.min.toLocaleString()}</span>
            </div>
            <ProgressBar value={Math.min(100, Math.round((points / next.min) * 100))} tone="blue" />
          </div>
        )}
      </div>

      <div className="grid grid-3 mb-24">
        <div className="card card-pad stat-box">
          <div className="semibold">{points.toLocaleString()}</div>
          <div className="tiny muted">Total points</div>
        </div>
        <div className="card card-pad stat-box">
          <div className="semibold">{completedMaterials} / {totalMaterials}</div>
          <div className="tiny muted">Materials completed</div>
        </div>
        <div className="card card-pad stat-box">
          <div className="semibold">{completedCourses}</div>
          <div className="tiny muted">Courses completed</div>
        </div>
      </div>

      <h2 className="section-title">All levels</h2>
      <div className="grid grid-2">
        {LEVELS.map((lvl, i) => {
          const reached = points >= lvl.min;
          const isCurrent = i === currentIndex;
          return (
            <div key={lvl.name} className={`card card-pad level-card ${reached ? 'reached' : ''} ${isCurrent ? 'current' : ''}`}>
              <div className="flex items-center gap-12">
                <div className={`stat-icon ${lvl.tone}`} style={{ width: 42, height: 42, borderRadius: 12 }}>
                  {reached ? <CheckCircle2 size={19} /> : isCurrent ? <Star size={19} /> : <Lock size={18} />}
                </div>
                <div className="grow">
                  <div className="semibold">{lvl.name}</div>
                  <div className="tiny muted">{lvl.desc}</div>
                </div>
                <span className="tiny muted">{lvl.min.toLocaleString()} pts</span>
              </div>
              {isCurrent && <div className="badge-ai mt-10"><Star size={12} /> You are here</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
