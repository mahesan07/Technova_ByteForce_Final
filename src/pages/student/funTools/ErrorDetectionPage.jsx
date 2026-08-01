import { useState } from 'react';
import { ArrowLeft, CheckCircle2, RefreshCw, Trophy, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { errorDetectionQuestions } from '../../../data/funTools/errorDetectionQuestions';
import { recordToolScore, getToolScore, pctOf } from '../../../services/funToolsService';

const TOOL_ID = 'error-detection';

export default function ErrorDetectionPage() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState(() => getToolScore(TOOL_ID).best);

  const question = errorDetectionQuestions[index];
  const total = errorDetectionQuestions.length;

  const reset = () => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  const pick = (stepIndex) => {
    if (picked !== null) return;
    setPicked(stepIndex);
    const ok = stepIndex === question.errorIndex;
    const points = ok ? 10 : 0;
    const nextScore = score + points;
    setScore(nextScore);
    if (ok && nextScore >= total * 10) {
      const rec = recordToolScore(TOOL_ID, nextScore);
      setBest(rec.best);
      setFinished(true);
    }
  };

  const next = () => {
    const nextIndex = index + 1;
    if (nextIndex < total) {
      setIndex(nextIndex);
      setPicked(null);
    } else {
      const rec = recordToolScore(TOOL_ID, score);
      setBest(rec.best);
      setFinished(true);
    }
  };

  return (
    <div className="page-shell">
      <Link to="/student/practice" className="back-link"><ArrowLeft size={15} /> Back to Practice</Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">Error Detection Challenge</h1>
          <p className="page-subtitle">
            Spot the incorrect step in each solution — or prove the solution is correct.
          </p>
        </div>
        <div className="flex gap-10">
          <div className="stat-chip"><Trophy size={15} /> Best: {best ?? '—'}</div>
          <button className="btn btn-secondary" onClick={reset}><RefreshCw size={15} /> Restart</button>
        </div>
      </div>

      {finished ? (
        <div className="card card-pad">
          <div className="empty">
            <div className="empty-icon"><Trophy size={30} /></div>
            <h3 className="empty-title">Challenge complete!</h3>
            <p className="empty-msg">You scored {score} out of {total * 10} ({pctOf(score, total * 10)}%).</p>
            <button className="btn btn-primary" onClick={reset}><RefreshCw size={15} /> Play again</button>
          </div>
        </div>
      ) : (
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start' }}>
          <div className="card card-pad">
            <div className="flex justify-between tiny muted mb-8">
              <span>Question {index + 1} of {total}</span>
              <span>Score: {score}</span>
            </div>
            <h3 className="section-title">{question.title}</h3>
            <div className="tiny muted mb-12">{question.statement}</div>
            <div className="flex col gap-8">
              {question.steps.map((step, i) => (
                <button
                  key={i}
                  className={`step-chip ${picked === i ? (i === question.errorIndex ? 'wrong-step' : 'right-step') : ''}`}
                  onClick={() => pick(i)}
                >
                  <span className="step-index">{i + 1}</span> <span>{step}</span>
                  {picked === i && (i === question.errorIndex ? <X size={14} /> : <CheckCircle2 size={14} />)}
                </button>
              ))}
            </div>
          </div>

          <div className="card card-pad">
            {picked === null ? (
              <div className="tiny muted">Select the step that contains the error. If every step is correct, the error is the final step — check carefully.</div>
            ) : picked === question.errorIndex ? (
              <>
                <div className="feedback-ok"><CheckCircle2 size={15} /> Correct! +10</div>
                <div className="tiny muted mt-12">{question.explanation}</div>
                <div className="info-row mt-12">
                  <span className="k">Correct answer</span>
                  <span className="v ok-text">{question.correctAnswer}</span>
                </div>
              </>
            ) : (
              <>
                <div className="feedback-err"><X size={15} /> That step is fine.</div>
                <div className="tiny muted mt-12">{question.explanation}</div>
                <div className="info-row mt-12">
                  <span className="k">Correct answer</span>
                  <span className="v ok-text">{question.correctAnswer}</span>
                </div>
              </>
            )}
            {picked !== null && (
              <button className="btn btn-primary btn-block mt-16" onClick={next}>
                {index + 1 < total ? 'Next question' : 'Finish'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
