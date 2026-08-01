import { useMemo, useState } from 'react';
import { Search, Trophy, Layers } from 'lucide-react';
import { leaderboardClasses, leaderboardCourses } from '../../data/teacher/leaderboard';
import { getLeaderboardByPoints } from '../../data/teacher/teacherCourseService';

export default function TeacherLeaderboardPage() {
  const [query, setQuery] = useState('');
  const [course, setCourse] = useState('All courses');
  const [className, setClassName] = useState('All classes');

  const rows = useMemo(() => {
    const ranked = getLeaderboardByPoints();
    const filtered = ranked.filter((s) => {
      const matchesQuery = s.name.toLowerCase().includes(query.trim().toLowerCase());
      const matchesCourse = course === 'All courses' || s[course.toLowerCase()] > 0;
      const matchesClass = className === 'All classes' || s.className === className;
      return matchesQuery && matchesCourse && matchesClass;
    });
    return filtered.map((s, i) => ({ ...s, position: i + 1 }));
  }, [query, course, className]);

  const medal = (position) => (position === 1 ? 'medal-gold' : position === 2 ? 'medal-silver' : position === 3 ? 'medal-bronze' : '');

  return (
    <div className="page-shell">
      <div className="page-head">
        <div>
          <h1 className="page-title">Leaderboard</h1>
          <p className="page-subtitle">
            Ranking by total points earned across courses. Ties are broken by average score, then
            sets completed, then name. Progress only — no body or appearance comparisons.
          </p>
        </div>
      </div>

      <div className="card card-pad mb-24">
        <div className="flex gap-12 wrap items-center">
          <div className="grow" style={{ position: 'relative', minWidth: 240, maxWidth: 360 }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: 13, color: 'var(--text-faint)' }} />
            <input
              className="input"
              style={{ paddingLeft: 40 }}
              placeholder="Search student"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-8 small" style={{ color: 'var(--text-muted)' }}>
            Course
            <select className="select" style={{ width: 'auto' }} value={course} onChange={(e) => setCourse(e.target.value)}>
              {leaderboardCourses.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-8 small" style={{ color: 'var(--text-muted)' }}>
            Class
            <select className="select" style={{ width: 'auto' }} value={className} onChange={(e) => setClassName(e.target.value)}>
              {leaderboardClasses.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Student</th>
                <th>Total Points</th>
                <th>Total Sets Completed</th>
                <th>Active Courses</th>
                <th>Average Score</th>
                <th>Last Active</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <span className={`rank-pill ${medal(row.position)}`}>
                      {row.position <= 3 ? <Trophy size={14} /> : row.position}
                    </span>
                  </td>
                  <td className="semibold">
                    <span className="flex items-center gap-8">
                      {row.name}
                      <span className="tiny muted">{row.className}</span>
                    </span>
                  </td>
                  <td>
                    <span className="semibold" style={{ color: 'var(--primary-hover)' }}>
                      {row.points.toLocaleString()}
                    </span>
                  </td>
                  <td>
                    <span className="flex items-center gap-6">
                      <Layers size={13} className="faint" /> {row.total}
                    </span>
                  </td>
                  <td>{row.points > 0 ? Object.entries({ algebra: row.algebra, geometry: row.geometry, calculus: row.calculus, statistics: row.statistics, probability: row.probability }).filter(([, v]) => v > 0).length : 0}</td>
                  <td>{row.averageScore}%</td>
                  <td className="tiny muted">{row.lastActive}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="empty">
            <div className="empty-icon"><Trophy size={30} /></div>
            <div className="empty-title">No students found</div>
            <div className="empty-msg">Try adjusting your search or filters.</div>
          </div>
        )}
      </div>
    </div>
  );
}
