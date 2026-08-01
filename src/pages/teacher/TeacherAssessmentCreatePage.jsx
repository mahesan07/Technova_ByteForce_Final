import { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, AlertTriangle } from 'lucide-react';
import AssessmentCreator from '../../components/teacher/assessment/AssessmentCreator';
import { useTeacherCourses } from '../../context/TeacherCourseContext';
import { useToast } from '../../context/ToastContext';
import { getCourseById, saveSetAssessmentDraft } from '../../data/teacher/teacherCourseService';
import { getAssessmentDraft, makeAssessment, assessmentDraftKey } from '../../data/teacher/courseStore';

export default function TeacherAssessmentCreatePage() {
  const { courseId, setId } = useParams();
  const navigate = useNavigate();
  const { addAssessment, addCourse, updateSet } = useTeacherCourses();
  const { showToast } = useToast();

  const course = useMemo(() => (courseId ? getCourseById(courseId) : null), [courseId]);
  const set = useMemo(
    () => course?.sets?.find((s) => s.id === setId) || null,
    [course, setId],
  );

  const initialDraft = useMemo(() => {
    if (!courseId || !setId) return null;
    const draft = getAssessmentDraft(courseId, setId);
    if (!draft) return null;
    return { ...makeAssessment(), ...draft };
  }, [courseId, setId]);

  if (!courseId || !setId) {
    return (
      <div className="page-shell">
        <div className="card empty">
          <div className="empty-icon"><AlertTriangle size={30} /></div>
          <div className="empty-title">Information Missing</div>
          <div className="empty-msg">Course or Set information is missing.</div>
          <Link to="/teacher/courses" className="btn btn-primary mt-16" style={{ margin: '16px auto 0' }}>
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  if (!course || !set) {
    return (
      <div className="page-shell">
        <div className="card empty">
          <div className="empty-icon"><BookOpen size={30} /></div>
          <div className="empty-title">Set not found</div>
          <div className="empty-msg">The course or set could not be found.</div>
          <Link to={`/teacher/courses/${courseId}`} className="btn btn-primary mt-16" style={{ margin: '16px auto 0' }}>
            Back to Course
          </Link>
        </div>
      </div>
    );
  }

  const syncSetRecord = (draft, count) => {
    const status = count > 0 ? 'questions-added' : 'pending';
    const patch = {
      assessmentStatus: status,
      assessmentQuestionCount: count,
      assessmentDraftId: draft.id || null,
      assessmentDraftStorageKey: assessmentDraftKey(courseId, setId),
    };
    if (course.created) {
      updateSet(courseId, setId, patch);
    } else {
      addCourse({
        ...course,
        sets: (course.sets || []).map((s) => (s.id === setId ? { ...s, ...patch } : s)),
        owned: true,
      });
    }
  };

  const handleSave = (assessment) => {
    saveSetAssessmentDraft(courseId, setId, { ...assessment, savedAt: Date.now() });
    syncSetRecord(assessment, (assessment.questions || []).length);
    if (course.created) {
      addAssessment(courseId, setId, assessment);
    } else {
      addCourse({
        ...course,
        sets: (course.sets || []).map((s) =>
          s.id === setId ? { ...s, assessments: [...(s.assessments || []), assessment] } : s,
        ),
        owned: true,
      });
    }
    showToast(`Assessment “${assessment.title}” created for Set ${set.number}.`, 'success');
    navigate(`/teacher/courses/${courseId}/sets/${setId}`);
  };

  const handleSaveQuestions = (draft) => {
    if (!courseId || !setId) {
      showToast('Course or Set information is missing.', 'error');
      return;
    }
    const count = (draft.questions || []).length;
    const ok = saveSetAssessmentDraft(courseId, setId, draft);
    syncSetRecord(draft, count);
    if (ok) {
      showToast(`Saved ${count} question(s) for this Set.`, 'success');
    } else {
      showToast('Questions could not be saved. Please try again.', 'error');
    }
  };

  const goBack = () => navigate(`/teacher/courses/${courseId}/sets/${setId}`);

  return (
    <div className="page-shell" style={{ maxWidth: 1120 }}>
      <div className="page-head">
        <div>
          <Link to={`/teacher/courses/${courseId}/sets/${setId}`} className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }}>
            <ArrowLeft size={15} /> Set {set.number} details
          </Link>
          <h1 className="page-title">Create Assessment</h1>
          <p className="page-subtitle">
            Build a graded assessment for Set {set.number} — “{set.name}” in {course.name}. Questions can
            be multiple choice or theory.
          </p>
        </div>
      </div>

      <AssessmentCreator
        course={course}
        set={set}
        initial={initialDraft}
        onSave={handleSave}
        onCancel={goBack}
        onSkip={goBack}
        onSaveQuestions={handleSaveQuestions}
      />
    </div>
  );
}
