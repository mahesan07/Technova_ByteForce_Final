import { useEffect, useRef, useState } from 'react';
import JXG from 'jsxgraph';
import { MousePointerClick, Check, RotateCcw, ArrowRight, GitCompareArrows, Trash2, Undo2, X } from 'lucide-react';
import JSXGraphBoard from './JSXGraphBoard';
import GraphFeedback from './GraphFeedback';
import Button from '../../../Button';
import {
  snapTo,
  pointSatisfies,
  validatePlottedPoints,
  formatPoint,
  lineThrough,
  linePoints,
} from '../../../../services/interactiveGraphService';

const CORRECT_MSG = 'Correct! Your plotted points form the required line.';
const INCORRECT_MSG = 'Not quite. One or more points do not satisfy the equation. Check your coordinates and try again.';
const NEED_MORE_MSG = 'Add at least two points to plot the line.';
const DUPLICATE_MSG = 'The points must be distinct. Place the second point somewhere else.';

export default function PlotGraphQuestion({ question, onSolve, onNext, onCompareGraphs }) {
  const boardRef = useRef(null);
  const pointObjsRef = useRef({});
  const polyRef = useRef(null);
  const edgeRef = useRef(null);
  const pointsRef = useRef([]);
  const uidRef = useRef(0);
  const solvedRef = useRef(false);
  const failedOnceRef = useRef(false);
  const [points, setPoints] = useState([]);
  const [boardReady, setBoardReady] = useState(false);
  const [checked, setChecked] = useState(false);
  const [state, setState] = useState('idle');
  const [message, setMessage] = useState('');

  const solved = solvedRef.current;

  useEffect(() => {
    pointsRef.current = points;
  }, [points]);

  const addPoint = (x, y) => {
    uidRef.current += 1;
    setPoints([...pointsRef.current, { x, y, uid: uidRef.current }]);
  };

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return undefined;
    const onDown = (e) => {
      if (solvedRef.current) return;
      let x;
      let y;
      try {
        const coords = board.getUsrCoordsOfMouse(e);
        x = coords[0];
        y = coords[1];
      } catch {
        return;
      }
      const sx = snapTo(x, question.snap);
      const sy = snapTo(y, question.snap);
      const clash = pointsRef.current.some((p) => Math.hypot(p.x - sx, p.y - sy) < question.snap * 0.49);
      if (clash) return;
      addPoint(sx, sy);
    };
    board.on('down', onDown);
    return () => {
      try {
        board.off('down', onDown);
      } catch {
        /* noop */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardReady, question.snap]);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return undefined;
    const objs = pointObjsRef.current;
    const showBad = checked && state === 'incorrect';
    const solvedNow = solvedRef.current;
    const uids = points.map((p) => p.uid);

    Object.keys(objs).forEach((uid) => {
      if (!uids.includes(uid)) {
        try {
          board.removeObject(objs[uid]);
        } catch {
          /* noop */
        }
        delete objs[uid];
      }
    });

    points.forEach((p) => {
      let obj = objs[p.uid];
      const bad = showBad && !pointSatisfies(p, question.a, question.b, question.c);
      const color = solvedNow ? '#10b981' : bad ? '#ef4444' : '#2563eb';
      if (!obj) {
        try {
          obj = board.create('point', [p.x, p.y], {
            size: 3,
            fixed: false,
            withLabel: false,
            snapToGrid: true,
            snapSizeX: question.snap,
            snapSizeY: question.snap,
            fillColor: color,
            strokeColor: '#ffffff',
            strokeWidth: 1,
          });
          obj.on('drag', () => {
            const nx = snapTo(obj.X(), question.snap);
            const ny = snapTo(obj.Y(), question.snap);
            const current = pointsRef.current;
            const i = current.findIndex((q) => q.uid === p.uid);
            if (i >= 0 && (current[i].x !== nx || current[i].y !== ny)) {
              const copy = [...current];
              copy[i] = { x: nx, y: ny, uid: p.uid };
              setPoints(copy);
            }
          });
        } catch {
          obj = null;
        }
        objs[p.uid] = obj;
      }
      if (obj) {
        try {
          obj.setAttribute({ fillColor: color });
          obj.setPosition(JXG.COORDS_BY_USER, [p.x, p.y]);
        } catch {
          /* noop */
        }
      }
    });

    if (polyRef.current) {
      try {
        board.removeObject(polyRef.current);
      } catch {
        /* noop */
      }
      polyRef.current = null;
    }
    if (edgeRef.current) {
      try {
        board.removeObject(edgeRef.current);
      } catch {
        /* noop */
      }
      edgeRef.current = null;
    }

    if (points.length >= 2) {
      const refs = points.map((p) => objs[p.uid]).filter(Boolean);
      if (refs.length >= 2) {
        try {
          polyRef.current = board.create('polyline', refs, {
            strokeColor: solvedNow ? '#10b981' : state === 'incorrect' && checked ? '#ef4444' : '#2563eb',
            strokeWidth: 2.5,
            fillColor: 'none',
            withLabel: false,
          });
        } catch {
          /* noop */
        }
      }
      const first = points[0];
      const second = points.find((p) => Math.hypot(p.x - first.x, p.y - first.y) > 1e-6);
      if (first && second) {
        try {
          const { a, b, c } = lineThrough(first, second);
          const pts = linePoints(a, b, c, question.xMin, question.xMax, question.yMin, question.yMax);
          if (pts) {
            edgeRef.current = board.create('line', pts, {
              strokeColor: solvedNow ? '#10b981' : '#94a3b8',
              strokeWidth: 1.5,
              dash: 2,
              withLabel: false,
            });
          }
        } catch {
          /* noop */
        }
      }
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardReady, points, checked, state]);

  const check = () => {
    const res = validatePlottedPoints(points, question.a, question.b, question.c);
    if (res.reason === 'need-more') {
      setChecked(false);
      setState('warn');
      setMessage(NEED_MORE_MSG);
      return;
    }
    if (res.reason === 'duplicate') {
      setChecked(false);
      setState('warn');
      setMessage(DUPLICATE_MSG);
      return;
    }
    if (!res.valid) {
      setChecked(true);
      setState('incorrect');
      setMessage(INCORRECT_MSG);
      failedOnceRef.current = true;
      return;
    }
    setChecked(true);
    setState('correct');
    setMessage(CORRECT_MSG);
    if (!solvedRef.current) {
      solvedRef.current = true;
      onSolve(failedOnceRef.current);
    }
  };

  const retry = () => {
    setChecked(false);
    setState('idle');
    setMessage('');
  };

  const undo = () => setPoints((p) => p.slice(0, -1));
  const clear = () => setPoints([]);
  const removePoint = (uid) => setPoints((p) => p.filter((q) => q.uid !== uid));

  return (
    <div className="ig-layout">
      <div className="card card-pad">
        <div className="flex items-center justify-between mb-12">
          <div className="semibold">{question.prompt}</div>
          <span className="badge-auto">{question.difficulty}</span>
        </div>
        <JSXGraphBoard
          boardId={`ig-plot-${question.id}`}
          xMin={question.xMin}
          xMax={question.xMax}
          yMin={question.yMin}
          yMax={question.yMax}
          onReady={(board) => {
            boardRef.current = board;
            setBoardReady(true);
          }}
        />
        <div className="ig-tip mt-12 flex items-center gap-8">
          <MousePointerClick size={14} />
          Click anywhere on the grid to place a point. Drag points to fine-tune them. Plot points that satisfy the equation.
        </div>
      </div>

      <div className="ig-controls">
        <div className="card card-pad">
          <div className="small semibold mb-8">Plotted points ({points.length})</div>
          {points.length === 0 ? (
            <div className="tiny muted">No points yet.</div>
          ) : (
            <div className="ig-point-list">
              {points.map((p) => {
                const bad = checked && state === 'incorrect' && !pointSatisfies(p, question.a, question.b, question.c);
                return (
                  <div key={p.uid} className={`ig-point-row ${bad ? 'bad' : ''}`}>
                    <span className={bad ? 'ig-point-bad' : ''}>{formatPoint(p)}</span>
                    <div className="flex items-center gap-8">
                      {bad && <span className="tiny muted">off the line</span>}
                      <button
                        type="button"
                        className="ig-ghost-btn"
                        aria-label={`Remove point ${formatPoint(p)}`}
                        onClick={() => removePoint(p.uid)}
                        disabled={solved}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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
              <Button onClick={check} className="grow" disabled={points.length < 2}>
                <Check size={15} /> Check Answer
              </Button>
            )}
          </div>
          <div className="ig-actions mt-8">
            <Button variant="secondary" size="sm" onClick={undo} disabled={points.length === 0 || solved}>
              <Undo2 size={14} /> Undo last
            </Button>
            <Button variant="secondary" size="sm" onClick={clear} disabled={points.length === 0 || solved}>
              <Trash2 size={14} /> Clear all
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
