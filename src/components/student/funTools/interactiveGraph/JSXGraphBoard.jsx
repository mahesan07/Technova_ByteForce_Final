import { useEffect, useRef } from 'react';
import JXG from 'jsxgraph';

/* Thin wrapper around a JSXGraph board. Initialises once per mount and hands
 * the live board to `onReady` (parents keep it in a ref and re-draw from
 * effects). Bounds, grid and axis changes recreate the board. */
export default function JSXGraphBoard({ boardId, xMin, xMax, yMin, yMax, grid = true, axis = true, onReady }) {
  const boardRef = useRef(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const el = document.getElementById(boardId);
    if (!el) return undefined;
    let board;
    try {
      board = JXG.JSXGraph.initBoard(boardId, {
        boundingbox: [xMin, yMax, xMax, yMin],
        axis,
        grid,
        keepAspectRatio: true,
        showNavigation: false,
        showCopyright: false,
        resize: { enabled: true, throttle: 10 },
      });
    } catch {
      return undefined;
    }
    boardRef.current = board;
    onReadyRef.current?.(board);
    return () => {
      try {
        JXG.JSXGraph.freeBoard(boardRef.current);
      } catch {
        /* noop */
      }
      boardRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, xMin, xMax, yMin, yMax, grid, axis]);

  return (
    <div className="ig-board">
      <div id={boardId} className="jxgbox" />
    </div>
  );
}
