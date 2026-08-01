import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

export default function GraphFeedback({ state = 'idle', message }) {
  if (state === 'idle' || !message) return null;
  const cls = state === 'correct' ? 'feedback-ok' : state === 'incorrect' ? 'feedback-err' : 'feedback-warn';
  const Icon = state === 'correct' ? CheckCircle2 : state === 'incorrect' ? XCircle : AlertTriangle;
  return (
    <div className={cls}>
      <Icon size={15} /> {message}
    </div>
  );
}
