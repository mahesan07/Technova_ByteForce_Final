import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';

export default function McqAnswerEditor({ question, onChange, showErrors }) {
  const choices = question.choices || [];

  const setChoices = (list) => onChange({ ...question, choices: list });

  const addChoice = () => {
    if (choices.length >= 6) return;
    setChoices([...choices, '']);
  };

  const removeChoice = (i) => {
    const next = choices.filter((_, idx) => idx !== i);
    onChange({
      ...question,
      choices: next,
      correctIndex: question.correctIndex === i ? 0 : question.correctIndex > i ? question.correctIndex - 1 : question.correctIndex,
    });
  };

  const updateChoice = (i, value) => {
    setChoices(choices.map((c, idx) => (idx === i ? value : c)));
  };

  const duplicates = new Set();
  choices.forEach((c, i) => {
    const t = (c || '').trim().toLowerCase();
    if (t && choices.findIndex((x) => (x || '').trim().toLowerCase() === t) !== i) duplicates.add(i);
  });

  const maxReached = choices.length >= 6;

  return (
    <div className="aq-choices">
      <div className="small semibold mb-8">Answer choices <span className="req">*</span></div>
      {choices.map((choice, i) => (
        <div className="aq-choice-row" key={i}>
          <button
            type="button"
            className="aq-radio"
            title="Mark as correct answer"
            onClick={() => onChange({ ...question, correctIndex: i })}
          >
            {question.correctIndex === i ? (
              <CheckCircle2 size={18} color="var(--primary)" />
            ) : (
              <Circle size={18} color="var(--text-faint)" />
            )}
          </button>
          <input
            className={`input input-sm grow ${duplicates.has(i) ? 'input-error' : ''}`}
            placeholder={`Choice ${String.fromCharCode(65 + i)}`}
            value={choice}
            onChange={(e) => updateChoice(i, e.target.value)}
          />
          {question.correctIndex === i && (
            <span className="badge badge-green">Correct</span>
          )}
          <button type="button" className="icon-btn danger" disabled={choices.length <= 2} onClick={() => removeChoice(i)} title="Remove choice">
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      {duplicates.size > 0 && (
        <div className="field-error mt-8">Choices must be unique — remove the duplicate choice.</div>
      )}
      {showErrors && choices.length < 2 && (
        <div className="field-error mt-8">Multiple choice needs at least 2 choices.</div>
      )}
      {!maxReached && (
        <button type="button" className="btn btn-secondary btn-sm mt-8" onClick={addChoice}>
          <Plus size={14} /> Add Choice
        </button>
      )}
      {maxReached && (
        <div className="tiny muted mt-8">Maximum of 6 choices reached.</div>
      )}
    </div>
  );
}
