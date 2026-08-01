import { useEffect, useMemo, useRef } from 'react';
import JXG from 'jsxgraph';

/**
 * Reusable JSXGraph board lifecycle wrapper.
 * Initialises a board inside a div, calls onInit(board, el) once ready, and
 * frees the board on unmount or whenever the serialised options change.
 */
export default function JSXGraphPreview({ boardId, options, onInit, className = 'graph-workspace' }) {
  const boardRef = useRef(null);
  const cleanupRef = useRef(null);

  const optionsKey = useMemo(() => {
    try {
      return JSON.stringify(options || {});
    } catch {
      return '';
    }
  }, [options]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const el = document.getElementById(boardId);
    if (!el) return undefined;

    let board;
    try {
      board = JXG.JSXGraph.initBoard(boardId, options);
    } catch {
      return undefined;
    }
    boardRef.current = board;

    let cleanup;
    if (onInit) {
      try {
        cleanup = onInit(board, el);
      } catch {
        cleanup = undefined;
      }
    }
    cleanupRef.current = cleanup;

    return () => {
      if (cleanupRef.current) {
        try {
          cleanupRef.current();
        } catch {
          /* noop */
        }
        cleanupRef.current = null;
      }
      try {
        JXG.JSXGraph.freeBoard(boardRef.current);
      } catch {
        /* noop */
      }
      boardRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, optionsKey]);

  return <div id={boardId} className={className} />;
}
