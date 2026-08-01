import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Target, Award, PenLine, Flame, AlertCircle, Play, Grid3X3, BookOpen, Sigma, ArrowRight,
} from 'lucide-react';
import { courses, practiceSummary, quickAccess } from '../data/courses';
import CourseCard from '../components/CourseCard';
import StatCard from '../components/StatCard';

const filters = ['All Courses', 'Beginner', 'Intermediate', 'Advanced', 'Recently Practised', 'Recommended'];

const quickIconMap = {
  grid: Grid3X3,
  book: BookOpen,
  formula: Sigma,
};

export default function PracticePage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All Courses');

  const filtered = courses.filter((c) => {
    if (filter === 'All Courses') return true;
    if (filter === 'Beginner') return c.level === 'Beginner';
    if (filter === 'Intermediate') return c.level === 'Intermediate';
    if (filter === 'Advanced') return c.level === 'Advanced';
    if (filter === 'Recently Practised') return c.lastPractised !== '1 week ago';
    if (filter === 'Recommended') return ['algebra', 'probability'].includes(c.id);
    return true;
  });

  return (
    <div className="page-shell">
      <div className="page-head">
        <div>
          <h1 className="page-title">Practice</h1>
          <p className="page-subtitle">
            Hints and full explanations are available. This is not an official assessment — practise
            freely, make mistakes, and let the learning assistant guide you.
          </p>
        </div>
      </div>

      <div className="grid grid-4 mb-24">
        <StatCard icon={Target} iconTone="blue" value={practiceSummary.sessionsCompleted} label="Practice sessions completed" />
        <StatCard icon={Award} iconTone="green" value={`${practiceSummary.averageAccuracy}%`} label="Average practice accuracy" />
        <StatCard icon={PenLine} iconTone="purple" value={practiceSummary.questionsAttempted} label="Questions attempted" />
        <StatCard icon={Flame} iconTone="orange" value={`${practiceSummary.streak} days`} label="Current practice streak" />
        <StatCard icon={AlertCircle} iconTone="red" value={practiceSummary.mistakesWaiting} label="Mistakes waiting for review" hint="Saved in your Mistake Notebook" />
      </div>

      <div className="card card-pad mb-24" style={{ background: 'var(--primary-soft)', borderColor: 'var(--primary-border)' }}>
        <div className="flex items-center gap-12">
          <Play size={18} color="var(--primary)" />
          <p className="small" style={{ color: 'var(--text)' }}>
            <strong>Tip:</strong> Start with the recommended topic shown on each course card, then
            move to harder levels once your accuracy crosses 85%.
          </p>
        </div>
      </div>

      <div className="chips mb-24">
        {filters.map((f) => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-3 mb-24">
        {filtered.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            variant="practice"
            onStart={() => navigate(`/student/practice/setup/${course.id}`)}
          />
        ))}
      </div>

      <h2 className="section-title">Fun Tools</h2>
      <div className="grid grid-3">
        {quickAccess.map((qa) => {
          const Icon = quickIconMap[qa.icon] || Grid3X3;
          return (
            <button
              key={qa.id}
              className="card card-hover quick-tile"
              onClick={() => navigate(qa.path)}
              style={{ textAlign: 'left' }}
            >
              <div className={`stat-icon ${qa.tone}`} style={{ width: 46, height: 46, borderRadius: 13 }}>
                <Icon size={21} />
              </div>
              <div className="grow">
                <div className="semibold">{qa.name}</div>
                <div className="tiny muted">{qa.desc}</div>
              </div>
              <ArrowRight size={16} color="var(--text-faint)" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
