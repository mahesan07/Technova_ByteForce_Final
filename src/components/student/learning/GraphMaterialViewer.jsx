import { useEffect, useRef, useState } from 'react';
import JXG from 'jsxgraph';
import { equationFn } from '../../../data/teacher/courseStore';

function num(value, fallback) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

export default function GraphMaterialViewer({ settings, boardId }) {
  const boardRef = useRef(null);
  const pointObjsRef = useRef({});
  const curveRef = useRef(null);
  const [ready, setReady] = useState(false);

  const gs = settings || {};
  const xMin = num(gs.xMin, -10);
  const xMax = num(gs.xMax, 10);
  const yMin = num(gs.yMin, -10);
  const yMax = num(gs.yMax, 10);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const el = document.getElementById(boardId);
    if (!el) return undefined;

    let board;
    try {
      board = JXG.JSXGraph.initBoard(boardId, {
        boundingbox: [xMin, yMax, xMax, yMin],
        axis: gs.axis,
        grid: gs.grid,
        keepAspectRatio: true,
        showNavigation: false,
        showCopyright: false,
      });
    } catch {
      return undefined;
    }

    if (gs.title) {
      try {
        board.create('text', [xMin + 0.6, yMax - 0.8, gs.title], { fontSize: 15, color: '#0f172a' });
      } catch {
        /* noop */
      }
    }

    boardRef.current = board;
    pointObjsRef.current = {};
    curveRef.current = null;
    setReady(true);

    return () => {
      try {
        JXG.JSXGraph.freeBoard(boardRef.current);
      } catch {
        /* noop */
      }
      boardRef.current = null;
      pointObjsRef.current = {};
      curveRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, xMin, xMax, yMin, yMax, gs.grid, gs.axis, gs.title]);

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
    try {
      curveRef.current = board.create('functiongraph', [fn, xMin, xMax], {
        strokeColor: '#2563eb',
        strokeWidth: 3,
      });
    } catch {
      /* noop */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, gs.equation, xMin, xMax, ready]);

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
            color: p.color || '#f59e0b',
            name: p.label || '',
            fixed: true,
          });
        } catch {
          obj = null;
        }
        current[p.id] = obj;
      }
      if (obj) {
        try {
          obj.setAttribute({ name: p.label || '', color: p.color || '#f59e0b' });
          obj.setPosition(JXG.COORDS_BY_USER, [p.x, p.y]);
        } catch {
          /* noop */
        }
      }
    });

    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, gs.points, ready]);

  return (
    <div className="material-graph-card">
      <div id={boardId} className="graph-workspace" style={{ minHeight: 380 }} />
    </div>
  );
}
