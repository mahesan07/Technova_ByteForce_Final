import { useEffect, useRef, useState } from 'react';
import JXG from 'jsxgraph';

function num(value, fallback) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

export default function GeometryMaterialViewer({ geometry, boardId }) {
  const boardRef = useRef(null);
  const elementRefs = useRef({});
  const [ready, setReady] = useState(false);

  const geo = geometry || {};
  const shapes = geo.shapes || [];
  const xMin = num(geo.xMin, -10);
  const xMax = num(geo.xMax, 10);
  const yMin = num(geo.yMin, -10);
  const yMax = num(geo.yMax, 10);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const el = document.getElementById(boardId);
    if (!el) return undefined;

    let board;
    try {
      board = JXG.JSXGraph.initBoard(boardId, {
        boundingbox: [xMin, yMax, xMax, yMin],
        axis: true,
        grid: true,
        keepAspectRatio: true,
        showNavigation: false,
        showCopyright: false,
      });
    } catch {
      return undefined;
    }

    boardRef.current = board;
    elementRefs.current = {};
    setReady(true);

    return () => {
      try {
        JXG.JSXGraph.freeBoard(boardRef.current);
      } catch {
        /* noop */
      }
      boardRef.current = null;
      elementRefs.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, xMin, xMax, yMin, yMax]);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return undefined;

    Object.values(elementRefs.current).forEach((obj) => {
      try {
        board.removeObject(obj);
      } catch {
        /* noop */
      }
    });
    elementRefs.current = {};

    shapes.forEach((shape, si) => {
      const color = shape.color || '#2563eb';
      const points = shape.points || [];

      const makePoint = (coords, pi) => {
        const name = geo.showLabels ? String.fromCharCode(65 + (si + pi) % 26) : '';
        try {
          return board.create('point', coords, { size: 4, color, name, face: 'circle', fixed: true });
        } catch {
          return null;
        }
      };

      if (shape.kind === 'point') {
        const obj = makePoint(points[0], 0);
        elementRefs.current[`${shape.id}-p0`] = obj;
        return;
      }

      const objs = points.map((coords, pi) => makePoint(coords, pi));
      let element = null;
      if (shape.kind === 'line') {
        element = board.create('line', objs, { strokeColor: color, strokeWidth: 2.5 });
      } else if (shape.kind === 'segment') {
        element = board.create('segment', objs, { strokeColor: color, strokeWidth: 2.5 });
      } else if (shape.kind === 'circle') {
        element = board.create('circle', objs, { strokeColor: color, strokeWidth: 2.5, fillColor: color, fillOpacity: 0.08 });
      } else if (shape.kind === 'rectangle') {
        const [a, c] = points;
        const third = [a[0], c[1]];
        const fourth = [c[0], a[1]];
        const rectObjs = [
          objs[0],
          board.create('point', third, { size: 2, visible: false }),
          objs[1],
          board.create('point', fourth, { size: 2, visible: false }),
        ];
        element = board.create('polygon', rectObjs, { strokeColor: color, strokeWidth: 2.5, fillColor: color, fillOpacity: 0.12 });
      } else {
        element = board.create('polygon', objs, { strokeColor: color, strokeWidth: 2.5, fillColor: color, fillOpacity: 0.12 });
      }
      elementRefs.current[`${shape.id}-el`] = element;

      if (geo.showCoordinates) {
        points.forEach((coords, pi) => {
          try {
            const text = board.create('text', [coords[0] + 0.2, coords[1] + 0.25, `(${coords[0]}, ${coords[1]})`], {
              fontSize: 11,
              color: '#475569',
            });
            elementRefs.current[`${shape.id}-txt${pi}`] = text;
          } catch {
            /* noop */
          }
        });
      }
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, shapes, geo.showLabels, geo.showCoordinates, ready]);

  return (
    <div className="material-graph-card">
      <div id={boardId} className="graph-workspace" style={{ minHeight: 380 }} />
    </div>
  );
}
