import { Trash2, AlertTriangle, ArrowUp, ArrowDown } from 'lucide-react';
import { answerTypes, validateAssessmentQuestion } from '../../../data/teacher/courseStore';
import QuestionBlockEditor from './QuestionBlockEditor';
import McqAnswerEditor from './McqAnswerEditor';
import TheoryAnswerEditor from './TheoryAnswerEditor';

export default function QuestionBuilder({ question, index, total, onChange, onDelete, onMove, showErrors }) {
  const result = validateAssessmentQuestion(question);

  return (
    <div className="lesson-card">
      <div className="lesson-card-head">
        <span className="lesson-index">Question {index + 1}</span>
        <div className="grow" />
        {showErrors && !result.ok && <AlertTriangle size={16} color="var(--danger)" />}
        <select
          className="select"
          style={{ width: 'auto' }}
          value={question.answerType || 'mcq'}
          onChange={(e) => onChange({ ...question, answerType: e.target.value })}
        >
          {answerTypes.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
        <button type="button" className="icon-btn" disabled={index === 0} onClick={() => onMove(-1)} title="Move question up">
          <ArrowUp size={14} />
        </button>
        <button type="button" className="icon-btn" disabled={index === total - 1} onClick={() => onMove(1)} title="Move question down">
          <ArrowDown size={14} />
        </button>
        <button type="button" className="icon-btn danger" onClick={onDelete} title="Delete question">
          <Trash2 size={14} />
        </button>
      </div>

      <div className="card card-pad mt-12" style={{ background: 'var(--surface-2)' }}>
        <div className="form-field">
          <label className="form-label">Short prompt (optional)</label>
          <input
            className="input"
            placeholder="Optional one-line prompt before the content blocks"
            value={question.prompt || ''}
            onChange={(e) => onChange({ ...question, prompt: e.target.value })}
          />
        </div>
        <div className="mt-16">
          <QuestionBlockEditor
            blocks={question.contentBlocks || []}
            onChange={(contentBlocks) => onChange({ ...question, contentBlocks })}
            showErrors={showErrors}
          />
        </div>
      </div>

      <div className="mt-16">
        {question.answerType === 'mcq' ? (
          <McqAnswerEditor question={question} onChange={onChange} showErrors={showErrors} />
        ) : (
          <TheoryAnswerEditor question={question} onChange={onChange} showErrors={showErrors} />
        )}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="form-field mt-16">
          <label className="form-label">Marks</label>
          <input
            className="input"
            type="number"
            min={1}
            placeholder="e.g. 2"
            value={question.marks || ''}
            onChange={(e) => onChange({ ...question, marks: e.target.value })}
          />
        </div>
        <div className="form-field mt-16">
          <label className="form-label">Difficulty</label>
          <select
            className="select"
            value={question.difficulty || 'Easy'}
            onChange={(e) => onChange({ ...question, difficulty: e.target.value })}
          >
            {['Easy', 'Medium', 'Hard'].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {showErrors && !result.ok && (
        <div className="card card-pad mt-16 validation-panel" style={{ background: 'var(--surface-2)' }}>
          <div className="small semibold" style={{ color: 'var(--danger)' }}>Question {index + 1} issues</div>
          <ul className="validation-list mt-8">
            {result.errors.map((err) => (
              <li key={err} className="tiny muted">{err}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
