import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2, XCircle, SkipForward, Timer, FileText, BookOpen, ArrowLeft,
  LayoutDashboard, Clock, Users, AlertCircle, MessageSquare, Inbox,
} from 'lucide-react';
import { assessments } from '../data/assessments';
import { assessmentResults } from '../data/results';
import { getSavedAssessmentResult } from '../services/assessmentResultsService';
import StatusBadge from '../components/StatusBadge';
import ProgressBar from '../components/ProgressBar';
import Button from '../components/Button';
import Modal from '../components/Modal';
import QuestionCard from '../components/QuestionCard';
import AskAIButton from '../components/student/mathai/AskAIButton';

export default function AssessmentResultPage() {
  const { assessmentId: id } = useParams();
  const location = useLocation();
  const submitted = location.state;
  const persisted = getSavedAssessmentResult(id);
  const live = submitted || persisted;
  const assessment = assessments.find((a) => a.id === id) || assessments[0];
  const mock = assessmentResults[assessment.resultId];

  const [detailOpen, setDetailOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  if (!live && mock && mock.status === 'pending') {
    return (
      <div className="page-shell" style={{ maxWidth: 760 }}>
        <div className="card card-pad" style={{ textAlign: 'center', padding: '48px 32px' }}>
          <div className="stat-icon orange" style={{ width: 72, height: 72, borderRadius: 22, margin: '0 auto 16px' }}>
            <Clock size={32} />
          </div>
          <h1 className="page-title" style={{ fontSize: 24 }}>Result awaiting teacher publication</h1>
          <p className="muted mt-8" style={{ maxWidth: 460, margin: '12px auto 0' }}>
            Your {assessment.name} attempt has been submitted. Your teacher will publish the result
            and personal feedback shortly.
          </p>
          <div className="card card-pad mt-24" style={{ background: 'var(--surface-2)', textAlign: 'left' }}>
            <div className="info-row"><span className="k">Assessment</span><span className="v">{assessment.name}</span></div>
            <div className="info-row"><span className="k">Course</span><span className="v">{assessment.course}</span></div>
            <div className="info-row"><span className="k">Submitted on</span><span className="v">{mock?.submittedOn || '—'}</span></div>
            <div className="info-row"><span className="k">Status</span><span className="v">Awaiting publication</span></div>
          </div>
          <div className="btn-group mt-24" style={{ justifyContent: 'center' }}>
            <Link to="/student/assessments" className="btn btn-secondary"><ArrowLeft size={16} /> Return to Assessments</Link>
            <Link to="/student/dashboard" className="btn btn-ghost"><LayoutDashboard size={16} /> Return to Dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  const result = buildResult(live, mock, assessment);

  if (!result) {
    return (
      <div className="page-shell" style={{ maxWidth: 760 }}>
        <div className="card card-pad" style={{ textAlign: 'center', padding: '48px 32px' }}>
          <div className="stat-icon grey" style={{ width: 72, height: 72, borderRadius: 22, margin: '0 auto 16px' }}>
            <Inbox size={32} />
          </div>
          <h1 className="page-title" style={{ fontSize: 24 }}>Assessment result unavailable</h1>
          <p className="muted mt-8" style={{ maxWidth: 460, margin: '12px auto 0' }}>
            {assessment.name} has not been attempted yet, or its result has not been published.
            Once you submit an attempt the result will appear here.
          </p>
          <div className="card card-pad mt-24" style={{ background: 'var(--surface-2)', textAlign: 'left' }}>
            <div className="info-row"><span className="k">Assessment</span><span className="v">{assessment.name}</span></div>
            <div className="info-row"><span className="k">Course</span><span className="v">{assessment.course}</span></div>
            <div className="info-row"><span className="k">Status</span><span className="v">Not attempted / not published</span></div>
          </div>
          <div className="btn-group mt-24" style={{ justifyContent: 'center' }}>
            <Link to="/student/assessments" className="btn btn-secondary"><ArrowLeft size={16} /> Return to Assessments</Link>
            <Link to="/student/dashboard" className="btn btn-ghost"><LayoutDashboard size={16} /> Return to Dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  const reviewEntries = result.reviewEntries || [];
  const hasReview = reviewEntries.length > 0;
  const safePercentage = Math.max(0, Math.min(100, result.percentage || 0));

  return (
    <div className="page-shell" style={{ maxWidth: 1240 }}>
      <div className="page-head">
        <div>
          <h1 className="page-title">{result.name} — Result</h1>
          <p className="page-subtitle">{result.course} · {result.topic} · Published {submitted || persisted ? 'just now' : mock?.publishedOn}</p>
        </div>
        <StatusBadge tone="green">Published</StatusBadge>
      </div>

      <div className="card card-pad result-banner mb-24">
        <div className="flex wrap gap-24 items-center" style={{ justifyContent: 'space-between' }}>
          <div style={{ textAlign: 'center' }}>
            <div className="tiny muted semibold mb-8">Score</div>
            <div className="score-ring" style={{ width: 112, height: 112, background: `conic-gradient(var(--primary) ${safePercentage * 3.6}deg, var(--surface-3) 0deg)` }}>
              <div className="score-ring-inner" style={{ width: 82, height: 82 }}>
                <span className="val" style={{ fontSize: 26 }}>{result.score}</span>
                <span className="cap">/ {result.total}</span>
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="tiny muted semibold mb-8">Percentage</div>
            <div className="stat-value" style={{ fontSize: 34 }}>{safePercentage}%</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="tiny muted semibold mb-8">Grade</div>
            <div className="badge" style={{ background: 'var(--primary)', color: '#fff', fontSize: 26, padding: '8px 22px', borderRadius: 14 }}>
              {result.grade || '—'}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div className="tiny muted semibold mb-8">Class average</div>
            <div className="stat-value" style={{ fontSize: 30 }}>{mock?.classAverage ?? '—'}<span className="faint" style={{ fontSize: 16 }}>%</span></div>
            <div className="tiny muted">Topper: {mock?.topper ?? '—'}%</div>
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start' }}>
        <div>
          <div className="grid grid-2" style={{ gap: 14, marginBottom: 24 }}>
            <ResultStat icon={CheckCircle2} tone="green" value={result.correct} label="Correct answers" />
            <ResultStat icon={XCircle} tone="red" value={result.incorrect} label="Incorrect answers" />
            <ResultStat icon={SkipForward} tone="grey" value={result.unanswered} label="Unanswered" />
            <ResultStat icon={Timer} tone="blue" value={result.timeTaken || '—'} label="Time taken" />
          </div>

          <h2 className="section-title">Topic-wise performance</h2>
          <div className="card card-pad">
            {(mock?.topicWise || [{ topic: result.topic, score: safePercentage }]).map((t, i) => (
              <div key={i} className="mb-16" style={{ marginBottom: 18 }}>
                <div className="flex justify-between small mb-8">
                  <span className="semibold">{t.topic}</span>
                  <span className="muted">{t.score}%</span>
                </div>
                <ProgressBar value={t.score} tone={t.score >= 80 ? 'green' : t.score >= 60 ? 'blue' : 'orange'} />
              </div>
            ))}
          </div>
        </div>

        <div className="flex-col gap-24">
          <div className="card card-pad">
            <h2 className="section-title">Feedback</h2>
            <div className="card card-pad mb-16" style={{ background: 'var(--success-soft)', borderColor: 'var(--success-border)' }}>
              <span className="semibold small">Strong topics</span>
              <ul className="small mt-8" style={{ margin: 0, paddingLeft: 18 }}>
                {(mock?.strongTopics || []).length
                  ? mock.strongTopics.map((t, i) => <li key={i} style={{ marginBottom: 5 }}>{t}</li>)
                  : <li>Overall performance in this assessment</li>}
              </ul>
            </div>
            <div className="card card-pad mb-16" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger-border)' }}>
              <span className="semibold small">Topics needing improvement</span>
              <ul className="small mt-8" style={{ margin: 0, paddingLeft: 18 }}>
                {(mock?.weakTopics || []).length
                  ? mock.weakTopics.map((t, i) => <li key={i} style={{ marginBottom: 5 }}>{t}</li>)
                  : <li>Revise factorisation before the next set.</li>}
              </ul>
            </div>
            <div className="card card-pad" style={{ background: 'var(--primary-soft)', borderColor: 'var(--primary-border)' }}>
              <div className="flex items-center gap-8 mb-8">
                <MessageSquare size={16} color="var(--primary)" />
                <span className="semibold small">Teacher remarks</span>
              </div>
              <p className="small" style={{ color: 'var(--text)' }}>
                {mock?.teacherRemarks || (safePercentage >= 80 ? 'Excellent work! Keep up the consistency.' : 'Good attempt — focus on the revision list before the next assessment.')}
              </p>
              {(mock?.suggestedRevision || []).length > 0 && (
                <div className="mt-12">
                  <span className="tiny semibold muted">Suggested revision</span>
                  <div className="chips mt-8">
                    {mock.suggestedRevision.map((s, i) => (
                      <span key={i} className="chip">{s}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card card-pad">
            <h2 className="section-title">Actions</h2>
            <div className="btn-group">
              <Button onClick={() => setDetailOpen(true)}>
                <FileText size={16} /> View Detailed Feedback
              </Button>
              {hasReview && (
                <Button variant="secondary" onClick={() => setReviewOpen(true)}>
                  <BookOpen size={16} /> Review Allowed Questions
                </Button>
              )}
              <AskAIButton
                payload={{
                  course: result.course,
                  topic: result.topic,
                  prompt: `Help me understand where I went wrong in "${result.name}". My score was ${safePercentage}% (${result.correct} correct, ${result.incorrect} incorrect). Explain the weak topics and how to improve.`,
                }}
              >
                Ask AI to explain
              </AskAIButton>
              <Link to="/student/assessments" className="btn btn-secondary"><ArrowLeft size={16} /> Return to Assessments</Link>
              <Link to="/student/dashboard" className="btn btn-ghost"><LayoutDashboard size={16} /> Return to Dashboard</Link>
            </div>
          </div>
        </div>
      </div>

      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title="Detailed feedback" size="md">
        <div className="flex-col gap-12">
          <p className="muted small">
            This is a mock detailed report. In the final integration this panel will show
            question-by-question analysis, concept maps and next steps generated by the AI engine.
          </p>
          <div className="info-row"><span className="k">Class average</span><span className="v">{mock?.classAverage ?? '—'}%</span></div>
          <div className="info-row"><span className="k">Highest score</span><span className="v">{mock?.topper ?? '—'}%</span></div>
          <div className="info-row"><span className="k">Published</span><span className="v">{mock?.publishedOn ?? 'Just now'}</span></div>
          <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
            <div className="flex items-center gap-8 mb-8">
              <Users size={16} color="var(--primary)" />
              <span className="semibold small">Next steps recommended</span>
            </div>
            <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
              <li style={{ marginBottom: 5 }}>Practise 2 focused sets on your weak topics.</li>
              <li style={{ marginBottom: 5 }}>Review the Mistake Notebook before the next assessment.</li>
              <li>Ask your teacher for extra worksheets via Teacher Help.</li>
            </ul>
          </div>
        </div>
      </Modal>

      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title="Review allowed questions" size="lg">
        <div className="flex items-center gap-8 mb-16">
          <AlertCircle size={15} color="var(--warning)" />
          <p className="tiny muted">
            Post-assessment review for learning. Use MathAI to get step-by-step help on any question
            you got wrong.
          </p>
        </div>
        <div className="flex-col gap-16">
          {reviewEntries.map((entry, i) => (
            <ReviewEntry key={entry.questionId || `q-${i}`} entry={entry} index={i} result={result} />
          ))}
        </div>
      </Modal>
    </div>
  );
}

function ReviewEntry({ entry, index, result }) {
  const answered = isAnswered(entry.studentAnswer);
  const status = !answered ? 'notanswered' : entry.isCorrect ? 'correct' : 'incorrect';
  const statusLabel = !answered ? 'Not answered' : entry.isCorrect ? 'Correct' : 'Incorrect';
  const statusTone = !answered ? 'grey' : entry.isCorrect ? 'green' : 'red';
  const myAnswerText = answered ? formatStudentAnswer(entry.question, entry.studentAnswer) : 'Not answered';

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <span className="badge badge-grey">Question {index + 1}</span>
        <div className="flex gap-8 items-center">
          {status === 'incorrect' && (
            <AskAIButton
              variant="ghost"
              className="btn-sm"
              payload={{
                course: result.course,
                topic: result.topic,
                question: entry.questionText,
                myAnswer: myAnswerText,
                correctAnswer: entry.correctAnswer,
              }}
            >
              Ask AI
            </AskAIButton>
          )}
          <StatusBadge tone={statusTone}>{statusLabel}</StatusBadge>
        </div>
      </div>
      <QuestionCard question={entry.question} value={entry.studentAnswer} readOnly showCorrect />
      <div className="tiny muted mt-8" style={{ lineHeight: 1.6 }}>
        <span>Your answer: <strong>{myAnswerText}</strong></span>
        <span> · Correct answer: <strong>{entry.correctAnswer}</strong></span>
        <span> · Marks: <strong>{entry.marksAwarded}/{entry.totalMarks}</strong></span>
      </div>
    </div>
  );
}

function ResultStat({ icon: Icon, tone, value, label }) {
  return (
    <div className="card card-pad" style={{ padding: 18, borderRadius: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
      <Icon size={22} color={tone === 'green' ? 'var(--success)' : tone === 'red' ? 'var(--danger)' : tone === 'blue' ? 'var(--primary)' : 'var(--text-faint)'} />
      <div>
        <div className="semibold" style={{ fontSize: 18 }}>{value}</div>
        <div className="tiny muted">{label}</div>
      </div>
    </div>
  );
}

function buildResult(live, mock, assessment) {
  if (live) {
    const questions = Array.isArray(live.questions) ? live.questions : [];
    const answers = live.answers && typeof live.answers === 'object' ? live.answers : {};
    const entries = buildReviewEntries(questions, answers);
    const percentage = typeof live.percentage === 'number' ? live.percentage : 0;
    return {
      name: live.name || mock?.name || assessment.name,
      course: live.course || mock?.course || assessment.course,
      topic: live.topic || mock?.topic || assessment.topic,
      score: typeof live.score === 'number' ? live.score : 0,
      total: typeof live.total === 'number' ? live.total : 0,
      percentage,
      grade: live.grade || gradeFor(percentage),
      correct: typeof live.correct === 'number' ? live.correct : entries.filter((e) => e.isCorrect).length,
      incorrect: typeof live.incorrect === 'number' ? live.incorrect : entries.filter((e) => !e.isCorrect && isAnswered(e.studentAnswer)).length,
      unanswered: typeof live.unanswered === 'number' ? live.unanswered : entries.filter((e) => !isAnswered(e.studentAnswer)).length,
      timeTaken: live.timeTaken || '—',
      reviewEntries: entries,
    };
  }
  if (mock && typeof mock.percentage === 'number') {
    return {
      name: mock.name || assessment.name,
      course: mock.course || assessment.course,
      topic: mock.topic || assessment.topic,
      score: mock.score ?? 0,
      total: mock.total ?? 0,
      percentage: mock.percentage ?? 0,
      grade: mock.grade || '—',
      correct: mock.correct ?? 0,
      incorrect: mock.incorrect ?? 0,
      unanswered: mock.unanswered ?? 0,
      timeTaken: mock.timeTaken || '—',
      reviewEntries: [],
    };
  }
  return null;
}

function buildReviewEntries(questions, answers) {
  return questions
    .map((q, i) => {
      if (!q || typeof q !== 'object') return null;
      const rawAnswer = answers[q.key];
      const answered = isAnswered(rawAnswer);
      const isCorrect = answered && checkAnswer(q, rawAnswer);
      return {
        questionId: q.key || q.id || `q-${i}`,
        question: q,
        questionText: q.text || 'Untitled question',
        questionType: q.type || 'mcq',
        options: Array.isArray(q.options) ? q.options : [],
        studentAnswer: answered ? rawAnswer : null,
        correctAnswer: formatCorrectAnswer(q),
        isCorrect,
        marksAwarded: isCorrect ? q.marks || 0 : 0,
        totalMarks: q.marks || 0,
        explanation: null,
      };
    })
    .filter(Boolean);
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
      if (!Array.isArray(v) || !Array.isArray(q.answers) || v.length !== q.answers.length) return false;
      return q.answers.every((a, i) => normalize(v[i]) === normalize(a));
    }
    default:
      return false;
  }
}

function formatStudentAnswer(q, v) {
  if (!isAnswered(v)) return 'Not answered';
  switch (q.type) {
    case 'mcq':
      if (typeof v === 'number' && Array.isArray(q.options) && q.options[v]) return String(q.options[v]);
      return 'Invalid answer data';
    case 'fill':
      return Array.isArray(v) ? v.join(', ') : String(v);
    case 'matching':
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const pairs = Object.entries(v).map(([k, val]) => `${k} → ${val}`);
        return pairs.length ? pairs.join('; ') : String(v);
      }
      return Array.isArray(v) ? v.join(', ') : String(v ?? '');
    default:
      return String(v ?? '');
  }
}

function formatCorrectAnswer(q) {
  switch (q.type) {
    case 'mcq':
      if (typeof q.correctIndex === 'number' && Array.isArray(q.options) && q.options[q.correctIndex]) {
        return String(q.options[q.correctIndex]);
      }
      return 'See feedback';
    case 'numerical':
      return q.answer !== undefined && q.answer !== null && q.answer !== '' ? String(q.answer) : 'See feedback';
    case 'fill':
      return Array.isArray(q.answers) && q.answers.length ? q.answers.join('; ') : 'See feedback';
    default:
      return 'See feedback';
  }
}

function gradeFor(percentage) {
  return percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : percentage >= 50 ? 'D' : 'F';
}
