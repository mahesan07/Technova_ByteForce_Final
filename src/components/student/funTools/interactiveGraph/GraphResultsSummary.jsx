import { Trophy, RotateCcw, ArrowLeft, CheckCircle2, XCircle, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../../Button';
import { pctOf } from '../../../../services/funToolsService';

export default function GraphResultsSummary({ score, maxScore, correct, incorrect, attempted, best, onRetry }) {
  const pct = pctOf(score, maxScore);
  return (
    <div className="card card-pad">
      <div className="empty">
        <div className="empty-icon"><Trophy size={30} /></div>
        <h3 className="empty-title">Game complete!</h3>
        <p className="empty-msg">You scored {score} out of {maxScore} points ({pct}%).</p>
        <div className="ig-summary-row">
          <div className="ig-summary-stat"><CheckCircle2 size={15} color="var(--success)" /> {correct} correct</div>
          <div className="ig-summary-stat"><XCircle size={15} color="var(--danger)" /> {incorrect} incorrect</div>
          <div className="ig-summary-stat"><Target size={15} color="var(--primary)" /> {attempted} attempted</div>
          <div className="ig-summary-stat"><Trophy size={15} color="var(--warning)" /> Best: {best ?? '—'}</div>
        </div>
        <div className="ig-actions justify-center mt-16">
          <Button onClick={onRetry}>
            <RotateCcw size={15} /> Retry game
          </Button>
          <Link to="/student/practice" className="btn btn-secondary">
            <ArrowLeft size={15} /> Return to Fun Tools
          </Link>
        </div>
      </div>
    </div>
  );
}
