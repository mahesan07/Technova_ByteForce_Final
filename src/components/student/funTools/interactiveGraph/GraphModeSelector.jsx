import { Grid3X3, Ruler, GitCompareArrows } from 'lucide-react';

const MODES = [
  { id: 'plot', label: 'Plot the Graph', icon: Grid3X3 },
  { id: 'build', label: 'Build the Equation', icon: Ruler },
  { id: 'compare', label: 'Compare Graphs', icon: GitCompareArrows },
];

export default function GraphModeSelector({ active, onChange }) {
  return (
    <div className="ig-mode-tabs" role="tablist" aria-label="Activity mode">
      {MODES.map((m) => {
        const Icon = m.icon;
        const isActive = active === m.id;
        return (
          <button
            key={m.id}
            role="tab"
            aria-selected={isActive}
            className={`ig-mode-tab ${isActive ? 'active' : ''}`}
            onClick={() => onChange(m.id)}
          >
            <Icon size={15} /> {m.label}
          </button>
        );
      })}
    </div>
  );
}
