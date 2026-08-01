import { Plus, Trash2 } from 'lucide-react';

export default function TheoryAnswerEditor({ question, onChange, showErrors }) {
  const markingPoints = question.markingPoints || [];

  const setMarking = (list) => onChange({ ...question, markingPoints: list });

  return (
    <div className="aq-theory">
      <div className="form-field">
        <label className="form-label">
          Model answer <span className="req">*</span>
        </label>
        <textarea
          className={`input ${showErrors && !(question.modelAnswer || '').trim() ? 'input-error' : ''}`}
          rows={4}
          placeholder="Write the full model answer a student should give…"
          value={question.modelAnswer || ''}
          onChange={(e) => onChange({ ...question, modelAnswer: e.target.value })}
        />
        {showErrors && !(question.modelAnswer || '').trim() && (
          <div className="field-error mt-8">A model answer is required for theory questions.</div>
        )}
      </div>

      <div className="form-field mt-16">
        <label className="form-label">
          Marking points <span className="req">*</span>
        </label>
        {markingPoints.map((point, i) => (
          <div className="aq-choice-row" key={i}>
            <input
              className={`input input-sm grow ${showErrors && !(point || '').trim() ? 'input-error' : ''}`}
              placeholder={`Marking point ${i + 1}`}
              value={point}
              onChange={(e) =>
                setMarking(markingPoints.map((p, idx) => (idx === i ? e.target.value : p)))
              }
            />
            <button type="button" className="icon-btn danger" disabled={markingPoints.length <= 1} onClick={() => setMarking(markingPoints.filter((_, idx) => idx !== i))} title="Remove marking point">
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        {showErrors && markingPoints.filter((m) => (m || '').trim()).length === 0 && (
          <div className="field-error mt-8">Add at least one marking point.</div>
        )}
        <button type="button" className="btn btn-secondary btn-sm mt-8" onClick={() => setMarking([...markingPoints, ''])}>
          <Plus size={14} /> Add Marking Point
        </button>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="form-field mt-16">
          <label className="form-label">Minimum words</label>
          <input
            className="input"
            type="number"
            min={0}
            placeholder="e.g. 50"
            value={question.minWords || ''}
            onChange={(e) => onChange({ ...question, minWords: e.target.value })}
          />
        </div>
        <div className="form-field mt-16">
          <label className="form-label">Explanation / feedback</label>
          <input
            className="input"
            placeholder="Explain what makes a good answer"
            value={question.explanation || ''}
            onChange={(e) => onChange({ ...question, explanation: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}
