import { ArrowDown, ArrowUp, Check, X } from 'lucide-react';
import GraphQuestion from './GraphQuestion';

const TYPE_LABELS = {
  mcq: 'Multiple choice',
  numerical: 'Numerical input',
  fill: 'Fill in the blanks',
  equation: 'Equation solving',
  matching: 'Matching',
  steps: 'Step arrangement',
  error: 'Error detection',
  graph: 'Graph-based',
  geometry: 'Geometry-based',
};

export default function QuestionCard({ question, value, onChange, readOnly = false, showCorrect = false }) {
  if (!question) return null;

  const set = (v) => onChange(question.key, v);

  return (
    <div className="card card-pad">
      <div className="flex items-center justify-between wrap gap-8 mb-16">
        <span className="badge badge-blue">{TYPE_LABELS[question.type] || question.type}</span>
        <span className="badge badge-grey">{question.topic}</span>
      </div>

      <h3 className="card-title" style={{ fontSize: 17, lineHeight: 1.5 }}>
        {question.text}
      </h3>

      {(question.type === 'graph' || question.type === 'geometry') && (
        <div className="mt-16 mb-16">
          <GraphQuestion type={question.type} graph={question.graph} geometry={question.geometry} />
        </div>
      )}

      <div className="mt-24">
        <QuestionInput
          type={question.type}
          question={question}
          value={value}
          onChange={set}
          readOnly={readOnly}
          showCorrect={showCorrect}
        />
      </div>
    </div>
  );
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function QuestionInput({ type, question, value, onChange, readOnly, showCorrect }) {
  switch (type) {
    case 'mcq':
      return (
        <div className="flex-col gap-10">
          {question.options.map((opt, i) => {
            const selected = value === i;
            const isCorrect = showCorrect && i === question.correctIndex;
            const isWrongPick = showCorrect && selected && i !== question.correctIndex;
            return (
              <button
                key={i}
                className={`option ${selected ? 'selected' : ''} ${isCorrect ? 'correct' : ''} ${isWrongPick ? 'wrong' : ''}`}
                onClick={() => !readOnly && onChange(selected ? null : i)}
                disabled={readOnly}
              >
                <span className="option-key">{LETTERS[i]}</span>
                <span className="grow">{opt}</span>
                {showCorrect && i === question.correctIndex && <Check size={18} color="#10b981" />}
                {isWrongPick && <X size={18} color="#ef4444" />}
              </button>
            );
          })}
        </div>
      );

    case 'numerical':
    case 'equation':
      return (
        <input
          className="input"
          placeholder={type === 'numerical' ? 'Type your numerical answer…' : 'Type the equation, e.g. x = 3'}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
          readOnly={readOnly}
        />
      );

    case 'fill': {
      const answers = Array.isArray(value) ? value : [];
      return (
        <div>
          <p className="muted mb-16">Complete each blank:</p>
          <div className="flex-col gap-12">
            {question.blanks.map((label, i) => (
              <div key={i}>
                <label className="tiny semibold muted" htmlFor={`fill-${i}`}>
                  {label}
                </label>
                <input
                  id={`fill-${i}`}
                  className="input mt-8"
                  placeholder={`Answer ${i + 1}`}
                  value={answers[i] ?? ''}
                  onChange={(e) => {
                    const next = [...answers];
                    next[i] = e.target.value;
                    onChange(next);
                  }}
                  readOnly={readOnly}
                />
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'matching': {
      const values = Array.isArray(value) ? value : [];
      return (
        <div>
          <p className="muted mb-16">Select the correct match for each item:</p>
          <div className="flex-col gap-10">
            {question.pairs.map((p, i) => (
              <div className="match-row" key={i}>
                <div className="option" style={{ cursor: 'default' }}>
                  <span className="option-key">{LETTERS[i]}</span>
                  <span>{p.left}</span>
                </div>
                <select
                  className="select"
                  value={values[i] ?? ''}
                  disabled={readOnly}
                  onChange={(e) => {
                    const next = [...values];
                    next[i] = e.target.value;
                    onChange(next);
                  }}
                >
                  <option value="">Match…</option>
                  {question.pairs.map((pair, j) => (
                    <option key={j} value={pair.right}>
                      {pair.right}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'steps': {
      const order = Array.isArray(value) ? value : [];
      const ordered = question.steps.map((s, idx) => ({ ...s, idx }));
      const sorted = [...ordered].sort((a, b) => {
        const ia = order.indexOf(a.idx);
        const ib = order.indexOf(b.idx);
        if (ia === -1 && ib === -1) return a.idx - b.idx;
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      });
      return (
        <div>
          <p className="muted mb-16">Arrange the steps in the correct order:</p>
          <div className="flex-col">
            {sorted.map((s, position) => (
              <div className="step-draggable" key={s.idx}>
                <span className="grip">⠿</span>
                <span className="step-order">{position + 1}</span>
                <span className="grow">{s.text}</span>
                {!readOnly && (
                  <div className="flex gap-8">
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={position === 0}
                      onClick={() => moveInOrder(order, sorted, position, -1, onChange)}
                      aria-label="Move up"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={position === sorted.length - 1}
                      onClick={() => moveInOrder(order, sorted, position, 1, onChange)}
                      aria-label="Move down"
                    >
                      <ArrowDown size={15} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'error':
      return (
        <div className="flex-col gap-10">
          {question.errorLines.map((line, i) => {
            const selected = value === i;
            return (
              <button
                key={i}
                className={`option ${selected ? 'selected' : ''}`}
                onClick={() => !readOnly && onChange(selected ? null : i)}
                disabled={readOnly}
                style={{ fontFamily: 'ui-monospace, Consolas, monospace', fontSize: 14 }}
              >
                <span className="option-key">{i + 1}</span>
                <span className="grow">{line.line}</span>
              </button>
            );
          })}
        </div>
      );

    default:
      return <p className="muted small">Unsupported question type.</p>;
  }
}

function moveInOrder(order, sorted, position, delta, onChange) {
  const cur = sorted[position].idx;
  const swapWith = sorted[position + delta].idx;
  let next = [...order];
  if (next.includes(cur)) {
    next = next.filter((x) => x !== swapWith);
    const at = next.indexOf(cur);
    next.splice(at + delta, 0, swapWith);
  } else {
    if (next.length === 0) {
      next = [cur, swapWith];
    } else {
      const at = next.indexOf(swapWith);
      next.splice(at, 0, cur);
    }
  }
  onChange(next);
}
