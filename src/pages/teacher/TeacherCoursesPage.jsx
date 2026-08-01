import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import TeacherCourseCard from '../../components/teacher/TeacherCourseCard';
import { getCourses } from '../../data/teacher/teacherCourseService';

const statusFilters = ['All', 'Published', 'Draft'];

export default function TeacherCoursesPage() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');

  const courses = useMemo(() => getCourses(), []);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesQuery = !q || course.name.toLowerCase().includes(q);
      const matchesStatus = status === 'All' || course.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [courses, query, status]);

  return (
    <div className="page-shell">
      <div className="page-head">
        <div>
          <h1 className="page-title">Courses</h1>
          <p className="page-subtitle">
            Browse the mathematics courses at CurioMath, review authoring progress, and manage sets,
            lessons, materials and assessments.
          </p>
        </div>
        <Link to="/teacher/courses/create" className="btn btn-primary">
          <Plus size={16} /> Add Course
        </Link>
      </div>

      <div className="card card-pad mb-24">
        <div className="flex gap-12 wrap items-center">
          <div className="grow" style={{ position: 'relative', minWidth: 240, maxWidth: 360 }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: 13, color: 'var(--text-faint)' }} />
            <input
              className="input"
              style={{ paddingLeft: 40 }}
              placeholder="Search courses"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="chips">
            {statusFilters.map((f) => (
              <button key={f} className={`chip ${status === f ? 'active' : ''}`} onClick={() => setStatus(f)}>
                {f}
              </button>
            ))}
          </div>
          <span className="tiny muted" style={{ marginLeft: 'auto' }}>
            {filtered.length} of {courses.length} courses
          </span>
        </div>
      </div>

      <div className="grid mb-24" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        {filtered.map((course) => (
          <TeacherCourseCard key={course.id} course={course} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card empty">
          <div className="empty-icon"><Search size={30} /></div>
          <div className="empty-title">No matching courses</div>
          <div className="empty-msg">Try adjusting your search or status filter.</div>
        </div>
      )}
    </div>
  );
}
