import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Layers, Trash2, BookOpen } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import SetProgressBar from '../../components/teacher/SetProgressBar';
import { useTeacherCourses } from '../../context/TeacherCourseContext';
import { useToast } from '../../context/ToastContext';
import { getCourseById } from '../../data/teacher/teacherCourseService';
import { LEVELS, makeSet, getSetCount, getChapterCount, getAssessmentCount, getSetChapterCount, getSetAssessmentCount, setStatusTone } from '../../data/teacher/courseStore';

export default function TeacherCourseEditorPage() {
  const { courseId } = useParams();
  const { updateCourse, addCourse, deleteSet } = useTeacherCourses();
  const { showToast } = useToast();

  const initialCourse = useMemo(() => getCourseById(courseId), [courseId]);
  const [localCourse, setLocalCourse] = useState(null);
  const [status, setStatus] = useState(initialCourse?.status === 'Published' ? 'Published' : 'Draft');
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const course = localCourse || initialCourse;

  if (!course) {
    return (
      <div className="page-shell">
        <div className="card empty">
          <div className="empty-icon"><BookOpen size={30} /></div>
          <div className="empty-title">Course not found</div>
          <div className="empty-msg">This course is not in your editable list.</div>
          <Link to="/teacher/courses/edit" className="btn btn-primary mt-16" style={{ margin: '16px auto 0' }}>
            Back to Edit Courses
          </Link>
        </div>
      </div>
    );
  }

  const sets = course.sets || [];

  const setMeta = (patch) => {
    const next = { ...course, ...patch };
    setLocalCourse(next);
    if (!next.created) setStatus(next.status === 'Published' ? 'Published' : 'Draft');
  };

  const save = () => {
    if (!(course.name || '').trim()) {
      showToast('Course name is required.', 'error');
      return;
    }
    const payload = {
      ...course,
      name: course.name.trim(),
      level: course.level || 'Beginner',
      status: status === 'Published' ? 'Published' : 'draft',
    };
    if (course.created) {
      updateCourse(courseId, payload);
    } else {
      addCourse({ ...payload, owned: true });
    }
    showToast(`${payload.name} updated.`, 'success', 'Saved');
  };

  const confirmAddSet = () => {
    const name = newName.trim();
    if (!name) {
      showToast('Set name is required.', 'error');
      return;
    }
    const dup = sets.some((s) => (s.name || '').trim().toLowerCase() === name.toLowerCase());
    if (dup) {
      showToast('A set with that name already exists in this course.', 'error');
      return;
    }
    const nextSets = [...sets, makeSet(sets.length + 1, name)];
    if (course.created) {
      updateCourse(courseId, { sets: nextSets });
    } else {
      addCourse({ ...course, sets: nextSets, owned: true });
    }
    showToast('Set added to the course.', 'success');
    setAddOpen(false);
    setNewName('');
  };

  const confirmDeleteSet = () => {
    if (course.created) {
      deleteSet(courseId, deleteTarget);
    } else {
      addCourse({
        ...course,
        sets: sets.filter((s) => s.id !== deleteTarget),
        owned: true,
      });
    }
    showToast('Set deleted.', 'success');
    setDeleteTarget(null);
  };

  return (
    <div className="page-shell" style={{ maxWidth: 1240 }}>
      <div className="page-head">
        <div>
          <Link to="/teacher/courses/edit" className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }}>
            <ArrowLeft size={15} /> Edit Courses
          </Link>
          <div className="flex items-center gap-10 wrap">
            <h1 className="page-title">Editing — {course.name}</h1>
            <StatusBadge tone={status === 'Published' ? 'green' : 'orange'}>{status}</StatusBadge>
          </div>
          <p className="page-subtitle">
            {course.level} · {getSetCount(course)} set{getSetCount(course) === 1 ? '' : 's'} · {getChapterCount(course)} chapter{getChapterCount(course) === 1 ? '' : 's'} · {getAssessmentCount(course)} assessment{getAssessmentCount(course) === 1 ? '' : 's'}
          </p>
        </div>
        <Button onClick={save}>
          <Save size={16} /> Save changes
        </Button>
      </div>

      <div className="card card-pad mb-24">
        <div className="grid" style={{ gridTemplateColumns: '2fr 1fr 1fr', gap: 16, alignItems: 'end' }}>
          <div className="form-field">
            <label className="form-label">Course name</label>
            <input
              className="input"
              placeholder="Course name"
              value={course.name || ''}
              onChange={(e) => setMeta({ name: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Level</label>
            <select
              className="select"
              value={course.level || 'Beginner'}
              onChange={(e) => setMeta({ level: e.target.value })}
            >
              {LEVELS.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>{lvl.label}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Status</label>
            <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card-head">
        <h2 className="section-title">
          <Layers size={19} /> Sets
        </h2>
        <Button variant="secondary" size="sm" onClick={() => setAddOpen(true)}>
          <Plus size={15} /> Add Set
        </Button>
      </div>

      <div className="card card-pad mb-24">
        {sets.length > 0 ? (
          sets.map((set) => {
            const chapterCount = getSetChapterCount(set);
            const assessmentCount = getSetAssessmentCount(set);
            return (
              <div className="list-row" key={set.id}>
                <div className="stat-icon blue" style={{ width: 40, height: 40, borderRadius: 12 }}>
                  <BookOpen size={18} />
                </div>
                <div className="grow">
                  <div className="flex items-center gap-8 wrap">
                    <Link
                      to={`/teacher/courses/${courseId}/sets/${set.id}`}
                      className="semibold small course-name-link"
                    >
                      Set {set.number}{set.name ? ` — ${set.name}` : ''}
                    </Link>
                    <StatusBadge tone={setStatusTone(set.status)}>{set.status}</StatusBadge>
                  </div>
                  <div className="tiny muted mt-8">
                    {chapterCount} chapter{chapterCount === 1 ? '' : 's'} · {assessmentCount} assessment{assessmentCount === 1 ? '' : 's'}
                  </div>
                </div>
                <div className="flex gap-10 items-center">
                  <Link to={`/teacher/courses/${courseId}/sets/${set.id}/edit`} className="btn btn-secondary btn-sm">
                    Edit Set
                  </Link>
                  <button className="icon-btn danger" onClick={() => setDeleteTarget(set.id)} title="Delete set">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="empty">
            <div className="empty-icon"><Layers size={30} /></div>
            <div className="empty-title">No Sets added</div>
            <div className="empty-msg">
              Sets are required for every course. Add your first set to begin structuring content.
            </div>
            <Button variant="primary" onClick={() => setAddOpen(true)}>
              <Plus size={16} /> Add First Set
            </Button>
          </div>
        )}
        <SetProgressBar course={course} size="md" />
      </div>

      <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
        <div className="flex items-center gap-12 wrap">
          <div className="grow">
            <div className="semibold">Assessments for this course</div>
            <div className="tiny muted mt-8">Create and manage graded assessments tied to sets in this course.</div>
          </div>
          <Link to={`/teacher/courses/${courseId}/assessment-questions`} className="btn btn-secondary">
            Manage Assessments
          </Link>
        </div>
      </div>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add a new set"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={confirmAddSet}>
              Add Set
            </Button>
          </>
        }
      >
        <div className="form-field">
          <label className="form-label">Set name <span className="req">*</span></label>
          <input
            className="input"
            placeholder="e.g. Polynomials and Factorisation"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            autoFocus
          />
          <div className="tiny muted mt-8">This set becomes Set {sets.length + 1} in “{course.name}”.</div>
        </div>
      </Modal>

      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete this set?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDeleteSet}>
              Delete Set
            </Button>
          </>
        }
      >
        <p className="muted">
          This set and all of its chapters, lessons and materials will be removed from the course. This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
