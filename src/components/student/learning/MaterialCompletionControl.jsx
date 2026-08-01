import { CheckCircle2, Circle } from 'lucide-react';

export default function MaterialCompletionControl({ completed, onToggle }) {
  return (
    <button
      className={`completion-toggle ${completed ? 'completed' : ''}`}
      onClick={() => onToggle(!completed)}
    >
      {completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
      <span>{completed ? 'Mark as incomplete' : 'Mark as completed'}</span>
    </button>
  );
}
