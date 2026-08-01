import { useEffect, useRef } from 'react';
import JXG from 'jsxgraph';

export default function GraphQuestion({ type = 'graph', graph, geometry }) {
  const boardIdRef = useRef(`jxg-${Math.random().toString(36).slice(2, 9)}`);
  const boardRef = useRef(null);

  useEffect(() => {
    const el = document.getElementById(boardIdRef.current);
    if (!el) return undefined;

    let board;
    try {
      board = JXG.JSXGraph.initBoard(boardIdRef.current, {
        boundingbox: type === 'geometry' ? [-1, 9, 11, -9] : [-8, 8, 8, -8],
        axis: type !== 'geometry' || geometry?.kind === 'distance',
        grid: type !== 'geometry' || geometry?.kind === 'distance',
        keepAspectRatio: true,
        showNavigation: false,
        showCopyright: false,
        defaultAxes: {
          x: { strokeColor: '#cbd5e1', ticks: { strokeColor: '#cbd5e1', minorTicks: 0, label: { fontSize: 11 } } },
          y: { strokeColor: '#cbd5e1', ticks: { strokeColor: '#cbd5e1', minorTicks: 0, label: { fontSize: 11 } } },
        },
      });

      if (type === 'graph' && graph?.fn) {
        const parsed = JXG.GeonextParser.parse(graph.fn);
        board.create('functiongraph', [parsed.functionVar, parsed.functionExpr], {
          strokeColor: '#2563eb',
          strokeWidth: 3,
          name: graph.label || 'y = f(x)',
          withLabel: true,
        });
        if (Array.isArray(graph.points)) {
          graph.points.forEach(([x, y], i) => {
            board.create('point', [x, y], { size: 4, color: '#f59e0b', name: `W${i + 1}` });
          });
        }
      }

      if (type === 'geometry') {
        drawGeometry(board, geometry?.kind || 'triangle');
      }

      boardRef.current = board;
    } catch {
      // Silent fallback: question remains interactive via options even if the board fails.
    }

    return () => {
      try {
        JXG.JSXGraph.freeBoard(boardRef.current);
      } catch {
        /* noop */
      }
      boardRef.current = null;
    };
  }, [type, graph, geometry]);

  return <div className="graph-workspace" id={boardIdRef.current} />;
}

function drawGeometry(board, kind) {
  const base = { strokeColor: '#334155', strokeWidth: 2.5, fillColor: '#eff6ff', fillOpacity: 0.9 };
  if (kind === 'distance') {
    board.create('point', [1, 2], { name: 'A', size: 4, color: '#2563eb', fixed: true });
    board.create('point', [5, 5], { name: 'B', size: 4, color: '#2563eb', fixed: true });
    board.create('line', [[1, 2], [5, 5]], { strokeColor: '#2563eb', strokeWidth: 2.5 });
    board.create('segment', [[1, 2], [5, 2]], { strokeColor: '#f59e0b', strokeWidth: 1.5, dash: 2 });
    board.create('segment', [[5, 2], [5, 5]], { strokeColor: '#f59e0b', strokeWidth: 1.5, dash: 2 });
    board.create('text', [1.6, 2.7, '4'], { fontSize: 13, color: '#d97706' });
    board.create('text', [5.1, 3.2, '3'], { fontSize: 13, color: '#d97706' });
  } else if (kind === 'triangle') {
    board.create('polygon', [[0, 0], [8, 0], [0, 6]], base);
    board.create('point', [0, 0], { name: 'C', size: 4, color: '#2563eb', fixed: true });
    board.create('point', [8, 0], { name: 'B', size: 4, color: '#2563eb', fixed: true });
    board.create('point', [0, 6], { name: 'A', size: 4, color: '#2563eb', fixed: true });
    board.create('text', [4, 0.4, '8'], { fontSize: 13, color: '#334155' });
    board.create('text', [0.4, 3, '6'], { fontSize: 13, color: '#334155' });
    board.create('text', [-0.55, -0.7, '90°'], { fontSize: 12, color: '#d97706' });
  } else if (kind === 'tangent') {
    const c = board.create('functiongraph', [(x) => x * x - 4 * x + 5, -8, 8], {
      strokeColor: '#2563eb',
      strokeWidth: 3,
    });
    board.create('line', [[-4, 1], [8, 1]], { strokeColor: '#ef4444', strokeWidth: 2, dash: 2 });
    board.create('point', [2, 1], { name: 'P', size: 4, color: '#ef4444', fixed: true });
    board.create('text', [-1, 2, 'tangent at P'], { fontSize: 12, color: '#dc2626' });
    void c;
  } else if (kind === 'dart') {
    board.create('polygon', [[0, 0], [4, 0], [4, 4], [0, 4]], { ...base, fillColor: '#f8fafc', fillOpacity: 1 });
    board.create('circle', [[2, 2], 1], { strokeColor: '#10b981', strokeWidth: 2.5, fillColor: '#d1fae5', fillOpacity: 0.9 });
    board.create('text', [1.5, 1.7, 'r = 1'], { fontSize: 12, color: '#047857' });
    board.create('text', [4.1, 4.1, 'side = 4'], { fontSize: 12, color: '#475569' });
  } else {
    board.create('circle', [[0, 0], 4], { ...base, strokeColor: '#2563eb' });
    board.create('text', [1, 1, 'r = 4'], { fontSize: 13, color: '#334155' });
  }
}
