import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JXG from 'jsxgraph';
import { Plus, Trash2, RotateCcw } from 'lucide-react';
import JSXGraphPreview from '../JSXGraphPreview';
import { nextUid, defaultGraphSettings, predefinedEquations, equationFn, DEFAULT_POINT_COLOR } from '../../../data/teacher/courseStore';

const PALETTE = ['#2563eb', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#0ea5e9'];

function num(value, fallback) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

export default function GraphMaterial({ value, onChange, boardId, showDelete = false }) {
  const boardRef = useRef(null);
  const pointObjsRef = useRef({});
  const curveRef = useRef(null);
  const [viewVersion, setViewVersion] = useState(0);

  const gs = value || defaultGraphSettings();
  const xMin = num(gs.xMin, -10);
  const xMax = num(gs.xMax, 10);
  const yMin = num(gs.yMin, -10);
  const yMax = num(gs.yMax, 10);

  const set = (key, val) => onChange({ ...gs, [key]: val });

  const initOptions = useMemo(
    () => ({
      boundingbox: [xMin, yMax, xMax, yMin],
      axis: gs.axis,
      grid: gs.grid,
      keepAspectRatio: true,
      showNavigation: false,
      showCopyright: false,
      title: gs.title || '',
    }),
    [xMin, xMax, yMin, yMax, gs.axis, gs.grid, gs.title],
  );

  const handleInit = useCallback(
    (board) => {
      boardRef.current = board;
      pointObjsRef.current = {};
      curveRef.current = null;
      if (gs.title) {
        try {
          board.create('text', [xMin + 0.6, yMax - 0.8, gs.title], { fontSize: 15, color: '#0f172a' });
        } catch {
          /* noop */
        }
      }
      setViewVersion((v) => v + 1);
      return () => {
        boardRef.current = null;
        pointObjsRef.current = {};
        curveRef.current = null;
      };
    },
    [xMin, yMax, gs.title],
  );

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return undefined;
    const fn = equationFn(gs.equation);
    if (curveRef.current) {
      try {
        board.removeObject(curveRef.current);
      } catch {
        /* noop */
      }
      curveRef.current = null;
    }
    curveRef.current = board.create('functiongraph', [fn, xMin, xMax], {
      strokeColor: '#2563eb',
      strokeWidth: 3,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, gs.equation, xMin, xMax, viewVersion]);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return undefined;
    const current = pointObjsRef.current;

    Object.keys(current).forEach((id) => {
      if (!(gs.points || []).some((p) => p.id === id)) {
        try {
          board.removeObject(current[id]);
        } catch {
          /* noop */
        }
        delete current[id];
      }
    });

    (gs.points || []).forEach((p) => {
      let obj = current[p.id];
      if (!obj) {
        try {
          obj = board.create('point', [p.x, p.y], {
            size: 4,
            color: p.color || DEFAULT_POINT_COLOR,
            name: p.label || '',
          });
          obj.on('drag', () => {
            const x = obj.X();
            const y = obj.Y();
            onChange({
              ...gs,
              points: (gs.points || []).map((pt) => (pt.id === p.id ? { ...pt, x, y } : pt)),
            });
          });
        } catch {
          obj = null;
        }
        current[p.id] = obj;
      }
      if (obj) {
        try {
          obj.setAttribute({ name: p.label || '', color: p.color || DEFAULT_POINT_COLOR });
          obj.setPosition(JXG.COORDS_BY_USER, [p.x, p.y]);
        } catch {
          /* noop */
        }
      }
    });

    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, gs.points, viewVersion]);

  const addPoint = () => {
    const count = (gs.points || []).length;
    onChange({
      ...gs,
      points: [
        ...(gs.points || []),
        { id: nextUid('pt'), x: 0, y: count, label: `P${count + 1}`, color: PALETTE[count % PALETTE.length] },
      ],
    });
  };

  const updatePoint = (id, patch) => {
    onChange({
      ...gs,
      points: (gs.points || []).map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  };

  const removePoint = (id) => {
    onChange({ ...gs, points: (gs.points || []).filter((p) => p.id !== id) });
  };

  return (
    <div className="graph-material">
      <div className="graph-material-board">
        <JSXGraphPreview boardId={boardId} options={initOptions} onInit={handleInit} />
        <div className="graph-title">
          <input
            className="input"
            placeholder="Graph title (optional)"
            value={gs.title || ''}
            onChange={(e) => set('title', e.target.value)}
          />
        </div>
      </div>

      <div className="graph-material-settings">
        <div className="form-field">
          <label className="form-label">Equation</label>
          <select className="select" value={gs.equation || 'y = x'} onChange={(e) => set('equation', e.target.value)}>
            {predefinedEquations.map((eq) => (
              <option key={eq} value={eq}>{eq}</option>
            ))}
          </select>
          <div className="tiny muted mt-8">
            Equation rendering uses a safe predefined set. Custom equation parsing will be connected
            to the backend later.
          </div>
        </div>

        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div className="form-field">
            <label className="form-label">X min</label>
            <input
              className="input"
              type="number"
              value={gs.xMin}
              onChange={(e) => set('xMin', e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label">X max</label>
            <input className="input" type="number" value={gs.xMax} onChange={(e) => set('xMax', e.target.value)} />
          </div>
          <div className="form-field">
            <label className="form-label">Y min</label>
            <input className="input" type="number" value={gs.yMin} onChange={(e) => set('yMin', e.target.value)} />
          </div>
          <div className="form-field">
            <label className="form-label">Y max</label>
            <input className="input" type="number" value={gs.yMax} onChange={(e) => set('yMax', e.target.value)} />
          </div>
        </div>

        <div className="flex gap-16 mt-8">
          <label className="check-label">
            <input type="checkbox" checked={!!gs.grid} onChange={(e) => set('grid', e.target.checked)} />
            Grid
          </label>
          <label className="check-label">
            <input type="checkbox" checked={!!gs.axis} onChange={(e) => set('axis', e.target.checked)} />
            Axes
          </label>
        </div>

        <div className="divider" />

        <div className="flex justify-between items-center">
          <span className="semibold small">Points</span>
          <button className="btn btn-secondary btn-sm" onClick={addPoint}>
            <Plus size={14} /> Add Point
          </button>
        </div>
        {(gs.points || []).length === 0 && (
          <div className="tiny muted mt-8">No points yet. Add a point to label a coordinate on the graph.</div>
        )}
        {(gs.points || []).map((p, i) => (
          <div className="point-row" key={p.id}>
            <span className="tiny muted point-index">{i + 1}</span>
            <input
              className="input input-sm"
              type="number"
              step="0.5"
              value={p.x}
              title="X coordinate"
              onChange={(e) => updatePoint(p.id, { x: num(e.target.value, 0) })}
            />
            <input
              className="input input-sm"
              type="number"
              step="0.5"
              value={p.y}
              title="Y coordinate"
              onChange={(e) => updatePoint(p.id, { y: num(e.target.value, 0) })}
            />
            <input
              className="input input-sm"
              value={p.label || ''}
              placeholder="Label"
              onChange={(e) => updatePoint(p.id, { label: e.target.value })}
            />
            <input
              className="color-input"
              type="color"
              value={p.color || DEFAULT_POINT_COLOR}
              onChange={(e) => updatePoint(p.id, { color: e.target.value })}
            />
            <button className="icon-btn danger" title="Remove point" onClick={() => removePoint(p.id)}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}

        <div className="divider" />
        <div className="flex gap-10">
          <button className="btn btn-secondary btn-sm" onClick={() => onChange(defaultGraphSettings())}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>
        {showDelete && (
          <div className="tiny muted mt-8">
            Tip: drag points on the graph to reposition them. Drag this block to move it within the notes.
          </div>
        )}
      </div>
    </div>
  );
}
