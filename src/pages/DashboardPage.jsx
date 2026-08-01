import { Link } from 'react-router-dom';
import {
  Award, Flame, Sigma, TrendingUp, ArrowRight, BookOpen, Play, ClipboardCheck,
  GraduationCap, CalendarClock, Target, Clock, BadgeCheck,
} from 'lucide-react';
import { courses } from '../data/courses';
import { dashboardSummary } from '../data/results';
import { practiceHistory } from '../data/results';
import { profileData } from '../data/profile';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const inProgress = courses.filter((c) => c.progress > 0 && c.progress < 100).slice(0, 3);
  const firstName = profileData.firstName;

  return (
    <div className="page-shell">
      <div className="card result-banner card-pad mb-24">
        <div className="flex gap-8 wrap">
          <StatusBadge tone="blue">
            <TrendingUp size={13} /> {dashboardSummary.level}
          </StatusBadge>
          <StatusBadge tone="purple">{profileData.proficiency}</StatusBadge>
        </div>
        <h1 className="page-title mt-8" style={{ fontSize: 28 }}>
          Welcome back, {firstName}
        </h1>
        <p className="muted mt-8" style={{ maxWidth: 560 }}>
          You are on a <strong>{dashboardSummary.streak}-day learning streak</strong> with{' '}
          <strong>{dashboardSummary.points.toLocaleString()} points</strong>. Your next assessment —{' '}
          <strong>{dashboardSummary.nextAssessment}</strong> — starts {dashboardSummary.nextAssessmentDate.toLowerCase()}.
        </p>
        <div className="flex gap-12 mt-16 wrap">
          <Link to="/student/practice/setup/algebra" className="btn btn-primary">
            <Play size={16} /> Continue practising
          </Link>
          <Link to="/student/assessments" className="btn btn-secondary">
            <ClipboardCheck size={16} /> View assessment
          </Link>
        </div>
      </div>

      <div className="grid grid-4 mb-24">
        <StatCard icon={Award} iconTone="blue" value={dashboardSummary.points.toLocaleString()} label="Total points" hint="Earned across practice and assessments" />
        <StatCard icon={Flame} iconTone="orange" value={`${dashboardSummary.streak} days`} label="Learning streak" hint="Keep it going today!" />
        <StatCard icon={Clock} iconTone="blue" value="48.5 h" label="Total hours spent" hint="Learning time across all courses" />
        <StatCard icon={BadgeCheck} iconTone="purple" value="2" label="Courses completed" hint="Congrats — keep going!" />
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.6fr 1fr', alignItems: 'start' }}>
        <div>
          <div className="card-head">
            <h2 className="section-title">Continue learning</h2>
            <Link to="/student/learn" className="btn btn-ghost btn-sm">
              View all courses <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {inProgress.map((course) => (
              <Link to={`/student/practice/setup/${course.id}`} key={course.id} className="card card-hover card-pad" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="flex items-center gap-12">
                  <div className={`course-icon c-${course.colorIndex}`} style={{ width: 44, height: 44, borderRadius: 13 }}>
                    <BookOpen size={20} />
                  </div>
                  <div className="grow">
                    <div className="semibold" style={{ fontSize: 15 }}>{course.name}</div>
                    <div className="tiny muted">{course.completedLessons}/{course.lessons} lessons</div>
                  </div>
                </div>
                <ProgressBar value={course.progress} className="mt-16" />
                <div className="flex justify-between mt-8 tiny muted">
                  <span>{course.progress}% complete</span>
                  <span className="faint">Next: {course.recommendedTopic}</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="card-head mt-24">
            <h2 className="section-title">Recent practice</h2>
            <Link to="/student/practice" className="btn btn-ghost btn-sm">
              All practice <ArrowRight size={15} />
            </Link>
          </div>
          <div className="card">
            {practiceHistory.slice(0, 4).map((row, i) => (
              <div className="list-row" key={i} style={{ padding: '16px 22px' }}>
                <div className="stat-icon green" style={{ width: 40, height: 40, borderRadius: 12 }}>
                  <GraduationCap size={19} />
                </div>
                <div className="grow">
                  <div className="semibold small">{row.course} — {row.topic}</div>
                  <div className="tiny muted">{row.date} · {row.difficulty}</div>
                </div>
                <div className="text-right">
                  <div className="semibold small">{row.score}</div>
                  <StatusBadge tone={row.accuracy >= 80 ? 'green' : 'orange'}>{row.accuracy}%</StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="section-title">Up next</h2>
          <div className="card card-pad mb-16">
            <div className="flex items-center gap-12">
              <div className="stat-icon orange" style={{ width: 46, height: 46, borderRadius: 13 }}>
                <CalendarClock size={22} />
              </div>
              <div className="grow">
                <div className="semibold">{dashboardSummary.nextAssessment}</div>
                <div className="tiny muted">Today · 10:00 AM · 45 min</div>
              </div>
            </div>
            <div className="divider" />
            <div className="info-row">
              <span className="k">Course</span>
              <span className="v">Algebra</span>
            </div>
            <div className="info-row">
              <span className="k">Topic</span>
              <span className="v">Quadratic Equations</span>
            </div>
            <div className="info-row">
              <span className="k">Questions</span>
              <span className="v">10 · 50 marks</span>
            </div>
            <Link to={`/student/assessments/${dashboardSummary.nextAssessmentId}/instructions`} className="btn btn-primary btn-block mt-16">
              View instructions <ArrowRight size={16} />
            </Link>
          </div>

          <h2 className="section-title">Quick actions</h2>
          <div className="card card-pad">
            {[
              { label: 'Practise a weak topic', to: '/student/practice', icon: Target, tone: 'blue' },
              { label: 'Check upcoming assessments', to: '/student/assessments', icon: ClipboardCheck, tone: 'orange' },
              { label: 'Open notifications', to: '/student/notifications', icon: Sigma, tone: 'green' },
              { label: 'Message your teacher', to: '/student/teacher-help', icon: GraduationCap, tone: 'purple' },
            ].map((item, i) => (
              <Link key={i} to={item.to} className="list-row" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className={`stat-icon ${item.tone}`} style={{ width: 40, height: 40, borderRadius: 12 }}>
                  <item.icon size={18} />
                </div>
                <span className="grow semibold small">{item.label}</span>
                <ArrowRight size={16} color="var(--text-faint)" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
