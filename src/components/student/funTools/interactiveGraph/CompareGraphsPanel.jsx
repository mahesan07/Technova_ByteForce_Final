import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, RotateCcw, ArrowRight, ArrowLeft } from 'lucide-react';
import JSXGraphBoard from './JSXGraphBoard';
import EquationCoefficientInputs from './EquationCoefficientInputs';
import Button from '../../../Button';
import {
  parseCoefficient,
  linePoints,
  compareLines,
  lineInfo,
  slopeLabel,
  formatNumber,
  formatEquation,
} from '../../../../services/interactiveGraphService';

const DEFAULT_EQ2 = { a: '2', b: '1', c: '6' };

function LineMetaRow({ name, color, info, equation }) {
  const valid = !!(info && info.valid);
  return (
    <div className="ig-meta-row">
      <div className="flex items-center gap-8 mb-4">
        <span className="ig-legend-swatch" style={{ background: color }} />
        <span className="semibold">{name}</span>
      </div>
      <div className="ig-meta-grid">
        <span className="tiny muted">Equation</span>
        <span className="tiny">{valid ? equation : '—'}</span>
        <span className="tiny muted">Slope</span>
        <span className="tiny">{valid ? slopeLabel(info) : '—'}</span>
        <span className="tiny muted">x-intercept</span>
        <span className="tiny">{valid ? formatNumber(info.xIntercept) : '—'}</span>
        <span className="tiny muted">y-intercept</span>
        <span className="tiny">{valid ? formatNumber(info.yIntercept) : '—'}</span>
      </div>
    </div>
  );
}

const STATE_LABELS = { invalid: 'Invalid', parallel: 'Parallel', coincident: 'Coincident', intersecting: 'Intersecting' };

export default function CompareGraphsPanel({ question, onNext, onReturn }) {
  const boardRef = useRef(null);
  const linesRef = useRef(null);
  const [boardReady, setBoardReady] = useState(false);
  const [eq1, setEq1] = useState(() => ({ a: String(question.a), b: String(question.b), c: String(question.c) }));
  const [eq2, setEq2] = useState(DEFAULT_EQ2);

  const n1a = parseCoefficient(eq1.a);
  const n1b = parseCoefficient(eq1.b);
  const n1c = parseCoefficient(eq1.c);
  const n2a = parseCoefficient(eq2.a);
  const n2b = parseCoefficient(eq2.b);
  const n2c = parseCoefficient(eq2.c);
  const line1Valid = n1a !== null && n1b !== null && n1c !== null && !(n1a === 0 && n1b === 0);
  const line2Valid = n2a !== null && n2b !== null && n2c !== null && !(n2a === 0 && n2b === 0);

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
    if (line1Valid) {
      try {
        const pts = linePoints(n1a, n1b, n1c, question.xMin, question.xMax, question.yMin, question.yMax);
        if (pts) {
          created.push(
            board.create('line', pts, {
              strokeColor: '#2563eb',
              strokeWidth: 3,
              withLabel: false,
            })
          );
        }
      } catch {
        /* noop */
      }
    }
    if (line2Valid) {
      try {
        const pts = linePoints(n2a, n2b, n2c, question.xMin, question.xMax, question.yMin, question.yMax);
        if (pts) {
          created.push(
            board.create('line', pts, {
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
  }, [boardReady, eq1, eq2, line1Valid, line2Valid]);

  const cmp = line1Valid && line2Valid ? compareLines(n1a, n1b, n1c, n2a, n2b, n2c) : null;
  const info1 = line1Valid ? lineInfo(n1a, n1b, n1c) : null;
  const info2 = line2Valid ? lineInfo(n2a, n2b, n2c) : null;

  const swap = () => {
    setEq1(eq2);
    setEq2(eq1);
  };

  const reset = () => {
    setEq1({ a: String(question.a), b: String(question.b), c: String(question.c) });
    setEq2(DEFAULT_EQ2);
  };

  return (
    <div className="ig-layout">
      <div className="card card-pad">
        <div className="flex items-center justify-between mb-12">
          <div className="semibold">Compare two graphs</div>
          <span className="badge-auto">{question.difficulty}</span>
        </div>
        <JSXGraphBoard
          boardId={`ig-compare-${question.id}`}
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
            <span className="ig-legend-swatch" style={{ background: '#2563eb' }} /> Line 1
          </span>
          <span className="ig-legend-item">
            <span className="ig-legend-swatch" style={{ background: '#f97316' }} /> Line 2
          </span>
        </div>
      </div>

      <div className="ig-controls">
        <div className="card card-pad">
          <EquationCoefficientInputs label="Line 1" a={eq1.a} b={eq1.b} c={eq1.c} onChange={setEq1} />
          <div className="mt-8" />
          <EquationCoefficientInputs label="Line 2" a={eq2.a} b={eq2.b} c={eq2.c} onChange={setEq2} />
        </div>

        <div className="card card-pad">
          <div className="small semibold mb-8">Comparison</div>
          <div className="ig-compare-meta">
            <LineMetaRow
              name="Line 1"
              color="#2563eb"
              info={info1}
              equation={line1Valid ? formatEquation(n1a, n1b, n1c) : '—'}
            />
            <LineMetaRow
              name="Line 2"
              color="#f97316"
              info={info2}
              equation={line2Valid ? formatEquation(n2a, n2b, n2c) : '—'}
            />
          </div>
          <div className="divider" />
          <div className="flex items-center justify-between">
            <span className="tiny muted">Relationship</span>
            {cmp ? (
              <span className={`ig-state-badge state-${cmp.state}`}>{STATE_LABELS[cmp.state]}</span>
            ) : (
              <span className="tiny muted">—</span>
            )}
          </div>
          {cmp && cmp.intersecting && cmp.intersection && (
            <div className="tiny mt-8">
              Intersection:{' '}
              <strong>
                ({formatNumber(cmp.intersection.x)}, {formatNumber(cmp.intersection.y)})
              </strong>
            </div>
          )}
        </div>

        <div className="ig-actions">
          <Button variant="secondary" onClick={swap}>
            <ArrowLeftRight size={14} /> Swap equations
          </Button>
          <Button variant="secondary" onClick={reset}>
            <RotateCcw size={14} /> Reset
          </Button>
        </div>
        <div className="ig-actions">
          <Button variant="secondary" onClick={onReturn}>
            <ArrowLeft size={14} /> Return to Question
          </Button>
          <Button onClick={onNext} className="grow">
            <ArrowRight size={15} /> Next Question
          </Button>
        </div>
      </div>
    </div>
  );
}
