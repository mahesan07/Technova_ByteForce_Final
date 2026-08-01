import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2, XCircle, SkipForward, Target, Timer, RotateCcw, BookOpen,
  ArrowLeft, LayoutDashboard, Sparkles, TrendingUp, TrendingDown, BookmarkPlus,
} from 'lucide-react';
import Button from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import QuestionCard from '../components/QuestionCard';
import { mockFeedback } from '../data/results';

export default function PracticeResultPage() {
  const location = useLocation();
  const data = location.state;
  const [reviewOpen, setReviewOpen] = useState(false);

  const fallback = {
    course: { id: 'algebra', name: 'Algebra', colorIndex: 0 },
    topic: 'Quadratic Equations',
    difficulty: 'Intermediate',
    correct: 7,
    incorrect: 2,
    skipped: 1,
    accuracy: 70,
    timeTaken: '08:24',
    questions: [],
    results: {},
    answers: {},
  };

  const s = data || fallback;
  const accuracy = s.accuracy ?? Math.round((s.correct / (s.correct + s.incorrect + s.skipped || 1)) * 100);
  const verdict = accuracy >= 85 ? 'Excellent' : accuracy >= 60 ? 'Good effort' : 'Needs practice';
  const verdictTone = accuracy >= 85 ? 'green' : accuracy >= 60 ? 'blue' : 'orange';

  const ringColor = accuracy >= 85 ? '#10b981' : accuracy >= 60 ? '#2563eb' : '#f59e0b';

  return (
    <div className="page-shell" style={{ maxWidth: 1240 }}>
      <div className="page-head">
        <div>
          <h1 className="page-title">Practice results</h1>
          <p className="page-subtitle">
            {s.course.name} · {s.topic} · {s.difficulty}
          </p>
        </div>
        <StatusBadge tone={verdictTone}>{verdict}</StatusBadge>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '320px 1fr', alignItems: 'start' }}>
        <div className="card card-pad" style={{ textAlign: 'center' }}>
          <div className="tiny muted semibold mb-16">Score</div>
          <div className="score-ring" style={{ background: `conic-gradient(${ringColor} ${accuracy * 3.6}deg, var(--surface-3) 0deg)` }}>
            <div className="score-ring-inner">
              <span className="val">{accuracy}%</span>
              <span className="cap">accuracy</span>
            </div>
          </div>
          <div className="grid grid-2 mt-16" style={{ gap: 10, textAlign: 'left' }}>
            <MiniStat icon={CheckCircle2} tone="green" value={s.correct} label="Correct" />
            <MiniStat icon={XCircle} tone="red" value={s.incorrect} label="Incorrect" />
            <MiniStat icon={SkipForward} tone="grey" value={s.skipped} label="Skipped" />
            <MiniStat icon={Timer} tone="blue" value={s.timeTaken} label="Time taken" />
          </div>
          <div className="divider" />
          <div className="info-row">
            <span className="k">Difficulty</span>
            <span className="v">{s.difficulty}</span>
          </div>
          <div className="info-row">
            <span className="k">Course</span>
            <span className="v">{s.course.name}</span>
          </div>
          <div className="info-row">
            <span className="k">Topic</span>
            <span className="v">{s.topic}</span>
          </div>
        </div>

        <div className="flex-col gap-24">
          <div className="card card-pad">
            <div className="flex items-center gap-12 mb-16">
              <div className="stat-icon blue" style={{ width: 44, height: 44, borderRadius: 13 }}>
                <Sparkles size={20} />
              </div>
              <div>
                <div className="semibold">Performance feedback</div>
                <div className="tiny muted">Mock AI-style analysis based on your session</div>
              </div>
            </div>

            <div className="grid grid-2" style={{ gap: 16 }}>
              <div className="card card-pad" style={{ background: 'var(--success-soft)', borderColor: 'var(--success-border)' }}>
                <div className="flex items-center gap-8 mb-12">
                  <TrendingUp size={17} color="var(--success-hover)" />
                  <span className="semibold small">Strong areas</span>
                </div>
                <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
                  {mockFeedback.strongAreas.map((a, i) => (
                    <li key={i} style={{ marginBottom: 6 }}>{a}</li>
                  ))}
                </ul>
              </div>
              <div className="card card-pad" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger-border)' }}>
                <div className="flex items-center gap-8 mb-12">
                  <TrendingDown size={17} color="var(--danger-hover)" />
                  <span className="semibold small">Weak areas</span>
                </div>
                <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
                  {mockFeedback.weakAreas.map((a, i) => (
                    <li key={i} style={{ marginBottom: 6 }}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="card card-pad mt-16" style={{ background: 'var(--primary-soft)', borderColor: 'var(--primary-border)' }}>
              <div className="flex items-center gap-8 mb-8">
                <Target size={17} color="var(--primary)" />
                <span className="semibold small">Suggested next topic</span>
              </div>
              <p className="small" style={{ color: 'var(--text)' }}>
                {mockFeedback.suggestedNextTopic} — practise this before your next assessment to close the gap.
              </p>
              <div className="flex gap-8 mt-12 wrap small">
                <StatusBadge tone="blue">Improvement: +{mockFeedback.improvement}% vs previous session</StatusBadge>
                <StatusBadge tone="orange">{mockFeedback.addedToNotebook} questions added to Mistake Notebook</StatusBadge>
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <h2 className="section-title">What next?</h2>
            <div className="btn-group">
              <Button onClick={() => setReviewOpen(true)}>
                <BookOpen size={16} /> Review Answers
              </Button>
              <Link to={`/student/practice/setup/${s.course.id}`} className="btn btn-secondary">
                <RotateCcw size={16} /> Retry Practice
              </Link>
              <Link to={`/student/practice/setup/${s.course.id}`} className="btn btn-secondary">
                <Target size={16} /> Practise Weak Topics
              </Link>
              <Link to="/student/practice" className="btn btn-ghost">
                <ArrowLeft size={16} /> Return to Practice
              </Link>
              <Link to="/student/dashboard" className="btn btn-ghost">
                <LayoutDashboard size={16} /> Return to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title="Review answers" size="lg">
        {s.questions.length > 0 ? (
          <div className="flex-col gap-16">
            {s.questions.map((q, i) => {
              const st = s.results[q.key];
              return (
                <div key={q.key}>
                  <div className="flex items-center justify-between mb-8">
                    <span className="badge badge-grey">Question {i + 1}</span>
                    <StatusBadge tone={st === 'correct' ? 'green' : st === 'skipped' ? 'grey' : 'red'}>
                      {st === 'correct' ? 'Correct' : st === 'skipped' ? 'Skipped' : 'Incorrect'}
                    </StatusBadge>
                  </div>
                  <QuestionCard question={q} value={s.answers[q.key]} readOnly showCorrect />
                  <div className="card card-pad mt-8" style={{ background: 'var(--primary-soft)', borderColor: 'var(--primary-border)' }}>
                    <div className="flex items-center gap-8 semibold tiny" style={{ color: 'var(--primary-hover)' }}>
                      <BookmarkPlus size={13} /> Explanation
                    </div>
                    <p className="small mt-8">{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="muted">No question detail was saved for this session.</p>
        )}
      </Modal>
    </div>
  );
}

function MiniStat({ icon: Icon, tone, value, label }) {
  return (
    <div className="card card-pad" style={{ padding: 14, borderRadius: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
      <Icon size={20} color={tone === 'green' ? 'var(--success)' : tone === 'red' ? 'var(--danger)' : tone === 'blue' ? 'var(--primary)' : 'var(--text-faint)'} />
      <div style={{ textAlign: 'left' }}>
        <div className="semibold" style={{ fontSize: 16 }}>{value}</div>
        <div className="tiny muted">{label}</div>
      </div>
    </div>
  );
}
