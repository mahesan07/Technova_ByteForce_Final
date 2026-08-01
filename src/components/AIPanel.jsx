import { useState, useEffect } from 'react';
import { Lightbulb, BookOpen, Sparkles, BookmarkPlus, Brain, Check, HelpCircle } from 'lucide-react';
import Button from './Button';

const faceByStatus = {
  idle: { face: '🤖', msg: 'I am here to help. Take your time and give it a try!' },
  correct: { face: '😊', msg: 'Excellent! You understood the concept.' },
  wrong: { face: '😟', msg: 'Almost there. Check the sign and try again.' },
  repeatedWrong: { face: '🤔', msg: "Let's break this into smaller steps." },
  skipped: { face: '😐', msg: 'You can review this question later.' },
};

export default function AIPanel({ status = 'idle', question, onAddMistake }) {
  const [hintLevel, setHintLevel] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    setHintLevel(0);
    setShowExplanation(false);
  }, [question?.key]);

  const face = faceByStatus[status] || faceByStatus.idle;

  return (
    <aside className="card ai-panel card-pad">
      <div className="flex items-center gap-16">
        <div className={`ai-orb ${status !== 'idle' ? 'react' : ''}`}>
          <span style={{ fontSize: 30, lineHeight: 1 }}>{face.face}</span>
        </div>
        <div className="grow">
          <div className="flex items-center gap-8">
            <Brain size={16} color="#2563eb" />
            <span className="semibold small">Learning Assistant</span>
          </div>
          <p className="muted small mt-8">{face.msg}</p>
        </div>
      </div>

      <div className="divider" />

      <div className="flex items-center gap-8 mb-16">
        <Sparkles size={16} color="#2563eb" />
        <span className="semibold small">Practice support</span>
      </div>

      <div className="flex-col gap-8">
        {hintLevel === 0 && (
          <Button variant="secondary" size="sm" onClick={() => setHintLevel(1)}>
            <Lightbulb size={15} /> Hint 1
          </Button>
        )}
        {hintLevel >= 1 && question?.hint1 && (
          <div className="hint-box">
            <div className="flex items-center gap-8 semibold tiny" style={{ color: 'var(--primary-hover)' }}>
              <Lightbulb size={13} /> Hint 1
            </div>
            <p className="mt-8">{question.hint1}</p>
          </div>
        )}
        {hintLevel === 1 && (
          <Button variant="secondary" size="sm" onClick={() => setHintLevel(2)}>
            <Lightbulb size={15} /> Hint 2
          </Button>
        )}
        {hintLevel >= 2 && question?.hint2 && (
          <div className="hint-box">
            <div className="flex items-center gap-8 semibold tiny" style={{ color: 'var(--primary-hover)' }}>
              <Lightbulb size={13} /> Hint 2
            </div>
            <p className="mt-8">{question.hint2}</p>
          </div>
        )}

        {question?.formula && (
          <div className="hint-box" style={{ background: '#fffbe6', borderColor: '#fde68a' }}>
            <div className="flex items-center gap-8 semibold tiny" style={{ color: 'var(--warning-hover)' }}>
              <BookOpen size={13} /> Formula reference
            </div>
            <p className="mt-8">{question.formula}</p>
          </div>
        )}

        {!showExplanation ? (
          <Button variant="ghost" size="sm" onClick={() => setShowExplanation(true)}>
            <HelpCircle size={15} /> Step-by-step explanation
          </Button>
        ) : (
          <div className="hint-box">
            <div className="flex items-center gap-8 semibold tiny" style={{ color: 'var(--primary-hover)' }}>
              <Check size={13} /> Explanation
            </div>
            <p className="mt-8">{question?.explanation}</p>
          </div>
        )}

        <Button variant="ghost" size="sm" onClick={onAddMistake}>
          <BookmarkPlus size={15} /> Add to Mistake Notebook
        </Button>
      </div>
    </aside>
  );
}
