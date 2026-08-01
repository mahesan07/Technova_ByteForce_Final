import { Sparkles } from 'lucide-react';
import { STARTER_PROMPTS } from '../../../services/mathaiService';

export default function StarterPrompts({ onPick }) {
  return (
    <div className="starter-prompts">
      <div className="tiny muted mb-8">Try asking</div>
      <div className="flex wrap gap-8">
        {STARTER_PROMPTS.map((prompt) => (
          <button key={prompt} className="chip starter-chip" onClick={() => onPick(prompt)}>
            <Sparkles size={13} /> {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
