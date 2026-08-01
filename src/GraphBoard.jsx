import { useEffect } from "react";
import JXG from "jsxgraph";

function GraphBoard() {
  useEffect(() => {
    const board = JXG.JSXGraph.initBoard("jxgbox", {
      boundingbox: [-10, 10, 10, -10],
      axis: true,
      grid: true,
      keepAspectRatio: true,
      showNavigation: false,
      showCopyright: false,
    });

    board.create("point", [2, 3], {
      name: "A",
      size: 4,
      color: "#2563eb",
    });

    board.create("point", [-3, 4], {
      name: "B",
      size: 4,
      color: "#10b981",
    });

    board.create("point", [5, -2], {
      name: "C",
      size: 4,
      color: "#f59e0b",
    });

    return () => {
      JXG.JSXGraph.freeBoard(board);
    };
  }, []);

  return <div id="jxgbox" className="graph-board"></div>;
}

export default GraphBoard;