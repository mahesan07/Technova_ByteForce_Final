import { useMemo, useState } from 'react';
import { Search, Users, Eye } from 'lucide-react';
import { teacherStudents, studentProgressDetail } from '../../data/teacher/students';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import Button from '../../components/Button';
import ProgressBar from '../../components/ProgressBar';

const courseFilters = ['All courses', 'Algebra', 'Geometry', 'Calculus', 'Statistics', 'Probability'];
const levelFilters = ['All levels', 'Beginner', 'Intermediate', 'Advanced'];

const statusTone = { 'On track': 'green', 'Needs support': 'orange', 'At risk': 'red' };

export default function TeacherStudentsPage() {
  const [query, setQuery] = useState('');
  const [course, setCourse] = useState('All courses');
  const [level, setLevel] = useState('All levels');
  const [active, setActive] = useState(null);

  const filtered = useMemo(() => {
    return teacherStudents.filter((s) => {
      const matchesQuery =
        s.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        s.email.toLowerCase().includes(query.trim().toLowerCase());
      const matchesCourse = course === 'All courses' || s.course === course;
      const matchesLevel = level === 'All levels' || s.level === level;
      return matchesQuery && matchesCourse && matchesLevel;
    });
  }, [query, course, level]);

  const detail = active ? studentProgressDetail[active.id] : null;

  return (
    <div className="page-shell">
      <div className="page-head">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">
            Search and review the progress of every student enrolled in your CurioMath courses.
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
              placeholder="Search students"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-8 small" style={{ color: 'var(--text-muted)' }}>
            Course
            <select className="select" style={{ width: 'auto' }} value={course} onChange={(e) => setCourse(e.target.value)}>
              {courseFilters.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-8 small" style={{ color: 'var(--text-muted)' }}>
            Level
            <select className="select" style={{ width: 'auto' }} value={level} onChange={(e) => setLevel(e.target.value)}>
              {levelFilters.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </label>
          <span className="tiny muted" style={{ marginLeft: 'auto' }}>
            {filtered.length} students
          </span>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Email</th>
                <th>Active Courses</th>
                <th>Levels Completed</th>
                <th>Average Score</th>
                <th>Last Active</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student) => (
                <tr key={student.id}>
                  <td className="semibold">{student.name}</td>
                  <td className="small muted">{student.email}</td>
                  <td>{student.activeCourses}</td>
                  <td>{student.levelsCompleted}</td>
                  <td>
                    <span className="semibold">{student.avgScore}%</span>
                  </td>
                  <td>{student.lastActive}</td>
                  <td>
                    <StatusBadge tone={statusTone[student.status]}>{student.status}</StatusBadge>
                  </td>
                  <td>
                    <Button variant="secondary" size="sm" onClick={() => setActive(student)}>
                      <Eye size={14} /> View Progress
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="empty">
            <div className="empty-icon"><Users size={30} /></div>
            <div className="empty-title">No students match your filters</div>
            <div className="empty-msg">Try a different search term, course or level.</div>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(detail)}
        onClose={() => setActive(null)}
        title={detail ? `Progress — ${detail.name}` : ''}
        size="md"
        footer={
          <Button variant="secondary" onClick={() => setActive(null)}>
            Close
          </Button>
        }
      >
        {detail && (
          <div>
            <div className="flex gap-16 wrap mb-16">
              <div className="card grow" style={{ padding: 16, borderRadius: 16 }}>
                <div className="tiny muted">Levels completed</div>
                <div className="stat-value" style={{ fontSize: 24 }}>{detail.levels}</div>
              </div>
              <div className="card grow" style={{ padding: 16, borderRadius: 16 }}>
                <div className="tiny muted">Practice accuracy</div>
                <div className="stat-value" style={{ fontSize: 24 }}>{detail.accuracy}%</div>
              </div>
              <div className="card grow" style={{ padding: 16, borderRadius: 16 }}>
                <div className="tiny muted">Lessons completed</div>
                <div className="stat-value" style={{ fontSize: 24 }}>{detail.completedLessons}</div>
              </div>
            </div>
            <div className="divider" />
            <div className="semibold small mb-8">Weak topics</div>
            {detail.weakTopics.length > 0 ? (
              <div className="chips mb-16">
                {detail.weakTopics.map((t) => (
                  <span key={t} className="badge badge-orange">{t}</span>
                ))}
              </div>
            ) : (
              <p className="tiny muted mb-16">No weak topics detected.</p>
            )}
            <div className="semibold small mb-8">Teacher notes</div>
            <p className="muted small">{detail.notes}</p>
            <div className="mt-16">
              <ProgressBar value={detail.accuracy} tone={detail.accuracy >= 70 ? 'green' : detail.accuracy >= 55 ? 'orange' : 'red'} />
              <div className="flex justify-between mt-8 tiny muted">
                <span>Overall performance</span>
                <span>{detail.accuracy}%</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
