import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Save, ClipboardList } from 'lucide-react';
import CourseStepper from '../../components/teacher/course-builder/CourseStepper';
import CourseDetailsForm from '../../components/teacher/course-builder/CourseDetailsForm';
import AssessmentQuestionBuilder from '../../components/teacher/course-builder/AssessmentQuestionBuilder';
import CourseReview from '../../components/teacher/course-builder/CourseReview';
import SetListEditor from '../../components/teacher/SetListEditor';
import SetEditor from '../../components/teacher/SetEditor';
import { useTeacherCourses } from '../../context/TeacherCourseContext';
import { useToast } from '../../context/ToastContext';
import {
  DRAFT_KEY,
  emptyDraft,
  nextCourseId,
  readStore,
  todayLabel,
  validateSet,
  normalizeSetsForStorage,
} from '../../data/teacher/courseStore';

export default function TeacherCreateCoursePage() {
  const navigate = useNavigate();
  const { saveDraft, addCourse } = useTeacherCourses();
  const { showToast } = useToast();
  const [draft, setDraft] = useState(() => {
    const existing = readStore(DRAFT_KEY);
    return existing && existing.name !== undefined ? existing : emptyDraft();
  });
  const [step, setStep] = useState(1);
  const [attempted, setAttempted] = useState(false);

  const sets = draft.sets || [];

  const step1Ok = useMemo(
    () => Boolean(draft.name.trim() && draft.description.trim() && draft.level),
    [draft.name, draft.description, draft.level],
  );

  const step2Ok = (() => {
    if (!sets.length) return false;
    const names = sets.map((s) => (s.name || '').trim().toLowerCase()).filter(Boolean);
    if (names.length !== sets.length) return false;
    return new Set(names).size === names.length;
  })();

  const step3Ok = sets.length > 0 && sets.every((set) => validateSet(set).ok);

  const allSaved =
    sets.length > 0 &&
    sets.every((set) =>
      (set.chapters || []).every((chapter) =>
        (chapter.lessons || []).every((lesson) => lesson.saved),
      ),
    );

  const updateSet = (id, next) =>
    setDraft({ ...draft, sets: sets.map((s) => (s.id === id ? next : s)) });

  const buildCourse = (status) => ({
    ...draft,
    id: draft.id || nextCourseId(),
    status,
    createdBy: 'Surya Ganesan',
    lastEdited: todayLabel(),
    enrolled: draft.enrolled || 0,
    sets: normalizeSetsForStorage({ sets }).sets,
    lessons: [],
    assessmentStatus: draft.assessmentQuestions.length > 0 ? 'ready' : 'pending',
  });

  const persistDraft = () => {
    const course = buildCourse('draft');
    saveDraft(course);
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(course));
    } catch {
      /* storage unavailable */
    }
    return course;
  };

  const handleSaveDraft = () => {
    persistDraft();
    showToast('Draft saved successfully.', 'success');
  };

  const handleSaveQuestions = () => {
    persistDraft();
    showToast('Assessment questions saved with your draft.', 'success');
  };

  const goToSets = () => {
    setAttempted(true);
    if (!step1Ok) {
      showToast('Complete course name, level and description before continuing.', 'error');
      return;
    }
    setAttempted(false);
    setStep(2);
  };

  const goToContent = () => {
    setAttempted(true);
    if (!step2Ok) {
      showToast('Add at least one set with a unique, non-empty name.', 'error');
      return;
    }
    setAttempted(false);
    setStep(3);
  };

  const goToAssessment = () => {
    setAttempted(true);
    if (!step3Ok) {
      showToast('Complete and save chapters, lessons and materials for every set.', 'error');
      return;
    }
    setAttempted(false);
    setStep(4);
  };

  const handleAddCourse = () => {
    setAttempted(true);
    if (!step1Ok || !step2Ok || !step3Ok) {
      showToast('Course details, sets or set content are incomplete.', 'error');
      setStep(step1Ok ? (step2Ok ? 3 : 2) : 1);
      return;
    }
    const course = buildCourse('published');
    addCourse(course);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* noop */
    }
    showToast('Course added successfully.', 'success');
    navigate('/teacher/courses');
  };

  const validationItems = useMemo(
    () => [
      { id: 'details', label: 'Course name, level and description filled in', ok: step1Ok },
      { id: 'sets', label: 'At least one set added', ok: sets.length > 0 },
      {
        id: 'set-names',
        label: 'All sets have unique names',
        ok: step2Ok,
      },
      {
        id: 'content',
        label: 'Every set has complete chapters, lessons and materials',
        ok: step3Ok,
      },
      { id: 'saved', label: 'All set content saved', ok: allSaved },
    ],
    [step1Ok, step2Ok, step3Ok, allSaved, sets.length],
  );

  return (
    <div className="page-shell">
      <div className="page-head">
        <div>
          <h1 className="page-title">Create Course</h1>
          <p className="page-subtitle">
            Build a new mathematics course step by step: details, sets, chapters and lessons,
            assessment questions, then review. Nothing reaches the student side until you press Add Course.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={handleSaveDraft}>
          <Save size={16} /> Save Draft
        </button>
      </div>

      <div className="card card-pad mb-24">
        <CourseStepper current={step} />
      </div>

      {step === 1 && (
        <>
          <CourseDetailsForm draft={draft} onChange={setDraft} attempted={attempted} />
          <div className="flex gap-12 mt-16">
            <div className="grow" />
            <button className="btn btn-primary btn-lg" onClick={goToSets}>
              Next: Add Sets <ArrowRight size={16} />
            </button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="card card-pad">
            <div className="small semibold mb-12">Add Sets</div>
            <SetListEditor sets={sets} onChange={(list) => setDraft({ ...draft, sets: list })} showErrors={attempted} />
            <div className="tiny muted mt-16">
              Every course needs at least one set. Sets group chapters, lessons and materials — for
              example “Limits and Continuity” inside a Calculus course.
            </div>
          </div>
          <div className="flex gap-12 mt-16">
            <button className="btn btn-secondary" onClick={() => setStep(1)}>
              <ArrowLeft size={16} /> Back to Details
            </button>
            <div className="grow" />
            <button className="btn btn-primary btn-lg" onClick={goToContent}>
              Next: Chapters &amp; Lessons <ArrowRight size={16} />
            </button>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          {sets.map((set, i) => (
            <div className="mb-24" key={set.id}>
              <div className="card-head">
                <h2 className="section-title">Set {i + 1} — {set.name || 'Untitled'}</h2>
              </div>
              <div className="card card-pad">
                <SetEditor
                  set={set}
                  onChange={(next) => updateSet(set.id, next)}
                  boardPrefix={`course-${draft.id || 'new'}-set-${i}`}
                  showErrors={attempted}
                />
              </div>
            </div>
          ))}
          <div className="flex gap-12 mt-16">
            <button className="btn btn-secondary" onClick={() => setStep(2)}>
              <ArrowLeft size={16} /> Back to Sets
            </button>
            <div className="grow" />
            <button className="btn btn-primary btn-lg" onClick={goToAssessment}>
              Next: Assessment Questions <ArrowRight size={16} />
            </button>
          </div>
        </>
      )}

      {step === 4 && (
        <>
          <AssessmentQuestionBuilder
            questions={draft.assessmentQuestions}
            onChange={(questions) => setDraft({ ...draft, assessmentQuestions: questions })}
            onSkip={() => setStep(5)}
            onSaveQuestions={handleSaveQuestions}
            context={{ course: draft.name || 'Untitled Course' }}
          />
          <div className="flex gap-12 mt-16">
            <button className="btn btn-secondary" onClick={() => setStep(3)}>
              <ArrowLeft size={16} /> Back to Sets Content
            </button>
            <div className="grow" />
            <button className="btn btn-primary btn-lg" onClick={() => setStep(5)}>
              Continue to Review <ClipboardList size={16} />
            </button>
          </div>
        </>
      )}

      {step === 5 && (
        <CourseReview
          draft={draft}
          items={validationItems}
          onBack={() => setStep(4)}
          onSaveDraft={handleSaveDraft}
          onAdd={handleAddCourse}
        />
      )}
    </div>
  );
}
