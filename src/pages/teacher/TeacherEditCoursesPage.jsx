import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Pencil, Layers, Users, BookOpen, Trash2, ClipboardList } from 'lucide-react';
import { useTeacherCourses } from '../../context/TeacherCourseContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import SetProgressBar from '../../components/teacher/SetProgressBar';
import { getCourses } from '../../data/teacher/teacherCourseService';
import { getSetCount, getChapterCount, getAssessmentCount } from '../../data/teacher/courseStore';

const statusFilters = ['All', 'Published', 'Draft'];
const sortOptions = ['Recently updated', 'Name A–Z'];

export default function TeacherEditCoursesPage() {
  const { deleteCourse } = useTeacherCourses();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState('Recently updated');
  const [pendingDelete, setPendingDelete] = useState(null);

  const allCourses = getCourses();

  const filtered = useMemo(() => {
    let list = allCourses.filter((course) => {
      const matchesQuery = course.name.toLowerCase().includes(query.trim().toLowerCase());
      const matchesStatus = status === 'All' || course.status === status;
      return matchesQuery && matchesStatus;
    });
    if (sort === 'Name A–Z') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [allCourses, query, status, sort]);

  const confirmDelete = () => {
    if (pendingDelete?.created) {
      deleteCourse(pendingDelete.id);
      showToast('Course deleted successfully.', 'success');
    } else {
      showToast('This is a built-in demo course and cannot be deleted.', 'info');
    }
    setPendingDelete(null);
  };

  return (
    <div className="page-shell">
      <div className="page-head">
        <div>
          <h1 className="page-title">Edit Courses</h1>
          <p className="page-subtitle">
            Select a course to edit its sets, chapters, lessons and materials. Create a new course
            from the Courses page.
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
          <label className="flex items-center gap-8 small" style={{ color: 'var(--text-muted)' }}>
            Sort by
            <select className="select" style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value)}>
              {sortOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </label>
          <span className="tiny muted" style={{ marginLeft: 'auto' }}>
            {filtered.length} of {allCourses.length} courses
          </span>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        {filtered.map((course) => (
          <div className="card card-hover card-pad" key={course.id}>
            <div className="flex items-center gap-12">
              <div className={`course-icon c-${course.colorIndex}`}>
                <BookOpen size={22} />
              </div>
              <div className="grow">
                <div className="semibold" style={{ fontSize: 16 }}>{course.name}</div>
                <div className="tiny muted">{course.level}</div>
              </div>
              <StatusBadge tone={course.status === 'Published' ? 'green' : 'orange'}>{course.status}</StatusBadge>
            </div>
            <div className="divider" />
            <SetProgressBar course={course} size="sm" />
            <div className="info-row mt-16">
              <span className="k flex items-center gap-8"><Layers size={13} /> Sets</span>
              <span className="v">{getSetCount(course)}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><BookOpen size={13} /> Chapters</span>
              <span className="v">{getChapterCount(course)}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><ClipboardList size={13} /> Assessments</span>
              <span className="v">{getAssessmentCount(course)}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><Users size={13} /> Enrolled students</span>
              <span className="v">{course.enrolled}</span>
            </div>
            <div className="info-row">
              <span className="k">Last edited</span>
              <span className="v">{course.lastUpdated}</span>
            </div>
            <div className="flex gap-10 mt-16">
              <Link to={`/teacher/courses/${course.id}/edit`} className="btn btn-primary btn-sm grow">
                <Pencil size={14} /> Edit
              </Link>
              <button className="btn btn-danger-outline btn-sm" onClick={() => setPendingDelete(course)}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card empty">
          <div className="empty-icon"><Search size={30} /></div>
          <div className="empty-title">No matching courses</div>
          <div className="empty-msg">Try adjusting your search or status filter.</div>
        </div>
      )}

      <Modal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title={pendingDelete?.created ? 'Delete this course?' : 'Built-in demo course'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              {pendingDelete?.created ? 'Delete Course' : 'OK'}
            </Button>
          </>
        }
      >
        {pendingDelete?.created ? (
          <p className="muted">
            The course <span className="semibold">“{pendingDelete.name}”</span> and all of its sets,
            lessons, materials and assessment questions will be permanently removed. This cannot be undone.
          </p>
        ) : (
          <p className="muted">
            <span className="semibold">“{pendingDelete?.name}”</span> is a built-in demo course and
            cannot be deleted in this frontend demo.
          </p>
        )}
      </Modal>
    </div>
  );
}
