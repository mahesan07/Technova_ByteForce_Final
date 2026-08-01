import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, ArrowRight, GitCompareArrows, Eraser } from 'lucide-react';
import JSXGraphBoard from './JSXGraphBoard';
import GraphFeedback from './GraphFeedback';
import EquationCoefficientInputs from './EquationCoefficientInputs';
import Button from '../../../Button';
import {
  parseCoefficient,
  coefficientsEquivalent,
  linePoints,
  formatEquation,
} from '../../../../services/interactiveGraphService';

const CORRECT_MSG = 'Correct! Your equation represents the displayed graph.';
const INCORRECT_MSG = 'The entered equation does not match the displayed graph yet.';
const EMPTY_MSG = 'Enter values for a, b and c first.';
const ZERO_MSG = 'Enter at least one non-zero coefficient.';

export default function EquationBuilderQuestion({ question, onSolve, onNext, onCompareGraphs }) {
  const boardRef = useRef(null);
  const linesRef = useRef(null);
  const solvedRef = useRef(false);
  const failedOnceRef = useRef(false);
  const [boardReady, setBoardReady] = useState(false);
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [c, setC] = useState('');
  const [state, setState] = useState('idle');
  const [message, setMessage] = useState('');

  const solved = solvedRef.current;
  const na = parseCoefficient(a);
  const nb = parseCoefficient(b);
  const nc = parseCoefficient(c);
  const complete = na !== null && nb !== null && nc !== null;

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return undefined;
    if (linesRef.current) {
      linesRef.current.forEach((line) => {
        try {
          board.removeObject(line);
        } catch {
          /* noop */
        }
      });
      linesRef.current = null;
    }
    const created = [];
    try {
      const target = linePoints(question.a, question.b, question.c, question.xMin, question.xMax, question.yMin, question.yMax);
      if (target) {
        created.push(
          board.create('line', target, {
            strokeColor: '#2563eb',
            strokeWidth: 3,
            withLabel: false,
          })
        );
      }
    } catch {
      /* noop */
    }
    if (complete && !(na === 0 && nb === 0)) {
      try {
        const mine = linePoints(na, nb, nc, question.xMin, question.xMax, question.yMin, question.yMax);
        if (mine) {
          created.push(
            board.create('line', mine, {
              strokeColor: '#f97316',
              strokeWidth: 2.5,
              dash: 2,
              withLabel: false,
            })
          );
        }
      } catch {
        /* noop */
      }
    }
    linesRef.current = created;
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardReady, a, b, c, complete]);

  const check = () => {
    if (!complete) {
      setState('warn');
      setMessage(EMPTY_MSG);
      return;
    }
    if (na === 0 && nb === 0) {
      setState('warn');
      setMessage(ZERO_MSG);
      return;
    }
    const ok = coefficientsEquivalent(na, nb, nc, question.a, question.b, question.c);
    if (ok) {
      setState('correct');
      setMessage(CORRECT_MSG);
      if (!solvedRef.current) {
        solvedRef.current = true;
        onSolve(failedOnceRef.current);
      }
    } else {
      setState('incorrect');
      setMessage(INCORRECT_MSG);
      failedOnceRef.current = true;
    }
  };

  const retry = () => {
    setState('idle');
    setMessage('');
  };

  const reset = () => {
    setA('');
    setB('');
    setC('');
    setState('idle');
    setMessage('');
  };

  return (
    <div className="ig-layout">
      <div className="card card-pad">
        <div className="flex items-center justify-between mb-12">
          <div className="semibold">{question.prompt}</div>
          <span className="badge-auto">{question.difficulty}</span>
        </div>
        <JSXGraphBoard
          boardId={`ig-build-${question.id}`}
          xMin={question.xMin}
          xMax={question.xMax}
          yMin={question.yMin}
          yMax={question.yMax}
          onReady={(board) => {
            boardRef.current = board;
            setBoardReady(true);
          }}
        />
        <div className="ig-legend mt-12">
          <span className="ig-legend-item">
            <span className="ig-legend-swatch" style={{ background: '#2563eb' }} /> Target graph
          </span>
          <span className="ig-legend-item">
            <span className="ig-legend-swatch" style={{ background: '#f97316' }} /> Your equation
          </span>
        </div>
      </div>

      <div className="ig-controls">
        <div className="card card-pad">
          <div className="small semibold mb-8">Your equation (a·x + b·y = c)</div>
          <EquationCoefficientInputs
            label="Your equation"
            a={a}
            b={b}
            c={c}
            onChange={(v) => {
              setA(v.a);
              setB(v.b);
              setC(v.c);
            }}
          />
          <div className="ig-eq-preview mt-12">
            {complete ? formatEquation(na, nb, nc) : <span className="muted">Fill in a, b and c to preview your line.</span>}
          </div>
        </div>

        <GraphFeedback state={state} message={message} />

        <div className="card card-pad">
          <div className="ig-actions">
            {solved ? (
              <Button onClick={onNext} className="grow">
                <ArrowRight size={15} /> Next Question
              </Button>
            ) : state === 'incorrect' ? (
              <>
                <Button onClick={check} className="grow">
                  <Check size={15} /> Check again
                </Button>
                <Button variant="secondary" onClick={retry}>
                  <RotateCcw size={14} /> Retry
                </Button>
              </>
            ) : (
              <Button onClick={check} className="grow" disabled={!complete}>
                <Check size={15} /> Check Answer
              </Button>
            )}
          </div>
          <div className="ig-actions mt-8">
            <Button variant="secondary" size="sm" onClick={reset}>
              <Eraser size={14} /> Reset inputs
            </Button>
            <Button variant="secondary" size="sm" onClick={onCompareGraphs}>
              <GitCompareArrows size={14} /> Compare Graphs
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
