import { Link } from 'react-router-dom';
import {
  BookOpen, Play, Users, Trophy, ClipboardCheck, TrendingUp, Activity,
  AlertTriangle, Target, Plus, Pencil, ArrowRight, UserCheck, Clock,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import { useTeacherCourses } from '../../context/TeacherCourseContext';
import {
  teacherProfile,
  teacherSummary,
  studentProgressOverview,
  progressChart,
  recentActivity,
  needingAttention,
  recentlyEditedCourses,
  upcomingAssessments,
  quickActions,
} from '../../data/teacher/dashboard';
import { getLeaderboardByPoints } from '../../data/teacher/teacherCourseService';

const summaryIcons = {
  book: BookOpen,
  play: Play,
  users: Users,
  trophy: Trophy,
  clipboard: ClipboardCheck,
  trending: TrendingUp,
};

const overviewIcons = {
  activity: Activity,
  trophy: Trophy,
  alert: AlertTriangle,
  target: Target,
  clipboard: ClipboardCheck,
};

const quickActionIcons = {
  plus: Plus,
  edit: Pencil,
  users: Users,
  trophy: Trophy,
};

const activityTone = { green: 'green', blue: 'blue', purple: 'purple', orange: 'orange' };

export default function TeacherDashboardPage() {
  const { created } = useTeacherCourses();
  const pendingTasks = created.filter(
    (c) =>
      (c.status === 'Published' || c.status === 'published') &&
      c.assessmentStatus === 'pending',
  );

  const leaderboardPreview = getLeaderboardByPoints(5);

  return (
    <div className="page-shell">
      <div className="card result-banner card-pad mb-24">
        <div className="flex gap-8 wrap mb-16">
          <StatusBadge tone="blue">{teacherProfile.role}</StatusBadge>
          <StatusBadge tone="purple">Department of {teacherProfile.department}</StatusBadge>
        </div>
        <h1 className="page-title" style={{ fontSize: 28 }}>
          Welcome back, {teacherProfile.name}
        </h1>
        <p className="muted mt-8" style={{ maxWidth: 640 }}>
          Manage your courses, monitor student progress and support learning from one place.
        </p>
        <div className="flex gap-12 mt-16 wrap">
          {quickActions.map((action) => {
            const Icon = quickActionIcons[action.icon];
            return (
              <Link
                key={action.id}
                to={action.path}
                className={`btn ${action.id === 'create' ? 'btn-primary' : 'btn-secondary'}`}
              >
                <Icon size={16} /> {action.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-3 mb-24">
        {teacherSummary.map((stat) => {
          const Icon = summaryIcons[stat.icon];
          return (
            <StatCard key={stat.id} icon={Icon} iconTone={stat.tone} value={stat.value} label={stat.label} />
          );
        })}
      </div>

      {pendingTasks.length > 0 && (
        <div className="card-head mt-24">
          <h2 className="section-title">
            <ClipboardCheck size={19} /> Pending Course Tasks
          </h2>
        </div>
      )}
      {pendingTasks.length > 0 && (
        <div className="card card-pad mb-24">
          {pendingTasks.map((course) => (
            <div className="list-row" key={course.id}>
              <div className={`stat-icon orange`} style={{ width: 40, height: 40, borderRadius: 12 }}>
                <ClipboardCheck size={18} />
              </div>
              <div className="grow">
                <div className="flex items-center gap-8">
                  <span className="semibold small">{course.name}</span>
                  <StatusBadge tone="orange">Pending</StatusBadge>
                </div>
                <div className="tiny muted mt-8">
                  Assessment questions have not been added. Add questions so students can be
                  assessed on this course.
                </div>
              </div>
              <Link to={`/teacher/courses/${course.id}/assessment-questions`} className="btn btn-primary btn-sm">
                Add Assessment Questions
              </Link>
            </div>
          ))}
        </div>
      )}

      <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr', alignItems: 'start' }}>
        <div>
          <div className="card-head">
            <h2 className="section-title">
              <TrendingUp size={19} /> Student Progress Overview
            </h2>
          </div>
          <div className="card card-pad mb-16">
            <div className="grid grid-5" style={{ gap: 14 }}>
              {studentProgressOverview.map((item) => {
                const Icon = overviewIcons[item.icon];
                return (
                  <div key={item.id} className="card" style={{ padding: 16, borderRadius: 16 }}>
                    <div className={`stat-icon ${item.tone}`} style={{ width: 40, height: 40, borderRadius: 12 }}>
                      <Icon size={19} />
                    </div>
                    <div className="stat-value mt-8" style={{ fontSize: 22 }}>{item.value}</div>
                    <div className="stat-label">{item.label}</div>
                  </div>
                );
              })}
            </div>
            <div className="divider" />
            <div className="flex justify-between items-center mb-16">
              <div className="semibold small">Average practice accuracy by course</div>
              <div className="tiny muted">Last 30 days</div>
            </div>
            <div className="chart-bars">
              {progressChart.labels.map((label, i) => (
                <div className="chart-col" key={label}>
                  <div
                    className="chart-bar"
                    style={{ height: `${progressChart.accuracy[i]}%` }}
                    title={`${label}: ${progressChart.accuracy[i]}% average accuracy`}
                  >
                    <span className="chart-bar-value">{progressChart.accuracy[i]}%</span>
                  </div>
                  <span className="chart-label">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="card-head">
            <h2 className="section-title">
              <Activity size={19} /> Recent Student Activity
            </h2>
          </div>
          <div className="card card-pad">
            {recentActivity.map((item) => (
              <div className="list-row" key={item.id}>
                <div className={`stat-icon ${activityTone[item.tone]}`} style={{ width: 40, height: 40, borderRadius: 12 }}>
                  <UserCheck size={18} />
                </div>
                <div className="grow">
                  <div className="semibold small">{item.student}</div>
                  <div className="tiny muted">{item.text}</div>
                </div>
                <span className="tiny faint">{item.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.5fr 1fr', alignItems: 'start' }}>
        <div>
          <div className="card-head">
            <h2 className="section-title">
              <Trophy size={19} /> Leaderboard Preview
            </h2>
            <Link to="/teacher/leaderboard" className="btn btn-ghost btn-sm">
              View Full Leaderboard <ArrowRight size={15} />
            </Link>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Student</th>
                    <th>Total Points</th>
                    <th>Sets Completed</th>
                    <th>Active Courses</th>
                    <th>Average Score</th>
                    <th>Last Active</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboardPreview.map((row, i) => (
                    <tr key={row.id || i}>
                      <td>
                        <span className={`rank-pill ${i + 1 <= 3 ? `medal-${i + 1}` : ''}`}>{i + 1}</span>
                      </td>
                      <td className="semibold">{row.name}</td>
                      <td>{row.points.toLocaleString()}</td>
                      <td>{row.total}</td>
                      <td>{Object.entries({ algebra: row.algebra, geometry: row.geometry, calculus: row.calculus, statistics: row.statistics, probability: row.probability }).filter(([, v]) => v > 0).length}</td>
                      <td>{row.averageScore}%</td>
                      <td className="tiny muted">{row.lastActive}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <div className="card-head">
            <h2 className="section-title">
              <AlertTriangle size={19} /> Students Needing Attention
            </h2>
          </div>
          <div className="card card-pad">
            {needingAttention.map((student) => (
              <div className="list-row" key={student.id}>
                <div className="grow">
                  <div className="flex items-center gap-8">
                    <span className="semibold small">{student.name}</span>
                    <StatusBadge tone={student.accuracy < 50 ? 'red' : 'orange'}>{student.accuracy}%</StatusBadge>
                  </div>
                  <div className="tiny muted mt-8">
                    {student.weakTopic} · {student.course} · Last active {student.lastActive}
                  </div>
                </div>
                <Link to="/teacher/students" className="btn btn-ghost btn-sm">
                  View Progress
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start' }}>
        <div>
          <div className="card-head">
            <h2 className="section-title">
              <Pencil size={19} /> Recently Edited Courses
            </h2>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Last Edited</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentlyEditedCourses.map((course) => (
                    <tr key={course.id}>
                      <td className="semibold">{course.name}</td>
                      <td>{course.lastEdited}</td>
                      <td>
                        <StatusBadge tone={course.status === 'Published' ? 'green' : 'orange'}>{course.status}</StatusBadge>
                      </td>
                      <td>
                        <Link to={`/teacher/courses/${course.id}/edit`} className="btn btn-secondary btn-sm">
                          <Pencil size={14} /> Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <div className="card-head">
            <h2 className="section-title">
              <CalendarIcon /> Upcoming Assessments
            </h2>
          </div>
          <div className="card">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Assessment</th>
                    <th>Course</th>
                    <th>Date</th>
                    <th>Students</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingAssessments.map((assessment) => (
                    <tr key={assessment.id}>
                      <td className="semibold">{assessment.title}</td>
                      <td>{assessment.course}</td>
                      <td>
                        <div className="small">{assessment.date}</div>
                        <div className="tiny muted flex items-center gap-4">
                          <Clock size={11} /> {assessment.time}
                        </div>
                      </td>
                      <td>{assessment.assigned}</td>
                      <td>
                        <Link to="/teacher/dashboard" className="btn btn-ghost btn-sm">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-24">
        <ProgressBar value={76} tone="blue" height={10} />
        <div className="flex justify-between mt-8 tiny muted">
          <span>Overall course progress across all students</span>
          <span className="semibold" style={{ color: 'var(--primary-hover)' }}>76%</span>
        </div>
      </div>
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
    </svg>
  );
}
