import { useMemo, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, GraduationCap, BookOpen, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  getCourseById,
  getCourseProgress,
  getAllMaterials,
  toggleMaterialComplete,
  setLastViewedMaterial,
  getStudentCourseProgress,
} from '../../data/courseRepository';
import CourseLessonSidebar from '../../components/student/learning/CourseLessonSidebar';
import MaterialViewer from '../../components/student/learning/MaterialViewer';
import MaterialCompletionControl from '../../components/student/learning/MaterialCompletionControl';
import ProgressBar from '../../components/ProgressBar';
import StatusBadge from '../../components/StatusBadge';

export default function CourseLearningPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const course = useMemo(() => getCourseById(courseId || ''), [courseId]);

  const flat = useMemo(
    () => getAllMaterials(course).map(({ lesson, material }, i) => ({ lesson, material, index: i })),
    [course],
  );

  const initial = useMemo(() => {
    if (flat.length === 0) return { lessonId: null, materialId: null };
    const last = getStudentCourseProgress(courseId || '').last;
    const match = flat.find((item) => item.material.id === last);
    if (match) return { lessonId: match.lesson.id, materialId: match.material.id };
    return { lessonId: flat[0].lesson.id, materialId: flat[0].material.id };
  }, [flat, courseId]);

  const [active, setActive] = useState(initial);
  const [progress, setProgress] = useState(() => getCourseProgress(courseId || '', course));

  const activeItem = flat.find((item) => item.material.id === active.materialId) || null;

  const selectMaterial = useCallback(
    (lessonId, materialId) => {
      setActive({ lessonId, materialId });
      setLastViewedMaterial(courseId, materialId);
    },
    [courseId],
  );

  const goTo = (index) => {
    const item = flat[index];
    if (item) {
      setActive({ lessonId: item.lesson.id, materialId: item.material.id });
      setLastViewedMaterial(courseId, item.material.id);
    }
  };

  const toggleDone = (materialId, done) => {
    toggleMaterialComplete(courseId, materialId, done);
    setProgress(getCourseProgress(courseId || '', course));
  };

  const handleNext = () => {
    if (!activeItem) return;
    if (activeItem.index < flat.length - 1) {
      goTo(activeItem.index + 1);
    }
  };

  const handlePrev = () => {
    if (!activeItem) return;
    if (activeItem.index > 0) {
      goTo(activeItem.index - 1);
    }
  };

  const handleCompleteAndContinue = () => {
    if (!activeItem) return;
    toggleDone(activeItem.material.id, true);
    if (activeItem.index < flat.length - 1) {
      goTo(activeItem.index + 1);
    }
  };

  if (!course) {
    return (
      <div className="page-shell">
        <Link to="/student/learn" className="back-link"><ArrowLeft size={15} /> Back to Learn</Link>
        <div className="card mt-16">
          <div className="empty">
            <div className="empty-icon"><AlertCircle size={30} /></div>
            <h3 className="empty-title">Course not found</h3>
            <p className="empty-msg">This course may have been removed by your teacher.</p>
            <Link to="/student/learn" className="btn btn-primary">Browse courses</Link>
          </div>
        </div>
      </div>
    );
  }

  const levelTone = course.level === 'Advanced' ? 'orange' : course.level === 'Intermediate' ? 'blue' : 'green';

  if (flat.length === 0) {
    return (
      <div className="page-shell">
        <Link to="/student/learn" className="back-link"><ArrowLeft size={15} /> Back to Learn</Link>
        <div className="card mt-16">
          <div className="empty">
            <div className="empty-icon"><BookOpen size={30} /></div>
            <h3 className="empty-title">This course has no lessons yet</h3>
            <p className="empty-msg">Your teacher hasn't published any materials for this course.</p>
          </div>
        </div>
      </div>
    );
  }

  const isCurrentDone = activeItem && progress.completed.includes(activeItem.material.id);

  return (
    <div className="page-shell">
      <Link to="/student/learn" className="back-link"><ArrowLeft size={15} /> Back to Learn</Link>

      <div className="card card-pad mt-16">
        <div className="flex wrap gap-12 items-center" style={{ justifyContent: 'space-between' }}>
          <div className="flex gap-14 items-center">
            <div className={`course-icon c-${course.colorIndex ?? 0}`} style={{ width: 52, height: 52, borderRadius: 15 }}>
              <BookOpen size={24} />
            </div>
            <div>
              <h1 className="page-title mb-4" style={{ fontSize: 24 }}>{course.name}</h1>
              <div className="flex wrap gap-8 items-center">
                <StatusBadge tone={levelTone}>{course.level}</StatusBadge>
                <StatusBadge tone="grey"><GraduationCap size={13} /> {course.teacherName || 'Your teacher'}</StatusBadge>
                {progress.complete && <StatusBadge tone="green"><CheckCircle2 size={13} /> Course completed</StatusBadge>}
              </div>
            </div>
          </div>
        </div>
        <p className="muted small mt-12" style={{ maxWidth: 640 }}>{course.description}</p>

        <div className="mt-16">
          <div className="flex justify-between tiny muted mb-8">
            <span>{progress.done} of {progress.total} materials completed</span>
            <span>{progress.pct}%</span>
          </div>
          <ProgressBar value={progress.pct} tone={progress.complete ? 'green' : 'blue'} />
        </div>
      </div>

      <div className="course-learning-layout mt-16">
        <CourseLessonSidebar
          course={course}
          progress={progress}
          activeLessonId={active.lessonId}
          activeMaterialId={active.materialId}
          onSelectMaterial={selectMaterial}
        />

        <div className="course-content">
          {activeItem ? (
            <>
              <div className="card card-pad">
                <div className="tiny muted">{activeItem.lesson.name}</div>
                <h2 className="section-title mt-4">{activeItem.material.title || activeItem.material.name || 'Material'}</h2>
                <div className="divider" />
                <MaterialViewer material={activeItem.material} boardId={`mat-${activeItem.material.id}`} />
              </div>

              <div className="flex wrap gap-12 items-center justify-between mt-16">
                <MaterialCompletionControl completed={!!isCurrentDone} onToggle={(done) => toggleDone(activeItem.material.id, done)} />
                <div className="flex gap-10 wrap">
                  <button className="btn btn-secondary" onClick={handlePrev} disabled={activeItem.index === 0}>
                    <ChevronLeft size={16} /> Previous
                  </button>
                  {activeItem.index < flat.length - 1 ? (
                    <>
                      <button className="btn btn-ghost" onClick={handleCompleteAndContinue}>
                        Complete &amp; continue <ChevronRight size={16} />
                      </button>
                      <button className="btn btn-primary" onClick={handleNext}>
                        Next <ChevronRight size={16} />
                      </button>
                    </>
                  ) : (
                    <button className="btn btn-primary" onClick={() => navigate('/student/learn')}>
                      Course finished <CheckCircle2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="card">
              <div className="empty">
                <div className="empty-icon"><BookOpen size={30} /></div>
                <h3 className="empty-title">Nothing selected</h3>
                <p className="empty-msg">Choose a material from the course outline.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
