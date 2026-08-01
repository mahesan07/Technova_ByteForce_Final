import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil, Layers, ClipboardList, BookOpen } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import SetCard from '../../components/teacher/SetCard';
import SetProgressBar from '../../components/teacher/SetProgressBar';
import Modal from '../../components/Modal';
import Button from '../../components/Button';
import { useTeacherCourses } from '../../context/TeacherCourseContext';
import { useToast } from '../../context/ToastContext';
import { getCourseById, getCourseAssessments } from '../../data/teacher/teacherCourseService';
import { makeSet, setStatusTone, getSetCount, getChapterCount, getAssessmentCount } from '../../data/teacher/courseStore';

export default function TeacherCourseDetailsPage() {
  const { courseId } = useParams();
  const { addSet } = useTeacherCourses();
  const { showToast } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');

  const course = useMemo(() => getCourseById(courseId), [courseId]);
  const assessments = useMemo(() => (course ? getCourseAssessments(courseId) : []), [course, courseId]);

  if (!course) {
    return (
      <div className="page-shell">
        <div className="card empty">
          <div className="empty-icon"><BookOpen size={30} /></div>
          <div className="empty-title">Course not found</div>
          <div className="empty-msg">This course could not be found.</div>
          <Link to="/teacher/courses" className="btn btn-primary mt-16" style={{ margin: '16px auto 0' }}>
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const sets = course.sets || [];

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
    const newSet = makeSet(sets.length + 1, name);
    addSet(courseId, newSet);
    showToast('Set added to the course.', 'success');
    setAddOpen(false);
    setNewName('');
  };

  return (
    <div className="page-shell" style={{ maxWidth: 1240 }}>
      <div className="page-head">
        <div>
          <Link to="/teacher/courses" className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }}>
            <ArrowLeft size={15} /> Courses
          </Link>
          <div className="flex items-center gap-10 wrap">
            <h1 className="page-title">{course.name}</h1>
            <StatusBadge tone={course.status === 'Published' ? 'green' : 'orange'}>{course.status}</StatusBadge>
          </div>
          <p className="page-subtitle">
            {course.level} · {getSetCount(course)} set{getSetCount(course) === 1 ? '' : 's'} · {getChapterCount(course)} chapter{getChapterCount(course) === 1 ? '' : 's'} · {getAssessmentCount(course)} assessment{getAssessmentCount(course) === 1 ? '' : 's'}
            {course.enrolled ? ` · ${course.enrolled} enrolled` : ''}
          </p>
        </div>
        <div className="flex gap-10">
          <Button variant="secondary" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add Set
          </Button>
          <Link to={`/teacher/courses/${courseId}/edit`} className="btn btn-primary">
            <Pencil size={16} /> Edit Course
          </Link>
        </div>
      </div>

      <div className="card card-pad mb-24">
        <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', alignItems: 'center', gap: 24 }}>
          <div>
            <p className="muted" style={{ lineHeight: 1.6 }}>{course.description}</p>
            <div className="grid grid-2 mt-16" style={{ gap: 8 }}>
              <div className="info-row"><span className="k">Target class</span><span className="v">{course.targetClass || '—'}</span></div>
              <div className="info-row"><span className="k">Duration</span><span className="v">{course.duration || '—'}</span></div>
              <div className="info-row"><span className="k">Last updated</span><span className="v">{course.lastUpdated}</span></div>
              <div className="info-row"><span className="k">Created by</span><span className="v">{course.createdBy || 'You'}</span></div>
            </div>
          </div>
          <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
            <div className="small semibold mb-8">Authoring progress</div>
            <SetProgressBar course={course} size="md" />
            <div className="tiny muted mt-8">
              {sets.length === 0
                ? 'No Sets added'
                : `${sets.filter((s) => s.status === 'Published' || s.status === 'Ready').length} of ${sets.length} sets are ready or published.`}
            </div>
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

      {sets.length > 0 ? (
        <div className="grid mb-24" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
          {sets.map((set, i) => (
            <SetCard key={set.id} courseId={courseId} set={set} index={i} />
          ))}
        </div>
      ) : (
        <div className="card empty mb-24">
          <div className="empty-icon"><Layers size={30} /></div>
          <div className="empty-title">No Sets added</div>
          <div className="empty-msg">
            This course does not have any sets yet. Sets are required for every course — add your first set to begin.
          </div>
          <Button variant="primary" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add First Set
          </Button>
        </div>
      )}

      <div className="card-head">
        <h2 className="section-title">
          <ClipboardList size={19} /> Assessments
        </h2>
      </div>
      <div className="card card-pad mb-24">
        {assessments.length > 0 ? (
          assessments.map((assessment) => (
            <div className="list-row" key={assessment.id}>
              <div className="stat-icon blue" style={{ width: 40, height: 40, borderRadius: 12 }}>
                <ClipboardList size={18} />
              </div>
              <div className="grow">
                <div className="semibold small">{assessment.title}</div>
                <div className="tiny muted">
                  {assessment.set ? `${assessment.set} · ` : ''}{assessment.questionCount || assessment.questions?.length || 0} questions
                  {assessment.date ? ` · ${assessment.date}` : ''}
                </div>
              </div>
              <StatusBadge tone={setStatusTone(assessment.status)}>{assessment.status || 'Draft'}</StatusBadge>
            </div>
          ))
        ) : (
          <div className="empty">
            <div className="empty-icon"><ClipboardList size={30} /></div>
            <div className="empty-title">No assessments yet</div>
            <div className="empty-msg">
              Create an assessment for a set from the set page, or from the set cards above.
            </div>
          </div>
        )}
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
          <div className="tiny muted mt-8">
            This set becomes Set {sets.length + 1} in “{course.name}”. You can add chapters, lessons and materials after creating it.
          </div>
        </div>
      </Modal>
    </div>
  );
}
