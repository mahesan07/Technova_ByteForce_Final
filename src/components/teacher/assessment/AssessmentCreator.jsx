import { useEffect, useMemo, useState } from 'react';
import { Plus, Save, ArrowLeft, AlertTriangle, CheckCircle2, SkipForward, ListChecks } from 'lucide-react';
import {
  makeAssessment,
  makeAssessmentQuestion,
  validateAssessmentQuestion,
  getAssessmentDraft,
  assessmentDraftKey,
} from '../../../data/teacher/courseStore';
import QuestionBuilder from './QuestionBuilder';
import Modal from '../../Modal';
import { useToast } from '../../../context/ToastContext';

const DEV_MODE = typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV);

export default function AssessmentCreator({
  course,
  set,
  onSave,
  onCancel,
  onSaveQuestions,
  onSkip,
  initial,
}) {
  const { showToast } = useToast();
  const [assessment, setAssessment] = useState(() => ({
    ...makeAssessment(),
    status: 'Draft',
    ...(initial || {}),
  }));
  const [questions, setQuestions] = useState(() =>
    Array.isArray(initial?.questions) ? initial.questions : [],
  );
  const [chapterId, setChapterId] = useState(initial?.chapterId || '');
  const [lessonId, setLessonId] = useState(initial?.lessonId || '');
  const [showErrors, setShowErrors] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState('saved');
  const [showSkipConfirm, setShowSkipConfirm] = useState(false);

  const chapters = useMemo(() => set?.chapters || [], [set]);
  const selectedChapter = chapters.find((ch) => ch.id === chapterId);
  const lessons = selectedChapter?.lessons || [];
  const selectedLesson = lessons.find((l) => l.id === lessonId);

  useEffect(() => {
    const cid = course?.id;
    const sid = set?.id;
    if (!cid || !sid) return;
    const draft = getAssessmentDraft(cid, sid);
    if (!draft) return;
    if (Array.isArray(draft.questions)) {
      setQuestions(draft.questions);
    }
    setChapterId(draft.chapterId || '');
    setLessonId(draft.lessonId || '');
    setAssessment((prev) => {
      const meta = { ...prev };
      ['id', 'title', 'description', 'status', 'date', 'time', 'durationMin', 'totalMarks', 'assigned', 'topic'].forEach((k) => {
        if (draft[k] !== undefined) meta[k] = draft[k];
      });
      return meta;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.id, set?.id]);

  const mutateMeta = (patch) => {
    setAssessment((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  };

  const handleAddQuestion = () => {
    setQuestions((prev) => [...prev, makeAssessmentQuestion()]);
    setDirty(true);
  };

  const handleUpdateQuestion = (id, patch) => {
    setQuestions((prev) => prev.map((q) => (q.id === id ? patch : q)));
    setDirty(true);
  };

  const handleMoveQuestion = (id, dir) => {
    setQuestions((prev) => {
      const list = [...prev];
      const i = list.findIndex((q) => q.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return prev;
      [list[i], list[j]] = [list[j], list[i]];
      return list;
    });
    setDirty(true);
  };

  const handleDeleteQuestion = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setDirty(true);
  };

  const valid = (() => {
    const firstError = questions.reduce(
      (acc, q) => acc || (!validateAssessmentQuestion(q).ok ? validateAssessmentQuestion(q).errors[0] : null),
      null,
    );
    if (!(assessment.title || '').trim()) return 'Give the assessment a title.';
    if (!questions.length) return 'Add at least one question.';
    return firstError;
  })();

  const save = () => {
    setShowErrors(true);
    if (valid) {
      showToast(valid, 'error');
      return;
    }
    onSave({
      ...assessment,
      questions,
      courseId: course?.id,
      courseName: course?.name,
      setId: set?.id,
      set: set?.name,
      chapterId,
      chapter: selectedChapter?.title || '',
      lessonId,
      lesson: selectedLesson?.name || '',
      topic: selectedLesson?.topic || '',
      status: assessment.status || 'Draft',
    });
  };

  const doSaveQuestions = (onDone) => {
    for (const q of questions) {
      const result = validateAssessmentQuestion(q);
      if (!result.ok) {
        setShowErrors(true);
        showToast(result.errors[0], 'error');
        return;
      }
    }
    if (questions.length === 0) {
      showToast('Add at least one question before saving.', 'error');
      return;
    }
    setSaveStatus('saving');
    const enriched = questions.map((q, i) => ({
      ...q,
      courseId: course?.id,
      setId: set?.id,
      questionNumber: i + 1,
    }));
    const draft = {
      ...assessment,
      courseId: course?.id,
      courseName: course?.name,
      setId: set?.id,
      set: set?.name,
      chapterId,
      chapter: selectedChapter?.title || '',
      lessonId,
      lesson: selectedLesson?.name || '',
      topic: selectedLesson?.topic || '',
      status: assessment.status || 'Draft',
      questions: enriched,
      questionCount: enriched.length,
      updatedAt: new Date().toISOString(),
    };
    if (DEV_MODE) {
      console.debug('Saving assessment questions', {
        courseId: course?.id,
        setId: set?.id,
        count: enriched.length,
        storageKey: course?.id && set?.id ? assessmentDraftKey(course.id, set.id) : null,
      });
    }
    window.setTimeout(() => {
      try {
        if (onSaveQuestions) onSaveQuestions(draft);
        setDirty(false);
        setSaveStatus('saved');
        if (onDone) onDone();
      } catch {
        showToast('Questions could not be saved. Please try again.', 'error');
      }
    }, 400);
  };

  const handleSaveQuestions = () => doSaveQuestions();

  const handleSkip = () => {
    if (dirty) {
      setShowSkipConfirm(true);
    } else {
      onSkip?.();
    }
  };

  const statusText =
    saveStatus === 'saving' ? 'Saving…' : dirty ? 'Unsaved changes' : 'Saved just now';

  return (
    <div>
      {DEV_MODE && course?.id && set?.id && (
        <div className="card card-pad mb-16" style={{ background: 'var(--surface-2)' }}>
          <div className="small semibold mb-8">Dev: Assessment Question Builder (remove before shipping)</div>
          <div className="tiny" style={{ fontFamily: 'monospace', lineHeight: 1.7 }}>
            Current Course ID: {course.id}<br />
            Current Set ID: {set.id}<br />
            Questions in React state: {questions.length}<br />
            Storage key: {assessmentDraftKey(course.id, set.id)}
          </div>
        </div>
      )}

      <div className="card card-pad mb-16">
        <div className="small semibold mb-12">Assessment targeting</div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
          <div className="form-field">
            <label className="form-label">Course</label>
            <input className="input" value={course?.name || ''} readOnly />
          </div>
          <div className="form-field">
            <label className="form-label">Set</label>
            <input className="input" value={`Set ${set?.number || ''} — ${set?.name || ''}`} readOnly />
          </div>
          <div className="form-field">
            <label className="form-label">Chapter (optional)</label>
            <select className="select" value={chapterId} onChange={(e) => { setChapterId(e.target.value); setLessonId(''); setDirty(true); }}>
              <option value="">— Any chapter —</option>
              {chapters.map((ch, i) => (
                <option key={ch.id} value={ch.id}>Chapter {i + 1} · {ch.title || 'Untitled'}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Lesson (optional)</label>
            <select className="select" value={lessonId} onChange={(e) => { setLessonId(e.target.value); setDirty(true); }} disabled={!selectedChapter}>
              <option value="">— Any lesson —</option>
              {lessons.map((l, i) => (
                <option key={l.id} value={l.id}>Lesson {i + 1} · {l.name || 'Untitled'}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Topic (optional)</label>
            <input
              className="input"
              placeholder="e.g. Quadratic Formula"
              value={assessment.topic || selectedLesson?.topic || ''}
              onChange={(e) => mutateMeta({ topic: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="card card-pad mb-16">
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div className="form-field">
            <label className="form-label">Assessment title <span className="req">*</span></label>
            <input
              className="input"
              placeholder="e.g. Limits Graded Set 1"
              value={assessment.title || ''}
              onChange={(e) => mutateMeta({ title: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Status</label>
            <select
              className="select"
              value={assessment.status || 'Draft'}
              onChange={(e) => mutateMeta({ status: e.target.value })}
            >
              {['Draft', 'Ready', 'Published'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-field mt-16">
          <label className="form-label">Description</label>
          <textarea
            className="input"
            rows={2}
            placeholder="What does this assessment cover?"
            value={assessment.description || ''}
            onChange={(e) => mutateMeta({ description: e.target.value })}
          />
        </div>

        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16 }}>
          <div className="form-field mt-16">
            <label className="form-label">Date</label>
            <input className="input" placeholder="e.g. 5 Aug 2026" value={assessment.date || ''} onChange={(e) => mutateMeta({ date: e.target.value })} />
          </div>
          <div className="form-field mt-16">
            <label className="form-label">Time</label>
            <input className="input" placeholder="e.g. 10:00 AM" value={assessment.time || ''} onChange={(e) => mutateMeta({ time: e.target.value })} />
          </div>
          <div className="form-field mt-16">
            <label className="form-label">Duration (min)</label>
            <input className="input" type="number" min={1} placeholder="e.g. 40" value={assessment.durationMin || ''} onChange={(e) => mutateMeta({ durationMin: e.target.value })} />
          </div>
          <div className="form-field mt-16">
            <label className="form-label">Total marks</label>
            <input className="input" type="number" min={1} placeholder="e.g. 25" value={assessment.totalMarks || ''} onChange={(e) => mutateMeta({ totalMarks: e.target.value })} />
          </div>
          <div className="form-field mt-16">
            <label className="form-label">Assigned students</label>
            <input className="input" type="number" min={0} placeholder="e.g. 38" value={assessment.assigned || ''} onChange={(e) => mutateMeta({ assigned: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="card card-pad mb-16">
        <div className="flex gap-12 wrap" style={{ alignItems: 'center' }}>
          <button type="button" className="btn btn-secondary" onClick={handleAddQuestion}>
            <Plus size={16} /> Add Question
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSaveQuestions}>
            <Save size={16} /> Save Questions
          </button>
          <span className={`aq-save-status aq-save-status--${saveStatus === 'saving' ? 'saving' : dirty ? 'unsaved' : 'saved'}`}>
            {statusText}
          </span>
          <div className="grow" />
          <button type="button" className="btn btn-ghost" onClick={handleSkip}>
            <SkipForward size={16} /> Skip for Now
          </button>
        </div>
      </div>

      <div className="aq-section-head">
        <h2 className="section-title">
          <ListChecks size={18} /> Added Questions ({questions.length})
        </h2>
        <span className="tiny muted">
          {set?.id ? `Saved against Set ${set?.number || ''} — ${set?.name || ''} in ${course?.name || 'this course'}.` : 'Questions for this assessment.'}
        </span>
      </div>

      {questions.map((question, i) => (
        <QuestionBuilder
          key={question.id}
          question={question}
          index={i}
          total={questions.length}
          onChange={(q) => handleUpdateQuestion(question.id, q)}
          onMove={(dir) => handleMoveQuestion(question.id, dir)}
          onDelete={() => handleDeleteQuestion(question.id)}
          showErrors={showErrors}
        />
      ))}

      {questions.length === 0 && (
        <div className="card empty">
          <div className="empty-icon"><AlertTriangle size={30} /></div>
          <div className="empty-title">No questions have been added yet</div>
          <div className="empty-msg">Create the first question using the buttons above.</div>
        </div>
      )}

      <div className="flex gap-12 mt-16 wrap" style={{ alignItems: 'center' }}>
        <button type="button" className="btn btn-primary" onClick={save}>
          <CheckCircle2 size={16} /> Create Assessment
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          <ArrowLeft size={15} /> Cancel
        </button>
      </div>

      <Modal
        open={showSkipConfirm}
        onClose={() => setShowSkipConfirm(false)}
        title="Skip for Now?"
        size="sm"
        footer={
          <div className="flex gap-10 wrap">
            <button type="button" className="btn btn-secondary" onClick={() => { setShowSkipConfirm(false); doSaveQuestions(() => onSkip?.()); }}>
              <Save size={15} /> Save and Continue
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => { setShowSkipConfirm(false); onSkip?.(); }}>
              Continue Without Saving
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowSkipConfirm(false)}>
              Cancel
            </button>
          </div>
        }
      >
        <p className="muted" style={{ lineHeight: 1.6 }}>
          You have unsaved changes to the assessment questions for Set {set?.number || ''} — {set?.name || ''}.
          Save them before continuing, or continue without saving.
        </p>
      </Modal>
    </div>
  );
}
