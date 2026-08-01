import { Trophy, Flame } from 'lucide-react';
import ProgressBar from '../../../ProgressBar';

export default function GraphProgressHeader({ index, total, score, best, modeLabel, onNewGame }) {
  const progress = total > 0 ? Math.round(((index + 1) / total) * 100) : 0;
  return (
    <div className="card card-pad ig-progress">
      <div className="flex wrap gap-16 items-center justify-between">
        <div>
          <div className="small semibold">Question {index + 1} of {total}</div>
          <div className="tiny muted">{modeLabel}</div>
        </div>
        <div className="flex gap-10 items-center">
          <div className="stat-chip"><Flame size={15} /> Score: {score}</div>
          <div className="stat-chip"><Trophy size={15} /> Best: {best ?? '—'}</div>
          <button className="btn btn-secondary btn-sm" onClick={onNewGame}>New game</button>
        </div>
      </div>
      <ProgressBar value={progress} tone="blue" className="mt-12" />
    </div>
  );
}
