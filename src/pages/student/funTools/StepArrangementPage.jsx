import { useState } from 'react';
import { ArrowLeft, CheckCircle2, ListOrdered, RefreshCw, Trophy, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { stepArrangementQuestions } from '../../../data/funTools/stepArrangementQuestions';
import { recordToolScore, getToolScore, pctOf } from '../../../services/funToolsService';

const TOOL_ID = 'step-arrangement';

function shuffledSteps(question) {
  return [...question.steps]
    .map((step) => ({ text: step, key: `${Date.now()}-${Math.random()}` }))
    .sort(() => Math.random() - 0.5);
}

export default function StepArrangementPage() {
  const [index, setIndex] = useState(0);
  const [pool, setPool] = useState(() => shuffledSteps(stepArrangementQuestions[0]));
  const [placed, setPlaced] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState(() => getToolScore(TOOL_ID).best);

  const question = stepArrangementQuestions[index];
  const total = stepArrangementQuestions.length;

  const reset = () => {
    setPool(shuffledSteps(stepArrangementQuestions[0]));
    setPlaced([]);
    setFeedback(null);
    setIndex(0);
    setScore(0);
    setFinished(false);
  };

  const pick = (step) => {
    if (feedback) return;
    const nextPlaced = [...placed, step];
    setPlaced(nextPlaced);
    setPool((p) => p.filter((s) => s.key !== step.key));

    if (nextPlaced.length === question.steps.length) {
      const correct = nextPlaced.map((s) => s.text).join('||') === question.steps.join('||');
      const points = correct ? 10 : 0;
      const nextScore = score + points;
      setScore(nextScore);
      setFeedback(correct ? 'correct' : 'wrong');
      if (correct && nextScore >= total * 10) {
        const rec = recordToolScore(TOOL_ID, nextScore);
        setBest(rec.best);
        setFinished(true);
      }
    }
  };

  const next = () => {
    const nextIndex = index + 1;
    if (nextIndex < total) {
      setIndex(nextIndex);
      setPool(shuffledSteps(stepArrangementQuestions[nextIndex]));
      setPlaced([]);
      setFeedback(null);
    } else {
      const rec = recordToolScore(TOOL_ID, score);
      setBest(rec.best);
      setFinished(true);
    }
  };

  const undo = () => {
    if (feedback || placed.length === 0) return;
    const last = placed[placed.length - 1];
    setPlaced((p) => p.slice(0, -1));
    setPool((p) => [...p, last]);
  };

  return (
    <div className="page-shell">
      <Link to="/student/practice" className="back-link"><ArrowLeft size={15} /> Back to Practice</Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">Step Arrangement Activity</h1>
          <p className="page-subtitle">
            Tap the solution steps in the correct order. 10 points for a fully correct arrangement.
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
            <h3 className="empty-title">Activity complete!</h3>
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
            <div className="divider" />
            <div className="tiny muted mb-8">Steps available</div>
            <div className="flex col gap-8">
              {pool.map((step) => (
                <button key={step.key} className="step-chip" onClick={() => pick(step)}>
                  <ListOrdered size={14} /> <span>{step.text}</span>
                </button>
              ))}
            </div>
            {pool.length === 0 && <div className="tiny muted mt-8">All steps placed — check your order!</div>}
          </div>

          <div className="card card-pad">
            <div className="flex justify-between items-center">
              <div className="tiny muted">Your order</div>
              {placed.length > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={undo}>Undo last</button>
              )}
            </div>
            {placed.length === 0 ? (
              <div className="tiny muted mt-12">Tap the steps on the left in the order you think is correct.</div>
            ) : (
              <div className="flex col gap-8 mt-12">
                {placed.map((step, i) => (
                  <div key={step.key} className="step-chip placed">
                    <span className="step-index">{i + 1}</span> <span>{step.text}</span>
                  </div>
                ))}
              </div>
            )}

            {feedback && (
              <div className={`mt-12 ${feedback === 'correct' ? 'feedback-ok' : 'feedback-err'}`}>
                {feedback === 'correct' ? <><CheckCircle2 size={15} /> Correct order! +10</> : <><X size={15} /> Not quite — review the arrangement.</>}
              </div>
            )}
            {feedback && (
              <button className="btn btn-primary btn-block mt-12" onClick={next}>
                {index + 1 < total ? 'Next question' : 'Finish'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
