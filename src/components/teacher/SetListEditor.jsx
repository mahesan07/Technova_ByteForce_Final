import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import { makeSet } from '../../data/teacher/courseStore';

export default function SetListEditor({ sets, onChange, showErrors }) {
  const addSet = () => {
    const name = `Set ${sets.length + 1}`;
    onChange([...sets, makeSet(sets.length + 1, name)]);
  };

  const updateName = (id, value) => {
    const trimmed = value.trim().toLowerCase();
    const dup = sets.some(
      (s) => s.id !== id && (s.name || '').trim().toLowerCase() === trimmed,
    );
    onChange(
      sets.map((s) => (s.id === id ? { ...s, name: value, dup } : s)),
    );
  };

  const removeSet = (id) =>
    onChange(
      sets
        .filter((s) => s.id !== id)
        .map((s, i) => ({ ...s, number: i + 1 })),
    );

  const dupNames = sets.filter((s) => s.dup).map((s) => s.name);

  return (
    <div>
      {sets.map((set) => (
        <div className="list-row" key={set.id}>
          <div className="stat-icon blue" style={{ width: 40, height: 40, borderRadius: 12 }}>
            <span className="set-number-sm">{set.number}</span>
          </div>
          <div className="grow">
            <input
              className={`input input-sm ${showErrors && !(set.name || '').trim() ? 'input-error' : ''} ${set.dup ? 'input-error' : ''}`}
              placeholder={`Name for set ${set.number} (required)`}
              value={set.name || ''}
              onChange={(e) => updateName(set.id, e.target.value)}
            />
            {set.dup && <div className="field-error mt-8">Duplicate set name — names must be unique.</div>}
          </div>
          <button className="icon-btn danger" onClick={() => removeSet(set.id)} title="Remove set">
            <Trash2 size={14} />
          </button>
        </div>
      ))}

      {sets.length === 0 && (
        <div className="card empty">
          <div className="empty-icon"><AlertTriangle size={30} /></div>
          <div className="empty-title">No sets yet</div>
          <div className="empty-msg">Sets are required for every course. Add your first set to begin.</div>
        </div>
      )}

      {showErrors && sets.length === 0 && (
        <div className="field-error mt-8">Add at least one set before continuing.</div>
      )}
      {showErrors && dupNames.length > 0 && (
        <div className="field-error mt-8">Duplicate set names found — remove or rename them.</div>
      )}

      <button className="btn btn-secondary mt-16" onClick={addSet}>
        <Plus size={16} /> Add Set
      </button>
    </div>
  );
}
