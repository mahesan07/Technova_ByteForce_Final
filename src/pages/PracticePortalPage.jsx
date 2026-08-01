import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Pause, Play, Clock, LogOut, Check, X, ChevronRight, Timer, CheckCircle2 } from 'lucide-react';
import { courses } from '../data/courses';
import { buildPracticeSet } from '../data/questions';
import QuestionCard from '../components/QuestionCard';
import AIPanel from '../components/AIPanel';
import ProgressBar from '../components/ProgressBar';
import Button from '../components/Button';
import Modal from '../components/Modal';
import { useToast } from '../context/ToastContext';
import { useSession } from '../context/SessionContext';

function normalize(v) {
  return String(v ?? '').trim().toLowerCase().replace(/\s+/g, '');
}

function isCorrect(question, answer) {
  switch (question.type) {
    case 'mcq':
    case 'graph':
    case 'geometry':
      return answer === question.correctIndex;
    case 'numerical':
    case 'equation':
      return normalize(answer) === normalize(question.answer);
    case 'fill': {
      if (!Array.isArray(answer) || answer.length !== question.answers.length) return false;
      return question.answers.every((a, i) => normalize(answer[i]) === normalize(a));
    }
    case 'matching': {
      if (!Array.isArray(answer) || answer.length !== question.pairs.length) return false;
      return question.pairs.every((p, i) => normalize(answer[i]) === normalize(p.right));
    }
    case 'steps': {
      if (!Array.isArray(answer) || answer.length !== question.steps.length) return false;
      return answer.every((idx, pos) => idx === pos);
    }
    case 'error':
      return answer === question.errorLines.findIndex((l) => l.hasError);
    default:
      return false;
  }
}

export default function PracticePortalPage() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [params] = useSearchParams();
  const { showToast } = useToast();
  const { addMistake, recordPractice } = useSession();

  const course = courses.find((c) => c.id === courseId) || courses[0];
  const topic = params.get('topic') || course.recommendedTopic;
  const difficulty = params.get('difficulty') || 'Intermediate';
  const durationMin = Number(params.get('duration')) || 0;
  const count = Number(params.get('count')) || 10;
  const types = (params.get('types') || '').split(',').filter(Boolean);

  const questions = useMemo(() => buildPracticeSet(courseId, types, count), [courseId, types, count]);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});
  const [attempts, setAttempts] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [aiStatus, setAiStatus] = useState('idle');
  const [paused, setPaused] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const question = questions[index];
  const answeredCount = Object.keys(results).length;
  const remainingCount = questions.length - answeredCount;
  const correctCount = Object.values(results).filter((r) => r === 'correct').length;

  const finished = useRef(false);
  const resultsRef = useRef(results);
  useEffect(() => {
    resultsRef.current = results;
  }, [results]);

  useEffect(() => {
    if (durationMin <= 0) return undefined;
    if (paused) return undefined;
    const started = Date.now();
    const iv = setInterval(() => {
      const now = Math.floor((Date.now() - started) / 1000) + elapsed;
      if (now >= durationMin * 60) {
        clearInterval(iv);
        setElapsed(durationMin * 60);
        if (!finished.current) finishSession();
      } else {
        setElapsed(now);
      }
    }, 1000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMin, paused]);

  const timeLabel = useMemo(() => {
    const secs = durationMin > 0 ? durationMin * 60 - elapsed : elapsed;
    const mm = String(Math.floor(Math.max(0, secs) / 60)).padStart(2, '0');
    const ss = String(Math.max(0, secs) % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }, [elapsed, durationMin]);

  const handleSubmit = () => {
    const answer = answers[question.key];
    if (answer === undefined || answer === null || answer === '' || (Array.isArray(answer) && answer.length === 0)) {
      showToast('Select or enter an answer first.', 'warning');
      return;
    }
    const ok = isCorrect(question, answer);
    const attemptNum = (attempts[question.key] || 0) + 1;
    setAttempts((prev) => ({ ...prev, [question.key]: attemptNum }));

    if (ok) {
      setResults((prev) => ({ ...prev, [question.key]: 'correct' }));
      setFeedback({ ok: true });
      setAiStatus('correct');
      showToast('Correct! Well done.', 'success', 'Great job');
      setTimeout(() => goNext(), 900);
    } else {
      setResults((prev) => ({ ...prev, [question.key]: 'wrong' }));
      setFeedback({ ok: false });
      if (attemptNum >= 2) {
        setAiStatus('repeatedWrong');
      } else {
        setAiStatus('wrong');
      }
      showToast(attemptNum >= 2 ? "Let's break this into smaller steps." : 'Almost there — check the sign and try again.', 'error', 'Not quite');
    }
  };

  const handleSkip = () => {
    setResults((prev) => ({ ...prev, [question.key]: 'skipped' }));
    setFeedback({ skipped: true });
    setAiStatus('skipped');
    showToast('Skipped. You can review this question later.', 'info', 'Question skipped');
    setTimeout(() => goNext(), 500);
  };

  const goNext = () => {
    const answeredNow = answeredCount + 1;
    if (answeredNow >= questions.length) {
      if (!finished.current) finishSession();
      return;
    }
    setIndex((i) => Math.min(i + 1, questions.length - 1));
    setFeedback(null);
    setAiStatus('idle');
  };

  const finishSession = () => {
    if (finished.current) return;
    finished.current = true;
    recordPractice();
    let correct = 0;
    let incorrect = 0;
    let skipped = 0;
    const finalResults = resultsRef.current;
    questions.forEach((q) => {
      const st = finalResults[q.key];
      if (st === 'correct') correct += 1;
      else if (st === 'skipped') skipped += 1;
      else incorrect += 1;
    });
    const accuracy = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    navigate('/student/practice/result', {
      state: {
        course,
        topic,
        difficulty,
        durationMin,
        questions,
        results: finalResults,
        answers,
        correct,
        incorrect,
        skipped,
        accuracy,
        timeTaken: timeLabel,
      },
    });
  };

  const addToNotebook = () => {
    addMistake(`${course.name} — ${question.text}`, course.name);
    showToast('Question saved to your Mistake Notebook.', 'success', 'Mistake Notebook');
  };

  const goTo = (i) => {
    if (results[questions[i].key]) {
      setIndex(i);
      setFeedback(null);
    }
  };

  return (
    <div className="practice-portal">
      <div className="portal-topbar">
        <div className="portal-topbar-inner">
          <div className="portal-meta">
            <div className="flex items-center gap-8 wrap">
              <span className="semibold" style={{ fontSize: 15 }}>{course.name}</span>
              <span className="badge badge-blue">{topic}</span>
              <span className="badge badge-grey">{difficulty}</span>
            </div>
            <div className="flex items-center gap-12 mt-8">
              <span className="tiny muted">Question {index + 1} of {questions.length}</span>
              <ProgressBar value={((index + 1) / questions.length) * 100} className="grow" height={6} />
            </div>
          </div>

          <div className="flex items-center gap-12">
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 14px', borderRadius: 12 }}>
              <Timer size={17} color={durationMin > 0 && elapsed >= durationMin * 60 * 0.85 ? 'var(--danger)' : 'var(--primary)'} />
              <span className="semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>{timeLabel}</span>
              <span className="tiny muted">{durationMin > 0 ? 'remaining' : 'elapsed'}</span>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setPaused((p) => !p)}>
              {paused ? <Play size={15} /> : <Pause size={15} />}
              {paused ? 'Resume' : 'Pause'}
            </Button>
            <Button variant="danger-outline" size="sm" onClick={() => setExitOpen(true)}>
              <LogOut size={15} /> Exit Practice
            </Button>
          </div>
        </div>
      </div>

      <div className="portal-body">
        <div>
          {feedback && (
            <div
              className={`card card-pad mb-16`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                background: feedback.ok ? 'var(--success-soft)' : feedback.skipped ? 'var(--surface-2)' : 'var(--danger-soft)',
                borderColor: feedback.ok ? 'var(--success-border)' : feedback.skipped ? 'var(--border)' : 'var(--danger-border)',
              }}
            >
              {feedback.ok ? (
                <CheckCircle2 size={22} color="var(--success)" />
              ) : feedback.skipped ? (
                <ChevronRight size={22} color="var(--text-faint)" />
              ) : (
                <X size={22} color="var(--danger)" />
              )}
              <div>
                <div className="semibold">
                  {feedback.ok ? 'Correct!' : feedback.skipped ? 'Question skipped' : 'Not quite — try again'}
                </div>
                <div className="small muted">
                  {feedback.ok
                    ? question.explanation
                    : feedback.skipped
                      ? 'You can add this question to your Mistake Notebook to review it later.'
                      : 'Check the hint on the right panel for guidance.'}
                </div>
              </div>
            </div>
          )}

          <QuestionCard question={question} value={answers[question.key]} onChange={(key, v) => setAnswers((prev) => ({ ...prev, [key]: v }))} />

          <div className="flex gap-12 mt-16 wrap">
            <Button size="lg" onClick={handleSubmit}>
              <Check size={18} /> Submit Answer
            </Button>
            <Button variant="secondary" size="lg" onClick={handleSkip}>
              <ChevronRight size={18} /> Skip
            </Button>
            {index < questions.length - 1 && ['correct', 'skipped'].includes(results[question.key]) && (
              <Button variant="ghost" size="lg" onClick={() => goTo(index + 1)}>
                Next question <ChevronRight size={18} />
              </Button>
            )}
          </div>

          {results[question.key] && (
            <div className="card card-pad mt-16" style={{ background: 'var(--surface-2)' }}>
              <div className="semibold small mb-8">Progress summary</div>
              <div className="grid grid-3" style={{ gap: 12 }}>
                <div className="info-row">
                  <span className="k">Answered</span>
                  <span className="v">{answeredCount}/{questions.length}</span>
                </div>
                <div className="info-row">
                  <span className="k">Correct</span>
                  <span className="v">{correctCount}</span>
                </div>
                <div className="info-row">
                  <span className="k">Remaining</span>
                  <span className="v">{remainingCount}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex-col gap-24">
          <AIPanel status={aiStatus} question={question} onAddMistake={addToNotebook} />

          {questions.length > 1 && (
            <div className="card card-pad">
              <div className="semibold small mb-12">Question navigator</div>
              <div className="palette">
                {questions.map((q, i) => {
                  const st = results[q.key];
                  return (
                    <button key={q.key} className={`palette-num ${i === index ? 'current' : ''} ${st ? 'answered' : ''}`} onClick={() => goTo(i)}>
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between mt-12 tiny muted">
                <span>{answeredCount} answered</span>
                <span>{remainingCount} remaining</span>
              </div>
            </div>
          )}

          <Button variant="secondary" onClick={() => setExitOpen(true)}>
            <Clock size={16} /> Finish practice now
          </Button>
        </div>
      </div>

      <Modal
        open={exitOpen}
        onClose={() => setExitOpen(false)}
        title="Exit practice?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setExitOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={finishSession}>
              Exit practice
            </Button>
          </>
        }
      >
        <p className="muted">
          Practice is not an official assessment. Exiting now will finish this session and show your results.
        </p>
      </Modal>
    </div>
  );
}
