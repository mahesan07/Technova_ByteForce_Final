import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Timer, Flag, ChevronLeft, ChevronRight, Send, ShieldAlert, AlertTriangle } from 'lucide-react';
import { assessments, buildAssessmentSet } from '../data/assessments';
import QuestionCard from '../components/QuestionCard';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { useToast } from '../context/ToastContext';
import { saveAssessmentResult } from '../services/assessmentResultsService';

export default function AssessmentPortalPage() {
  const { assessmentId: id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const assessment = assessments.find((a) => a.id === id) || assessments[0];

  const questions = useMemo(() => buildAssessmentSet(assessment.questions || 10), [assessment.questions]);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [remaining, setRemaining] = useState(assessment.durationMin * 60);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const question = questions[index];
  const answeredCount = Object.keys(answers).filter((k) => {
    const v = answers[k];
    return v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0);
  }).length;
  const flaggedCount = Object.keys(flagged).filter((k) => flagged[k]).length;

  useEffect(() => {
    const beforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = 'Assessment mode is active. Leaving this page may submit your attempt.';
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, []);

  useEffect(() => {
    const iv = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(iv);
          if (!submitted) doSubmit();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted]);

  const minutes = Math.floor(Math.max(0, remaining) / 60);
  const seconds = String(Math.max(0, remaining) % 60).padStart(2, '0');
  const lowTime = remaining < 5 * 60;

  const saveAndNext = () => {
    setIndex((i) => Math.min(i + 1, questions.length - 1));
  };

  const markForReview = () => {
    setFlagged((prev) => ({ ...prev, [question.key]: !prev[question.key] }));
    showToast(flagged[question.key] ? 'Removed review mark.' : 'Question marked for review.', 'info');
    setIndex((i) => Math.min(i + 1, questions.length - 1));
  };

  const doSubmit = () => {
    if (submitted) return;
    setSubmitted(true);
    const finalAnswers = answersRef.current;
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    questions.forEach((q) => {
      const v = finalAnswers[q.key];
      const has = v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0);
      if (!has) {
        unanswered += 1;
        return;
      }
      const ok = checkAnswer(q, v);
      if (ok) correct += 1;
      else incorrect += 1;
    });
    const total = questions.length;
    const score = correct * (assessment.marks / total);
    const percentage = Math.round((correct / total) * 100);
    const grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : percentage >= 50 ? 'D' : 'F';

    const result = {
      name: assessment.name,
      course: assessment.course,
      topic: assessment.topic,
      score: Math.round(score),
      total: assessment.marks,
      percentage,
      grade,
      correct,
      incorrect,
      unanswered,
      timeTaken: formatTime(assessment.durationMin * 60 - remaining),
      questions,
      answers: finalAnswers,
      answeredCount,
    };

    saveAssessmentResult(assessment.id, result);
    navigate(`/student/assessments/${assessment.id}/result`, {
      state: result,
    });
  };

  const submitAttempt = () => {
    const unansweredNow = questions.length - answeredCount;
    if (unansweredNow > 0) {
      showToast(`${unansweredNow} question(s) still unanswered.`, 'warning', 'Unanswered questions');
    }
    doSubmit();
  };

  const goTo = (i) => setIndex(i);

  return (
    <div className="assess-shell">
      <div className="assess-topbar">
        <div className="assess-topbar-inner">
          <div>
            <div className="assess-title">{assessment.name}</div>
            <div className="assess-sub">
              {assessment.course} · Question {index + 1} of {questions.length}
            </div>
          </div>
          <div className={`assess-timer ${lowTime ? '' : 'calm'}`}>
            <Timer size={18} />
            {minutes}:{seconds}
          </div>
          <Button variant="primary" size="sm" onClick={() => setSubmitOpen(true)}>
            <Send size={15} /> Submit Assessment
          </Button>
        </div>
      </div>

      {lowTime && (
        <div className="assess-warning-bar">
          <AlertTriangle size={16} />
          Less than 5 minutes remaining. Unanswered questions will be marked incorrect on auto-submit.
        </div>
      )}
      <div className="assess-warning-bar" style={{ background: 'var(--info-soft)', borderBottomColor: '#bae6fd', color: '#0369a1', padding: '6px 32px' }}>
        <ShieldAlert size={14} /> Assessment mode is active. Leaving this page may submit your attempt.
      </div>

      <div className="assess-body">
        <div>
          <QuestionCard
            question={question}
            value={answers[question.key]}
            onChange={(key, v) => setAnswers((prev) => ({ ...prev, [key]: v }))}
          />

          <div className="assess-nav-bar">
            <Button variant="secondary" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
              <ChevronLeft size={16} /> Previous
            </Button>
            <Button variant="secondary" onClick={markForReview}>
              <Flag size={16} /> {flagged[question.key] ? 'Unmark' : 'Mark for Review'}
            </Button>
            <Button variant="secondary" onClick={saveAndNext} disabled={index === questions.length - 1}>
              Save and Next <ChevronRight size={16} />
            </Button>
            <Button onClick={() => setSubmitOpen(true)}>
              <Send size={16} /> Submit Assessment
            </Button>
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between">
            <span className="semibold small">Question palette</span>
            <span className="tiny muted">{flaggedCount} flagged</span>
          </div>
          <div className="palette">
            {questions.map((q, i) => {
              const has = isAnswered(answers[q.key]);
              const isFlagged = flagged[q.key];
              return (
                <button
                  key={q.key}
                  className={`palette-num ${i === index ? 'current' : ''} ${isFlagged ? 'flagged' : has ? 'answered' : ''}`}
                  onClick={() => goTo(i)}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="divider" />
          <div className="flex-col gap-8 tiny muted">
            <span className="status-line"><span className="dot dot-blue" /> Current</span>
            <span className="status-line"><span className="dot dot-green" /> Answered</span>
            <span className="status-line"><span className="dot dot-orange" /> Marked for review</span>
            <span className="status-line"><span className="dot dot-grey" /> Not attempted</span>
          </div>
          <div className="divider" />
          <div className="info-row">
            <span className="k">Answered</span>
            <span className="v">{answeredCount}/{questions.length}</span>
          </div>
          <div className="info-row">
            <span className="k">Not attempted</span>
            <span className="v">{questions.length - answeredCount}</span>
          </div>
        </div>
      </div>

      <Modal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        title="Submit assessment?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSubmitOpen(false)}>
              Keep working
            </Button>
            <Button variant="primary" onClick={submitAttempt}>
              Confirm submit
            </Button>
          </>
        }
      >
        <div className="flex-col gap-12">
          <p className="muted">
            Submitting is final — answers cannot be changed afterwards.
          </p>
          <div className="info-row">
            <span className="k">Questions answered</span>
            <span className="v">{answeredCount}/{questions.length}</span>
          </div>
          {questions.length - answeredCount > 0 && (
            <div className="card card-pad" style={{ background: 'var(--warning-soft)', borderColor: 'var(--warning-border)' }}>
              <p className="small">
                <AlertTriangle size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
                You still have <strong>{questions.length - answeredCount} unanswered question(s)</strong>. They will be marked incorrect.
              </p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

function isAnswered(v) {
  return v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0);
}

function normalize(v) {
  return String(v ?? '').trim().toLowerCase().replace(/\s+/g, '');
}

function checkAnswer(q, v) {
  switch (q.type) {
    case 'mcq':
      return v === q.correctIndex;
    case 'numerical':
      return normalize(v) === normalize(q.answer);
    case 'fill': {
      if (!Array.isArray(v) || v.length !== q.answers.length) return false;
      return q.answers.every((a, i) => normalize(v[i]) === normalize(a));
    }
    default:
      return false;
  }
}

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s} min`;
}
