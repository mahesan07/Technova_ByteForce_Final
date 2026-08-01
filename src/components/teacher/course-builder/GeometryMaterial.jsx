import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JXG from 'jsxgraph';
import {
  MousePointerClick,
  Route,
  Move,
  Circle,
  Triangle,
  Square,
  Hexagon,
  ScanSearch,
  Undo2,
  Redo2,
  Trash2,
  Copy,
  RotateCcw,
  X,
  Check,
  Focus,
  Save,
  Eye,
  EyeOff,
  Ruler,
} from 'lucide-react';
import JSXGraphPreview from '../JSXGraphPreview';
import Modal from '../../Modal';
import Button from '../../Button';
import { useToast } from '../../../context/ToastContext';
import { nextUid, defaultGeometry } from '../../../data/teacher/courseStore';

const TOOLS = [
  { id: 'point', label: 'Point', icon: MousePointerClick, hint: 'Click once to place a single point.' },
  { id: 'segment', label: 'Segment', icon: Route, hint: 'Click two points — a segment is drawn between them.' },
  { id: 'line', label: 'Line', icon: Move, hint: 'Click two points to draw an infinite line through them.' },
  { id: 'circle', label: 'Circle', icon: Circle, hint: 'Click the centre, then a point on the rim.' },
  { id: 'triangle', label: 'Triangle', icon: Triangle, hint: 'Click three vertices — the triangle is added automatically.' },
  { id: 'rectangle', label: 'Rectangle', icon: Square, hint: 'Click two opposite corners — the rectangle is added automatically.' },
  { id: 'polygon', label: 'Polygon', icon: Hexagon, hint: 'Click vertices, then press Enter, double-click, or click the first point to finish.' },
  { id: 'auto', label: 'Auto Detect', icon: ScanSearch, hint: 'Click 3 points — the detected triangle is added automatically.' },
];

const SHAPE_COLORS = ['#2563eb', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#0ea5e9', '#059669', '#d946ef'];

const SNAP_OPTIONS = [
  { value: 1, label: '1' },
  { value: 0.5, label: '0.5' },
  { value: 0.1, label: '0.1' },
  { value: 0, label: 'Off' },
];

const KIND_LABELS = {
  point: 'Point',
  segment: 'Segment',
  line: 'Line',
  circle: 'Circle',
  triangle: 'Triangle',
  rectangle: 'Rectangle',
  polygon: 'Polygon',
};

const INVALID_MESSAGE = 'This shape is incomplete or invalid. Move the points to create a valid closed shape.';

const PREVIEW_STROKE = {
  strokeColor: '#94a3b8',
  strokeWidth: 1.5,
  strokeOpacity: 0.85,
  dash: 2,
  fillColor: '#94a3b8',
  fillOpacity: 0.06,
};

function num(value, fallback) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

function fmt(value) {
  if (!Number.isFinite(value)) return '—';
  return String(Math.round(value * 100) / 100);
}

function dist(a, b) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

function midpoint(a, b) {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

function centroid(points) {
  const n = points.length;
  return [points.reduce((s, p) => s + p[0], 0) / n, points.reduce((s, p) => s + p[1], 0) / n];
}

function slope(a, b) {
  if (Math.abs(b[0] - a[0]) < 1e-9) return null;
  return (b[1] - a[1]) / (b[0] - a[0]);
}

function lineEquation(a, b) {
  const m = slope(a, b);
  if (m === null) return `x = ${fmt(a[0])}`;
  const c = a[1] - m * a[0];
  if (Math.abs(c) < 1e-9) return `y = ${fmt(m)}x`;
  return `y = ${fmt(m)}x ${c < 0 ? '−' : '+'} ${fmt(Math.abs(c))}`;
}

function perimeter(points) {
  let total = 0;
  for (let i = 0; i < points.length; i += 1) {
    total += dist(points[i], points[(i + 1) % points.length]);
  }
  return total;
}

function areaPolygon(points) {
  let sum = 0;
  for (let i = 0; i < points.length; i += 1) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

function angleAt(a, b, c) {
  const v1 = [a[0] - b[0], a[1] - b[1]];
  const v2 = [c[0] - b[0], c[1] - b[1]];
  const dot = v1[0] * v2[0] + v1[1] * v2[1];
  const mag = Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1]);
  if (mag === 0) return 0;
  return (Math.acos(Math.max(-1, Math.min(1, dot / mag))) * 180) / Math.PI;
}

function classifyTriangle(points) {
  const [a, b, c] = points;
  const sides = [dist(a, b), dist(b, c), dist(c, a)];
  const sorted = [...sides].sort((x, y) => x - y);
  const eps = 1e-6;
  let bySides = 'Scalene';
  if (Math.abs(sorted[0] - sorted[2]) < eps) bySides = 'Equilateral';
  else if (Math.abs(sorted[0] - sorted[1]) < eps || Math.abs(sorted[1] - sorted[2]) < eps) bySides = 'Isosceles';
  const angles = [angleAt(b, a, c), angleAt(a, b, c), angleAt(a, c, b)];
  const maxA = Math.max(...angles);
  let byAngle = 'Acute';
  if (Math.abs(maxA - 90) < 0.5) byAngle = 'Right';
  else if (maxA > 90) byAngle = 'Obtuse';
  return {
    sides,
    angles,
    bySides,
    byAngle,
    perimeter: sides[0] + sides[1] + sides[2],
    area: areaPolygon(points),
  };
}

function triLabel(tri) {
  const parts = [];
  if (tri.bySides !== 'Scalene') parts.push(tri.bySides);
  if (tri.byAngle === 'Right') parts.push('Right');
  else if (tri.byAngle === 'Obtuse' && tri.bySides === 'Scalene') parts.push('Obtuse');
  return parts.length ? `${parts.join(' ')} triangle` : 'Triangle';
}

function isParallel(a, b, c, d) {
  const m1 = slope(a, b);
  const m2 = slope(c, d);
  if (m1 === null && m2 === null) return true;
  if (m1 === null || m2 === null) return false;
  return Math.abs(m1 - m2) < 1e-6;
}

function classifyQuad(points) {
  const [a, b, c, d] = points;
  const sides = [dist(a, b), dist(b, c), dist(c, d), dist(d, a)];
  const eps = 1e-6;
  const eq = (x, y) => Math.abs(x - y) < eps;
  const d1 = dist(a, c);
  const d2 = dist(b, d);
  if (eq(sides[0], sides[1]) && eq(sides[1], sides[2]) && eq(sides[2], sides[3]) && eq(d1, d2)) {
    return 'Square';
  }
  const para = eq(sides[0], sides[2]) && eq(sides[1], sides[3]);
  if (para) {
    if (eq(sides[0], sides[1])) return 'Rhombus';
    if (eq(d1, d2)) return 'Rectangle';
    return 'Parallelogram';
  }
  if (isParallel(a, b, c, d) || isParallel(b, c, d, a)) return 'Trapezium';
  return 'Quadrilateral';
}

function sortAroundCentroid(points) {
  if (points.length < 3) return points.slice();
  const c = centroid(points);
  return points
    .map((p) => ({ p, a: Math.atan2(p[1] - c[1], p[0] - c[0]) }))
    .sort((x, y) => x.a - y.a)
    .map((o) => o.p);
}

function orient(ax, ay, bx, by, cx, cy) {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function segmentsIntersectProper(a, b, c, d) {
  const o1 = orient(a[0], a[1], b[0], b[1], c[0], c[1]);
  const o2 = orient(a[0], a[1], b[0], b[1], d[0], d[1]);
  const o3 = orient(c[0], c[1], d[0], d[1], a[0], a[1]);
  const o4 = orient(c[0], c[1], d[0], d[1], b[0], b[1]);
  return o1 * o2 < 0 && o3 * o4 < 0;
}

function isSelfIntersecting(pts) {
  const n = pts.length;
  for (let i = 0; i < n; i += 1) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    for (let j = i + 1; j < n; j += 1) {
      if (j === i || j === (i + 1) % n || i === (j + 1) % n) continue;
      if (segmentsIntersectProper(a, b, pts[j], pts[(j + 1) % n])) return true;
    }
  }
  return false;
}

function samePt(a, b) {
  return Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
}

function sameNum(a, b) {
  return Math.abs(a - b) < 1e-9;
}

function rectCorners(pts) {
  const [a, c] = pts;
  return sortAroundCentroid([a, [a[0], c[1]], c, [c[0], a[1]]]);
}

function norm(v) {
  const m = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / m, v[1] / m];
}

function angleLabelPos(a, b, c) {
  const u1 = norm([a[0] - b[0], a[1] - b[1]]);
  const u2 = norm([c[0] - b[0], c[1] - b[1]]);
  const d = [u1[0] + u2[0], u1[1] + u2[1]];
  const m = Math.hypot(d[0], d[1]) || 1;
  return [b[0] + (d[0] / m) * 0.45, b[1] + (d[1] / m) * 0.45];
}

function validPt(p) {
  return Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]);
}

function letterFor(shapeIndex, pointIndex) {
  return String.fromCharCode(65 + ((shapeIndex + pointIndex) % 26));
}

function validForKind(kind, pts) {
  if (kind === 'point') return pts.length >= 1;
  if (kind === 'segment' || kind === 'line') return pts.length >= 2;
  if (kind === 'circle') return pts.length >= 2;
  if (pts.length < 3) return false;
  if (areaPolygon(pts) < 1e-9) return false;
  if (kind === 'polygon' && isSelfIntersecting(pts)) return false;
  return true;
}

function shapeMetrics(shape) {
  const kind = shape.kind || 'polygon';
  const pts = (shape.points || []).filter(validPt);
  const live = kind === 'rectangle' && pts.length === 2 ? rectCorners(pts) : pts;
  const valid = validForKind(kind, live);
  const rows = [];
  let type = '';
  if (kind === 'point') {
    if (pts[0]) rows.push({ label: 'Coordinates', value: `(${fmt(pts[0][0])}, ${fmt(pts[0][1])})` });
  } else if (kind === 'segment' && pts.length >= 2) {
    const [a, b] = pts;
    const m = slope(a, b);
    rows.push({ label: 'Length', value: fmt(dist(a, b)) });
    rows.push({ label: 'Midpoint', value: `(${fmt(midpoint(a, b)[0])}, ${fmt(midpoint(a, b)[1])})` });
    rows.push({ label: 'Slope', value: m === null ? 'Vertical' : fmt(m) });
    rows.push({ label: 'Equation', value: lineEquation(a, b) });
  } else if (kind === 'line' && pts.length >= 2) {
    const [a, b] = pts;
    const m = slope(a, b);
    rows.push({ label: 'Slope', value: m === null ? 'Vertical' : fmt(m) });
    rows.push({ label: 'Equation', value: lineEquation(a, b) });
  } else if (kind === 'circle' && pts.length >= 2) {
    const rad = dist(pts[0], pts[1]);
    rows.push({ label: 'Centre', value: `(${fmt(pts[0][0])}, ${fmt(pts[0][1])})` });
    rows.push({ label: 'Radius', value: fmt(rad) });
    rows.push({ label: 'Diameter', value: fmt(rad * 2) });
    rows.push({ label: 'Circumference', value: fmt(2 * Math.PI * rad) });
    rows.push({ label: 'Area', value: fmt(Math.PI * rad * rad) });
  } else if (kind === 'triangle' && live.length >= 3) {
    const tri = classifyTriangle(live);
    type = triLabel(tri);
    rows.push({ label: 'Side AB', value: fmt(tri.sides[0]) });
    rows.push({ label: 'Side BC', value: fmt(tri.sides[1]) });
    rows.push({ label: 'Side CA', value: fmt(tri.sides[2]) });
    rows.push({ label: 'Perimeter', value: fmt(tri.perimeter) });
    rows.push({ label: 'Area', value: fmt(tri.area) });
    rows.push({ label: '∠A', value: `${fmt(tri.angles[0])}°` });
    rows.push({ label: '∠B', value: `${fmt(tri.angles[1])}°` });
    rows.push({ label: '∠C', value: `${fmt(tri.angles[2])}°` });
  } else if (kind === 'rectangle' && live.length >= 4) {
    const corners = sortAroundCentroid(live);
    const [a, , c] = corners;
    const w = Math.abs(a[0] - c[0]);
    const h = Math.abs(a[1] - c[1]);
    type = 'Rectangle';
    rows.push({ label: 'Width', value: fmt(w) });
    rows.push({ label: 'Height', value: fmt(h) });
    rows.push({ label: 'Perimeter', value: fmt(2 * (w + h)) });
    rows.push({ label: 'Area', value: fmt(w * h) });
    rows.push({ label: 'Diagonal', value: fmt(Math.hypot(w, h)) });
  } else if (live.length >= 3) {
    live.forEach((p, i) => {
      rows.push({ label: `Side ${i + 1}`, value: fmt(dist(p, live[(i + 1) % live.length])) });
    });
    rows.push({ label: 'Perimeter', value: fmt(perimeter(live)) });
    rows.push({ label: 'Area', value: fmt(areaPolygon(live)) });
    if (live.length === 4) {
      type = classifyQuad(live);
      rows.push({ label: 'Detected', value: type });
      const [a, b, c, d] = live;
      rows.push({ label: 'Diagonal AC', value: fmt(dist(a, c)) });
      rows.push({ label: 'Diagonal BD', value: fmt(dist(b, d)) });
    }
  }
  return { type, rows, valid };
}

function summaryFor(shape, pts) {
  const kind = shape.kind || 'polygon';
  if (kind === 'circle') {
    const r = dist(pts[0], pts[1]);
    return `r ${fmt(r)} · C ${fmt(2 * Math.PI * r)}`;
  }
  if (kind === 'segment') return `Length ${fmt(dist(pts[0], pts[1]))}`;
  if (kind === 'line') {
    const m = slope(pts[0], pts[1]);
    return m === null ? 'Vertical' : `Slope ${fmt(m)}`;
  }
  if (kind === 'triangle') {
    const tri = classifyTriangle(pts);
    return `P ${fmt(tri.perimeter)} · A ${fmt(tri.area)} · ${triLabel(tri)}`;
  }
  if (kind === 'rectangle' && pts.length >= 4) {
    const corners = sortAroundCentroid(pts);
    const w = Math.abs(corners[0][0] - corners[2][0]);
    const h = Math.abs(corners[0][1] - corners[2][1]);
    return `P ${fmt(2 * (w + h))} · A ${fmt(w * h)} · Diagonal ${fmt(Math.hypot(w, h))}`;
  }
  if (pts.length === 4) return `P ${fmt(perimeter(pts))} · A ${fmt(areaPolygon(pts))} · ${classifyQuad(pts)}`;
  return `P ${fmt(perimeter(pts))} · A ${fmt(areaPolygon(pts))}`;
}

function shapeCenterFor(shape, live) {
  const kind = shape.kind || 'polygon';
  if (kind === 'circle') return [live[0][0], live[0][1] + 0.5];
  if (kind === 'segment' || kind === 'line') return midpoint(live[0], live[1]);
  const c = centroid(live);
  return [c[0], c[1] + 0.35];
}

function detectInvalid(g) {
  const out = [];
  (g.shapes || []).forEach((s, i) => {
    if (!s || !s.id) {
      out.push(`Shape ${i + 1} is missing an id.`);
      return;
    }
    const pts = s.points;
    if (!Array.isArray(pts) || pts.length === 0) {
      out.push(`“${s.label || s.id}” has no points.`);
    } else if (pts.some((p) => !validPt(p))) {
      out.push(`“${s.label || s.id}” contains a malformed coordinate.`);
    }
  });
  return out;
}

export default function GeometryMaterial({ value, onChange, boardId }) {
  const { showToast } = useToast();
  const defaultGeo = useMemo(() => defaultGeometry(), []);
  const geo = value || defaultGeo;
  const shapes = geo.shapes || [];

  const xMin = num(geo.xMin, -10);
  const xMax = num(geo.xMax, 10);
  const yMin = num(geo.yMin, -10);
  const yMax = num(geo.yMax, 10);

  const boardRef = useRef(null);
  const elRef = useRef(null);
  const geoRef = useRef(geo);
  const onChangeRef = useRef(onChange);
  const toolRef = useRef('point');
  const snapRef = useRef(num(geo.snap, 0.5));
  const pendingRef = useRef([]);
  const pendingMarkersRef = useRef([]);
  const previewRef = useRef({ pt: null, corners: [], line: null, circle: null, polygon: null, text: null, ids: new Set() });
  const handlesRef = useRef({});
  const draggingRef = useRef(false);
  const historyRef = useRef({ past: [], future: [] });
  const lastValueRef = useRef(geo);
  const ourChangeRef = useRef(false);
  const selectedRef = useRef(null);
  const lastDownRef = useRef({ t: 0, x: 0, y: 0 });

  const [viewVersion, setViewVersion] = useState(0);
  const [tool, setTool] = useState('point');
  const [snap, setSnap] = useState(snapRef.current);
  const [pending, setPending] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedTick, setSavedTick] = useState(0);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (value !== lastValueRef.current) {
      if (!ourChangeRef.current) {
        historyRef.current = { past: [], future: [] };
      }
      ourChangeRef.current = false;
      lastValueRef.current = value;
      geoRef.current = value || defaultGeo;
    }
  }, [value, defaultGeo]);

  useEffect(() => {
    const s = num(geo.snap, 0.5);
    if (snapRef.current !== s) {
      snapRef.current = s;
      setSnap(s);
    }
  }, [geo.snap]);

  useEffect(() => {
    const s = num(geo.snap, 0.5);
    snapRef.current = s;
    setSnap(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId]);

  const commit = useCallback((next) => {
    const prev = geoRef.current;
    historyRef.current.past.push(prev);
    historyRef.current.future = [];
    geoRef.current = next;
    ourChangeRef.current = true;
    onChangeRef.current(next);
  }, []);

  const snapVal = useCallback(
    (v) => {
      const s = snapRef.current;
      if (!s || !Number.isFinite(s) || s <= 0) return Math.round(v * 100) / 100;
      return Math.round(v / s) * s;
    },
    [],
  );

  const clearPreview = useCallback(() => {
    const board = boardRef.current;
    const pv = previewRef.current;
    if (board) {
      if (pv.pt) { try { board.removeObject(pv.pt); } catch { /* noop */ } }
      pv.corners.forEach((o) => { try { board.removeObject(o); } catch { /* noop */ } });
      ['line', 'circle', 'polygon', 'text'].forEach((k) => {
        if (pv[k]) { try { board.removeObject(pv[k]); } catch { /* noop */ } }
      });
    }
    previewRef.current = { pt: null, corners: [], line: null, circle: null, polygon: null, text: null, ids: new Set() };
  }, []);

  const syncPendingMarkers = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const target = pendingRef.current;
    const existing = pendingMarkersRef.current;
    while (existing.length > target.length) {
      const obj = existing.pop();
      if (obj) { try { board.removeObject(obj); } catch { /* noop */ } }
    }
    for (let i = 0; i < target.length; i += 1) {
      if (existing[i]) {
        try { existing[i].setPosition(JXG.COORDS_BY_USER, target[i]); } catch { /* noop */ }
      } else {
        try {
          existing[i] = board.create('point', target[i], {
            size: 3,
            color: '#94a3b8',
            face: 'circle',
            fixed: true,
            withLabel: false,
          });
        } catch {
          existing[i] = null;
        }
      }
    }
  }, []);

  const addShape = useCallback(
    (kind, coords, labelOverride) => {
      const cur = geoRef.current;
      const list = cur.shapes || [];
      if ((kind === 'triangle' || kind === 'polygon') && coords.length >= 3 && areaPolygon(coords) < 1e-9) {
        showToast('Shape is degenerate — the points are collinear.', 'error');
        return;
      }
      const finalCoords = kind === 'polygon' && coords.length >= 3 ? sortAroundCentroid(coords) : coords;
      const baseLabel = labelOverride || KIND_LABELS[kind] || kind;
      const count = list.filter((s) => (s.label || '').startsWith(baseLabel)).length + 1;
      const shape = {
        id: nextUid('sh'),
        kind,
        label: `${baseLabel} ${count}`,
        color: SHAPE_COLORS[list.length % SHAPE_COLORS.length],
        points: finalCoords,
      };
      commit({ ...cur, shapes: [...list, shape] });
      selectedRef.current = shape.id;
      setSelectedId(shape.id);
    },
    [commit, showToast],
  );

  const updateShape = useCallback(
    (id, patch) => {
      const cur = geoRef.current;
      commit({
        ...cur,
        shapes: (cur.shapes || []).map((s) => (s.id === id ? { ...s, ...patch } : s)),
      });
    },
    [commit],
  );

  const updateShapePoint = useCallback(
    (id, pointIndex, coords) => {
      const cur = geoRef.current;
      const rx = snapVal(coords[0]);
      const ry = snapVal(coords[1]);
      (window.__draglog = window.__draglog || []).push(['usp', id, pointIndex, [rx, ry]]);
      let changed = false;
      const nextShapes = (cur.shapes || []).map((s) => {
        if (s.id !== id) return s;
        const nextPoints = s.points.map((p, i) => {
          if (i !== pointIndex) return p;
          if (p[0] === rx && p[1] === ry) return p;
          changed = true;
          return [rx, ry];
        });
        return { ...s, points: nextPoints };
      });
      (window.__draglog = window.__draglog || []).push(changed ? ['committed', id, pointIndex, [rx, ry]] : ['noop', id, pointIndex, [rx, ry]]);
      if (!changed) return;
      commit({ ...cur, shapes: nextShapes });
    },
    [commit, snapVal],
  );

  const removeShape = useCallback(
    (id) => {
      const cur = geoRef.current;
      commit({ ...cur, shapes: (cur.shapes || []).filter((s) => s.id !== id) });
      if (selectedRef.current === id) {
        selectedRef.current = null;
        setSelectedId(null);
      }
    },
    [commit],
  );

  const duplicateShape = useCallback(
    (id) => {
      const cur = geoRef.current;
      const list = cur.shapes || [];
      const src = list.find((s) => s.id === id);
      if (!src) return;
      const idx = list.findIndex((s) => s.id === id);
      const copy = { ...src, id: nextUid('sh'), label: `${src.label} copy`, points: src.points.map((p) => [...p]) };
      const next = [...list.slice(0, idx + 1), copy, ...list.slice(idx + 1)];
      commit({ ...cur, shapes: next });
      selectedRef.current = copy.id;
      setSelectedId(copy.id);
    },
    [commit],
  );

  const cancelBuild = useCallback(() => {
    pendingRef.current = [];
    setPending([]);
    syncPendingMarkers();
    clearPreview();
  }, [syncPendingMarkers, clearPreview]);

  const finishPolygon = useCallback(() => {
    const p = pendingRef.current;
    if (p.length < 3) {
      showToast('A polygon needs at least 3 vertices.', 'error');
      return;
    }
    const sorted = sortAroundCentroid(p);
    if (areaPolygon(sorted) < 1e-9) {
      showToast('The points are collinear — no polygon formed.', 'error');
      return;
    }
    addShape('polygon', sorted);
    pendingRef.current = [];
    setPending([]);
    syncPendingMarkers();
    clearPreview();
  }, [addShape, syncPendingMarkers, clearPreview, showToast]);

  const finishAuto = useCallback(() => {
    const p = pendingRef.current;
    if (p.length === 3) {
      const tri = classifyTriangle(p);
      if (tri.area < 1e-9) {
        showToast('The three points are collinear — no triangle formed.', 'error');
        return;
      }
      addShape('triangle', p, triLabel(tri));
    } else if (p.length === 4) {
      const sorted = sortAroundCentroid(p);
      if (areaPolygon(sorted) < 1e-9) {
        showToast('The points are collinear — no quadrilateral formed.', 'error');
        return;
      }
      addShape('polygon', sorted, classifyQuad(sorted));
    } else {
      showToast('Place at least 3 points before detecting a shape.', 'error');
      return;
    }
    pendingRef.current = [];
    setPending([]);
    syncPendingMarkers();
    clearPreview();
  }, [addShape, syncPendingMarkers, clearPreview, showToast]);

  const finishCurrent = useCallback(() => {
    const t = toolRef.current;
    if (t === 'polygon') finishPolygon();
    else if (t === 'auto') finishAuto();
  }, [finishPolygon, finishAuto]);

  const undo = useCallback(() => {
    const h = historyRef.current;
    if (!h.past.length) return;
    const prev = h.past.pop();
    h.future.push(geoRef.current);
    geoRef.current = prev;
    ourChangeRef.current = true;
    onChangeRef.current(prev);
    if (selectedRef.current && !(prev.shapes || []).some((s) => s.id === selectedRef.current)) {
      selectedRef.current = null;
      setSelectedId(null);
    }
  }, []);

  const redo = useCallback(() => {
    const h = historyRef.current;
    if (!h.future.length) return;
    const next = h.future.pop();
    h.past.push(geoRef.current);
    geoRef.current = next;
    ourChangeRef.current = true;
    onChangeRef.current(next);
    if (selectedRef.current && !(next.shapes || []).some((s) => s.id === selectedRef.current)) {
      selectedRef.current = null;
      setSelectedId(null);
    }
  }, []);

  const hasPlacedPointUnder = useCallback(
    (board, evt) => {
      try {
        const pv = previewRef.current;
        const under = board.getAllObjectsUnderMouse(evt);
        return under.some((o) => o && o.visible !== false && !pv.ids.has(o.id) && o.elType === 'point');
      } catch {
        return false;
      }
    },
    [],
  );

  const updatePreview = useCallback(
    (rawX, rawY) => {
      const board = boardRef.current;
      if (!board) return;
      const pv = previewRef.current;
      const toolNow = toolRef.current;
      const pendingNow = pendingRef.current;
      const markers = pendingMarkersRef.current;
      const x = snapVal(rawX);
      const y = snapVal(rawY);

      ['line', 'circle', 'polygon'].forEach((k) => {
        if (pv[k]) { try { board.removeObject(pv[k]); } catch { /* noop */ } pv[k] = null; }
      });

      const showText = (px, py, str) => {
        if (pv.text) {
          try {
            pv.text.setPosition(JXG.COORDS_BY_USER, [px, py]);
            pv.text.setText(str);
            pv.text.setAttribute({ visible: true });
          } catch { /* noop */ }
        } else {
          try {
            pv.text = board.create('text', [px, py, str], { fontSize: 12, color: '#64748b', display: 'internal' });
            pv.ids.add(pv.text.id);
          } catch { /* noop */ }
        }
      };
      const hideText = () => { if (pv.text) try { pv.text.setAttribute({ visible: false }); } catch { /* noop */ } };

      const ensurePt = () => {
        if (!pv.pt) {
          try {
            pv.pt = board.create('point', [x, y], { size: 3, color: '#94a3b8', face: 'circle', fixed: true, withLabel: false });
            pv.ids.add(pv.pt.id);
          } catch { return null; }
        }
        try {
          pv.pt.setPosition(JXG.COORDS_BY_USER, [x, y]);
          pv.pt.setAttribute({ visible: true });
        } catch { /* noop */ }
        return pv.pt;
      };
      const hidePt = () => { if (pv.pt) try { pv.pt.setAttribute({ visible: false }); } catch { /* noop */ } };

      const ensureCorners = (n) => {
        while (pv.corners.length < n) {
          try {
            const o = board.create('point', [0, 0], { size: 2, color: '#94a3b8', face: 'circle', fixed: true, withLabel: false });
            pv.ids.add(o.id);
            pv.corners.push(o);
          } catch { break; }
        }
        pv.corners.forEach((o, i) => {
          try { o.setAttribute({ visible: i < n }); } catch { /* noop */ }
        });
        return pv.corners;
      };

      if (toolNow === 'point') {
        ensurePt();
        showText(x, y, `(${fmt(x)}, ${fmt(y)})`);
        return;
      }

      if (!pendingNow.length) {
        ensurePt();
        showText(x, y, `(${fmt(x)}, ${fmt(y)})`);
        return;
      }

      ensurePt();

      if (toolNow === 'segment' || toolNow === 'line') {
        const last = markers[pendingNow.length - 1];
        if (!last) return;
        const kind = toolNow === 'segment' ? 'segment' : 'line';
        pv.line = board.create(kind, [last, pv.pt], PREVIEW_STROKE);
        const a = pendingNow[pendingNow.length - 1];
        if (toolNow === 'segment') {
          showText(midpoint(a, [x, y])[0], midpoint(a, [x, y])[1], `Length ${fmt(dist(a, [x, y]))}`);
        } else {
          const m = slope(a, [x, y]);
          showText(midpoint(a, [x, y])[0], midpoint(a, [x, y])[1], m === null ? 'Vertical' : `Slope ${fmt(m)}`);
        }
        return;
      }

      if (toolNow === 'circle') {
        const center = markers[0];
        if (!center) return;
        pv.circle = board.create('circle', [center, pv.pt], PREVIEW_STROKE);
        const c = pendingNow[0];
        showText(c[0], y, `r = ${fmt(dist(c, [x, y]))}`);
        return;
      }

      if (toolNow === 'triangle') {
        if (pendingNow.length >= 2) {
          const verts = [...markers.slice(0, pendingNow.length), pv.pt];
          pv.polygon = board.create('polygon', verts, PREVIEW_STROKE);
          const all = [...pendingNow, [x, y]];
          const tri = classifyTriangle(all);
          showText(centroid(all)[0], centroid(all)[1], `P ${fmt(tri.perimeter)} · A ${fmt(tri.area)}`);
        } else {
          pv.line = board.create('segment', [markers[0], pv.pt], PREVIEW_STROKE);
          showText(x, y, `(${fmt(x)}, ${fmt(y)})`);
        }
        return;
      }

      if (toolNow === 'rectangle') {
        const [ax, ay] = pendingNow[0];
        const corners = ensureCorners(3);
        corners[0].setPosition(JXG.COORDS_BY_USER, [ax, y]);
        corners[1].setPosition(JXG.COORDS_BY_USER, [x, y]);
        corners[2].setPosition(JXG.COORDS_BY_USER, [x, ay]);
        hidePt();
        pv.polygon = board.create('polygon', [markers[0], corners[0], corners[1], corners[2]], PREVIEW_STROKE);
        showText((ax + x) / 2, (ay + y) / 2, `${fmt(Math.abs(x - ax))} × ${fmt(Math.abs(y - ay))}`);
        return;
      }

      if (toolNow === 'polygon') {
        if (pendingNow.length >= 2) {
          const verts = [...markers.slice(0, pendingNow.length), pv.pt];
          pv.polygon = board.create('polygon', verts, PREVIEW_STROKE);
          showText(x, y, `${pendingNow.length + 1} vertices · click the first point, double-click, or press Enter to finish`);
        } else {
          pv.line = board.create('segment', [markers[0], pv.pt], PREVIEW_STROKE);
          showText(x, y, `(${fmt(x)}, ${fmt(y)})`);
        }
        return;
      }

      if (toolNow === 'auto') {
        if (pendingNow.length >= 2) {
          const verts = [...markers.slice(0, pendingNow.length), pv.pt];
          pv.polygon = board.create('polygon', verts, PREVIEW_STROKE);
          const all = [...pendingNow, [x, y]];
          const tri = classifyTriangle(all);
          showText(centroid(all)[0], centroid(all)[1], `Detected: ${triLabel(tri)}`);
        } else {
          pv.line = board.create('segment', [markers[0], pv.pt], PREVIEW_STROKE);
          showText(x, y, `(${fmt(x)}, ${fmt(y)})`);
        }
        return;
      }
      hideText();
    },
    [snapVal],
  );

  const handleDown = useCallback(
    (evt) => {
      const board = boardRef.current;
      if (!board) return;
      const toolNow = toolRef.current;
      if (!toolNow) return;
      let c;
      try {
        c = board.getUsrCoordsOfMouse(evt);
      } catch {
        return;
      }
      const point = [snapVal(c[0]), snapVal(c[1])];
      if (!Number.isFinite(point[0]) || !Number.isFinite(point[1])) return;

      const p = pendingRef.current;

      if (toolNow === 'point') {
        if (hasPlacedPointUnder(board, evt)) return;
        addShape('point', [point]);
        clearPreview();
        return;
      }

      if (toolNow === 'polygon' && p.length >= 3 && dist(point, p[0]) <= Math.max(0.3, snapRef.current)) {
        finishPolygon();
        return;
      }

      if (hasPlacedPointUnder(board, evt)) return;

      const now = Date.now();
      if (toolNow === 'polygon' && p.length >= 3) {
        const ld = lastDownRef.current;
        if (now - ld.t < 350 && Math.abs(point[0] - ld.x) < 0.3 && Math.abs(point[1] - ld.y) < 0.3) {
          finishPolygon();
          return;
        }
      }
      lastDownRef.current = { t: now, x: point[0], y: point[1] };

      const pendingNow = [...p, point];
      pendingRef.current = pendingNow;
      setPending(pendingNow);
      syncPendingMarkers();

      const finishAndReset = (kind, coords, label) => {
        addShape(kind, coords, label);
        pendingRef.current = [];
        setPending([]);
        syncPendingMarkers();
        clearPreview();
      };

      const failReset = (message) => {
        showToast(message, 'error');
        pendingRef.current = [];
        setPending([]);
        syncPendingMarkers();
        clearPreview();
      };

      if (toolNow === 'segment' || toolNow === 'line' || toolNow === 'circle') {
        if (pendingNow.length >= 2) finishAndReset(toolNow, pendingNow);
      } else if (toolNow === 'rectangle') {
        if (pendingNow.length >= 2) {
          const [a, b] = pendingNow;
          if (Math.abs(a[0] - b[0]) < 1e-9 || Math.abs(a[1] - b[1]) < 1e-9) {
            failReset('Rectangle needs two distinct opposite corners.');
            return;
          }
          finishAndReset('rectangle', pendingNow);
        }
      } else if (toolNow === 'triangle') {
        if (pendingNow.length >= 3) {
          const tri = classifyTriangle(pendingNow);
          if (tri.area < 1e-9) {
            failReset('The three points are collinear — no triangle formed.');
            return;
          }
          finishAndReset('triangle', pendingNow, triLabel(tri));
        }
      } else if (toolNow === 'auto') {
        if (pendingNow.length === 3) {
          const tri = classifyTriangle(pendingNow);
          if (tri.area < 1e-9) {
            failReset('The three points are collinear — no triangle formed.');
            return;
          }
          finishAndReset('triangle', pendingNow, triLabel(tri));
          showToast('Triangle detected and added.', 'success');
        } else if (pendingNow.length === 4) {
          const sorted = sortAroundCentroid(pendingNow);
          if (areaPolygon(sorted) < 1e-9) {
            failReset('The points are collinear — no quadrilateral formed.');
            return;
          }
          finishAndReset('polygon', sorted, classifyQuad(sorted));
          showToast(`${classifyQuad(sorted)} detected and added.`, 'success');
        }
      }
    },
    [hasPlacedPointUnder, snapVal, addShape, syncPendingMarkers, clearPreview, finishPolygon, showToast],
  );

  const handleMove = useCallback(
    (evt) => {
      const board = boardRef.current;
      if (!board) return;
      if (draggingRef.current) return;
      let c;
      try {
        c = board.getUsrCoordsOfMouse(evt);
      } catch {
        return;
      }
      if (!Number.isFinite(c[0]) || !Number.isFinite(c[1])) return;
      updatePreview(c[0], c[1]);
    },
    [updatePreview],
  );

  const handleUp = useCallback(() => {
    draggingRef.current = false;
  }, []);

  const refreshHandleTexts = useCallback((shapeId) => {
    const board = boardRef.current;
    const handle = handlesRef.current[shapeId];
    if (!board || !handle) return;
    const g = geoRef.current;
    const shape = (g.shapes || []).find((s) => s.id === shapeId);
    if (!shape) return;
    const kind = shape.kind || 'polygon';
    let live = handle.points.map((o) => [o.X(), o.Y()]).filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
    if (kind === 'rectangle' && live.length === 2) live = rectCorners(live);
    const valid = validForKind(kind, live);
    handle.texts.forEach((t) => {
      try {
        if (t.kind === 'coord') {
          const obj = handle.points[t.i];
          if (!obj) return;
          const px = obj.X();
          const py = obj.Y();
          if (!g.showCoordinates) {
            t.obj.setAttribute({ visible: false });
            return;
          }
          t.obj.setPosition(JXG.COORDS_BY_USER, [px + 0.15, py + 0.22]);
          t.obj.setText(`(${fmt(px)}, ${fmt(py)})`);
          t.obj.setAttribute({ visible: true });
          return;
        }
        if (!valid) {
          if (t.kind === 'meas') {
            t.obj.setPosition(JXG.COORDS_BY_USER, shapeCenterFor(shape, live));
            t.obj.setText(INVALID_MESSAGE);
            t.obj.setAttribute({ visible: true });
          } else {
            t.obj.setAttribute({ visible: false });
          }
          return;
        }
        if (t.kind === 'seg') {
          const a = live[0];
          const b = live[1];
          t.obj.setPosition(JXG.COORDS_BY_USER, midpoint(a, b));
          t.obj.setText(`Length ${fmt(dist(a, b))}`);
          t.obj.setAttribute({ visible: true });
        } else if (t.kind === 'lineinfo') {
          const a = live[0];
          const b = live[1];
          const m = slope(a, b);
          t.obj.setPosition(JXG.COORDS_BY_USER, midpoint(a, b));
          t.obj.setText(m === null ? 'Vertical' : `Slope ${fmt(m)}`);
          t.obj.setAttribute({ visible: true });
        } else if (t.kind === 'side') {
          const a = live[t.edge[0]];
          const b = live[t.edge[1]];
          if (!a || !b) return;
          t.obj.setPosition(JXG.COORDS_BY_USER, midpoint(a, b));
          t.obj.setText(`Side ${t.label}: ${fmt(dist(a, b))}`);
          t.obj.setAttribute({ visible: true });
        } else if (t.kind === 'angle') {
          const n = live.length;
          const a = live[(t.i + n - 1) % n];
          const b = live[t.i];
          const c = live[(t.i + 1) % n];
          t.obj.setPosition(JXG.COORDS_BY_USER, angleLabelPos(a, b, c));
          t.obj.setText(`∠${t.label} ${fmt(angleAt(a, b, c))}°`);
          t.obj.setAttribute({ visible: true });
        } else if (t.kind === 'meas') {
          t.obj.setPosition(JXG.COORDS_BY_USER, shapeCenterFor(shape, live));
          t.obj.setText(summaryFor(shape, live));
          t.obj.setAttribute({ visible: true });
        }
      } catch { /* noop */ }
    });
  }, []);

  const buildHandle = useCallback(
    (board, shape, shapeIndex, opts) => {
      const { labelsOn, coordsOn, measureOn } = opts;
      const color = shape.color || SHAPE_COLORS[0];
      const kind = shape.kind || 'polygon';
      const pts = (shape.points || []).filter(validPt);
      const texts = [];
      const extras = [];

      const makeText = (str, anchorY) =>
        board.create('text', [0, 0, str], {
          fontSize: 11,
          color: '#475569',
          display: 'internal',
          ...(anchorY ? { anchorY: 'top' } : {}),
        });

      const makePoint = (coords, i) => {
        const name = labelsOn ? letterFor(shapeIndex, i) : '';
        const obj = board.create('point', coords, {
          size: 4,
          color,
          name,
          face: 'circle',
          withLabel: !!name,
          fixed: false,
        });
        obj.on('down', () => {
          draggingRef.current = true;
        });
        obj.on('drag', () => {
          if (draggingRef.current) {
            (window.__draglog = window.__draglog || []).push(['drag', shape.id, i, [obj.X(), obj.Y()]]);
            refreshHandleTexts(shape.id);
          }
        });
        obj.on('up', () => {
          draggingRef.current = false;
          const live = [obj.X(), obj.Y()];
          if (!Number.isFinite(live[0]) || !Number.isFinite(live[1])) return;
          (window.__draglog = window.__draglog || []).push(['up', shape.id, i, live]);
          updateShapePoint(shape.id, i, live);
          refreshHandleTexts(shape.id);
        });
        return obj;
      };

      let element = null;
      let points = [];

      if (kind === 'point') {
        if (!pts.length) return { points, element, texts, extras };
        const obj = board.create('point', pts[0], {
          size: 5,
          color,
          name: labelsOn ? shape.label || 'P' : '',
          face: 'circle',
          withLabel: labelsOn && !!shape.label,
          fixed: false,
        });
        obj.on('down', () => {
          draggingRef.current = true;
        });
        obj.on('drag', () => {
          if (draggingRef.current) refreshHandleTexts(shape.id);
        });
        obj.on('up', () => {
          draggingRef.current = false;
          const live = [obj.X(), obj.Y()];
          if (!Number.isFinite(live[0]) || !Number.isFinite(live[1])) return;
          updateShapePoint(shape.id, 0, live);
          refreshHandleTexts(shape.id);
        });
        points = [obj];
        if (coordsOn) {
          texts.push({ obj: makeText(''), kind: 'coord', i: 0 });
        }
        return { points, element, texts, extras };
      }

      if (pts.length < 2) return { points, element, texts, extras };

      points = pts.map((c, i) => makePoint(c, i));

      if (kind === 'segment') {
        element = board.create('segment', [points[0], points[1]], { strokeColor: color, strokeWidth: 2.5 });
      } else if (kind === 'line') {
        element = board.create('line', [points[0], points[1]], { strokeColor: color, strokeWidth: 2.5 });
      } else if (kind === 'circle') {
        element = board.create('circle', [points[0], points[1]], {
          strokeColor: color,
          strokeWidth: 2.5,
          fillColor: color,
          fillOpacity: 0.08,
        });
      } else {
        let vertexObjs;
        if (kind === 'rectangle' && pts.length === 2) {
          const [a, c] = [pts[0], pts[1]];
          const ordered = sortAroundCentroid([a, [a[0], c[1]], c, [c[0], a[1]]]);
          vertexObjs = ordered.map((corner) => {
            if (samePt(corner, a)) return points[0];
            if (samePt(corner, c)) return points[1];
            const xObj = sameNum(corner[0], a[0]) ? points[0] : points[1];
            const yObj = sameNum(corner[1], a[1]) ? points[0] : points[1];
            const hidden = board.create('point', [() => xObj.X(), () => yObj.Y()], {
              size: 2,
              visible: false,
              fixed: true,
              withLabel: false,
            });
            extras.push(hidden);
            return hidden;
          });
        } else {
          vertexObjs = points;
        }
        element = board.create('polygon', vertexObjs, {
          strokeColor: color,
          strokeWidth: 2.5,
          fillColor: color,
          fillOpacity: 0.12,
          highlightFillOpacity: 0.18,
        });
      }

      if (coordsOn) {
        pts.forEach((c, i) => {
          texts.push({ obj: makeText(''), kind: 'coord', i });
        });
      }

      if (measureOn && kind !== 'point') {
        const live = kind === 'rectangle' && pts.length === 2 ? rectCorners(pts) : pts;
        const n = live.length;
        if (kind === 'segment') {
          texts.push({ obj: makeText(''), kind: 'seg' });
        } else if (kind === 'line') {
          texts.push({ obj: makeText(''), kind: 'lineinfo' });
        } else if (kind === 'circle') {
          texts.push({ obj: makeText(''), kind: 'meas' });
        } else if (n >= 3) {
          for (let i = 0; i < n; i += 1) {
            texts.push({ obj: makeText(''), kind: 'side', edge: [i, (i + 1) % n], label: letterFor(shapeIndex, i) });
          }
          if (kind === 'triangle' || (kind === 'polygon' && n === 4)) {
            for (let i = 0; i < n; i += 1) {
              texts.push({ obj: makeText(''), kind: 'angle', i, label: letterFor(shapeIndex, i) });
            }
          }
          texts.push({ obj: makeText('', true), kind: 'meas' });
        }
      }

      return { points, element, texts, extras };
    },
    [updateShapePoint, refreshHandleTexts],
  );

  const handleInit = useCallback(
    (board, el) => {
      boardRef.current = board;
      elRef.current = el;
      handlesRef.current = {};
      pendingMarkersRef.current = [];
      draggingRef.current = false;
      previewRef.current = { pt: null, corners: [], line: null, circle: null, polygon: null, text: null, ids: new Set() };

      board.on('down', handleDown);
      board.on('move', handleMove);
      board.on('up', handleUp);

      if (pendingRef.current.length) syncPendingMarkers();

      setViewVersion((v) => v + 1);

      return () => {
        try {
          board.off('down', handleDown);
          board.off('move', handleMove);
          board.off('up', handleUp);
        } catch { /* noop */ }
        clearPreview();
        boardRef.current = null;
        elRef.current = null;
        pendingMarkersRef.current = [];
      };
    },
    [handleDown, handleMove, handleUp, syncPendingMarkers, clearPreview],
  );

  const initOptions = useMemo(
    () => ({
      boundingbox: [xMin, yMax, xMax, yMin],
      axis: geo.showAxes !== false,
      grid: geo.showGrid !== false,
      keepAspectRatio: true,
      showNavigation: false,
      showCopyright: false,
      pan: { enabled: false },
      zoom: { enabled: false },
    }),
    [xMin, xMax, yMin, yMax, geo.showAxes, geo.showGrid],
  );

  const structuralKey = useMemo(
    () =>
      JSON.stringify({
        shapes: (geo.shapes || []).map((s) => [s.id, s.kind, s.visible === false ? 0 : 1, s.color || '', s.label || '']),
        flags: [!!geo.showLabels, !!geo.showCoordinates, geo.showMeasurements !== false],
      }),
    [geo.shapes, geo.showLabels, geo.showCoordinates, geo.showMeasurements],
  );

  const removeAllHandles = useCallback(
    (board) => {
      Object.keys(handlesRef.current).forEach((id) => {
        const h = handlesRef.current[id];
        if (!h) return;
        (h.points || [])
          .concat(h.extras || [], h.element ? [h.element] : [], (h.texts || []).map((t) => t.obj))
          .forEach((o) => {
            if (o) { try { board.removeObject(o); } catch { /* noop */ } }
          });
      });
      handlesRef.current = {};
    },
    [],
  );

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return undefined;
    removeAllHandles(board);

    const g = geoRef.current;
    const labelsOn = !!g.showLabels;
    const coordsOn = !!g.showCoordinates;
    const measureOn = g.showMeasurements !== false;
    const list = g.shapes || [];
    list.forEach((shape, si) => {
      if (shape.visible === false) return;
      try {
        handlesRef.current[shape.id] = buildHandle(board, shape, si, { labelsOn, coordsOn, measureOn });
      } catch { /* noop */ }
    });
    list.forEach((shape) => {
      if (shape.visible === false) return;
      try { refreshHandleTexts(shape.id); } catch { /* noop */ }
    });

    return () => removeAllHandles(board);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, structuralKey, viewVersion]);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const g = geoRef.current;
    (g.shapes || []).forEach((s) => {
      const h = handlesRef.current[s.id];
      if (!h || !h.points.length) return;
      (s.points || []).forEach((c, i) => {
        const obj = h.points[i];
        if (!obj) return;
        if (Math.abs(obj.X() - c[0]) > 1e-9 || Math.abs(obj.Y() - c[1]) > 1e-9) {
          (window.__draglog = window.__draglog || []).push(['sync-reset', s.id, i, c, [obj.X(), obj.Y()]]);
          try { obj.setPosition(JXG.COORDS_BY_USER, [c[0], c[1]]); } catch { /* noop */ }
        }
      });
      try { refreshHandleTexts(s.id); } catch { /* noop */ }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo, boardId]);

  useEffect(() => {
    const onKey = (e) => {
      const t = e.target;
      const inField = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if (e.key === 'Escape') {
        cancelBuild();
        return;
      }
      if (inField) return;
      if (e.key === 'Enter') {
        finishCurrent();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedRef.current) removeShape(selectedRef.current);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cancelBuild, finishCurrent, removeShape, undo, redo]);

  const pickTool = (id) => {
    toolRef.current = id;
    setTool(id);
    cancelBuild();
  };

  const pickSnap = (v) => {
    snapRef.current = v;
    setSnap(v);
    commit({ ...geoRef.current, snap: v });
  };

  const setBounds = (key, raw) => {
    commit({ ...geoRef.current, [key]: raw });
  };

  const fitView = () => {
    const pts = (geoRef.current.shapes || []).flatMap((s) => s.points || []).filter(validPt);
    let next;
    if (!pts.length) {
      next = { xMin: -10, xMax: 10, yMin: -10, yMax: 10 };
    } else {
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const loX = Math.min(...xs);
      const hiX = Math.max(...xs);
      const loY = Math.min(...ys);
      const hiY = Math.max(...ys);
      const padX = Math.max(1, (hiX - loX) * 0.2);
      const padY = Math.max(1, (hiY - loY) * 0.2);
      next = { xMin: loX - padX, xMax: hiX + padX, yMin: loY - padY, yMax: hiY + padY };
    }
    commit({ ...geoRef.current, ...next });
  };

  const boundsError = (() => {
    const [xm, xM, ym, yM] = [num(geo.xMin, NaN), num(geo.xMax, NaN), num(geo.yMin, NaN), num(geo.yMax, NaN)];
    if (![xm, xM, ym, yM].every(Number.isFinite)) return 'Bounds must be valid numbers.';
    if (xm >= xM) return 'X min must be less than X max.';
    if (ym >= yM) return 'Y min must be less than Y max.';
    return null;
  })();

  const resetGeometry = () => {
    const g = geoRef.current;
    commit({
      ...defaultGeometry(),
      snap: snapRef.current,
      showGrid: g.showGrid,
      showAxes: g.showAxes,
      showMeasurements: g.showMeasurements,
      title: g.title,
      description: g.description,
    });
    setConfirmReset(false);
    selectedRef.current = null;
    setSelectedId(null);
  };

  const handleSave = () => {
    if (boundsError) {
      showToast('Cannot save — fix the view bounds first.', 'error');
      return;
    }
    if (pendingRef.current.length) cancelBuild();
    commit({ ...geoRef.current });
    setSavedTick((v) => v + 1);
    showToast('Geometry material saved successfully.', 'success');
  };

  const invalidIssues = useMemo(() => detectInvalid(geo), [geo]);
  const selectedShape = shapes.find((s) => s.id === selectedId) || null;
  const selectedIndex = shapes.findIndex((s) => s.id === selectedId);
  const activeTool = TOOLS.find((t) => t.id === tool) || TOOLS[0];
  const selectedMetrics = selectedShape ? shapeMetrics(selectedShape) : null;

  const statusMessage = (() => {
    if (pending.length > 0) {
      if (tool === 'auto') {
        return `Auto-detect: ${pending.length} point${pending.length === 1 ? '' : 's'} placed. Click ${3 - pending.length} more — the detected shape is added automatically.`;
      }
      if (tool === 'polygon') {
        return `${pending.length} point(s) placed. Add more, then press Enter, double-click, or click the first point to finish.`;
      }
      if (tool === 'rectangle' && pending.length === 1) {
        return 'Click the opposite corner — the rectangle is added automatically.';
      }
      return `${pending.length} of ${tool === 'triangle' ? 3 : 2} point(s) placed. ${activeTool.hint}`;
    }
    return activeTool.hint;
  })();

  return (
    <div className="geom-material">
      <div className="geom-material-board">
        <JSXGraphPreview boardId={boardId} options={initOptions} onInit={handleInit} />
        <div className="geom-status">
          <span>{statusMessage}</span>
        </div>
        <div className="geom-key-hints tiny muted">
          <span><kbd>Enter</kbd> finish polygon</span>
          <span><kbd>Esc</kbd> cancel</span>
          <span><kbd>Del</kbd> delete selected</span>
          <span><kbd>Ctrl+Z</kbd> undo</span>
          <span><kbd>Ctrl+Y</kbd> redo</span>
        </div>
      </div>

      <div className="geom-material-settings">
        <div className="form-field">
          <label className="form-label">Tool</label>
          <div className="tool-grid">
            {TOOLS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`tool-btn ${tool === t.id ? 'active' : ''}`}
                  onClick={() => pickTool(t.id)}
                  title={t.hint}
                >
                  <Icon size={15} className="tool-btn-icon" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          <div className="geom-snap-row">
            <label className="form-label geom-snap-label">Snapping</label>
            <select className="select" value={snap} onChange={(e) => pickSnap(num(e.target.value, 0.5))}>
              {SNAP_OPTIONS.map((o) => (
                <option key={String(o.value)} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        {pending.length > 0 && (
          <div className="geom-pending">
            <span className="tiny muted">{pending.length} point(s) placed.</span>
            <div className="flex gap-8">
              {tool === 'polygon' && (
                <button className="btn btn-primary btn-sm" onClick={finishPolygon}>
                  <Check size={14} /> Finish polygon
                </button>
              )}
              <button className="btn btn-ghost btn-sm" onClick={cancelBuild}>
                <X size={14} /> Cancel
              </button>
            </div>
          </div>
        )}

        {invalidIssues.length > 0 && (
          <div className="geom-restore-error">
            <span className="semibold small">Geometry data needs attention</span>
            {invalidIssues.map((issue) => (
              <div key={issue} className="tiny">{issue}</div>
            ))}
          </div>
        )}

        <div className="divider" />

        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[
            { key: 'showLabels', label: 'Labels' },
            { key: 'showCoordinates', label: 'Coordinates' },
            { key: 'showMeasurements', label: 'Measurements' },
            { key: 'showGrid', label: 'Grid' },
            { key: 'showAxes', label: 'Axes' },
          ].map((opt) => (
            <label className="check-label" key={opt.key}>
              <input
                type="checkbox"
                checked={geo[opt.key] !== false}
                onChange={(e) => commit({ ...geoRef.current, [opt.key]: e.target.checked })}
              />
              {opt.label}
            </label>
          ))}
        </div>

        <div className="divider" />

        <div className="flex justify-between items-center">
          <span className="semibold small">View bounds</span>
          <div className="flex gap-8">
            <button className="btn btn-ghost btn-sm" onClick={fitView} title="Fit shapes into view">
              <Focus size={14} /> Fit
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => commit({ ...geoRef.current, xMin: -10, xMax: 10, yMin: -10, yMax: 10 })}
              title="Reset view"
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[
            { key: 'xMin', label: 'X min' },
            { key: 'xMax', label: 'X max' },
            { key: 'yMin', label: 'Y min' },
            { key: 'yMax', label: 'Y max' },
          ].map((f) => (
            <div className="form-field" key={f.key}>
              <label className="form-label">{f.label}</label>
              <input
                className="input"
                type="number"
                step="0.5"
                value={geo[f.key] ?? ''}
                onChange={(e) => setBounds(f.key, e.target.value)}
              />
            </div>
          ))}
        </div>
        {boundsError && (
          <div className="geom-bounds-error tiny">{boundsError}</div>
        )}

        <div className="divider" />

        <div className="flex gap-8">
          <button className="btn btn-secondary btn-sm" onClick={undo} disabled={historyRef.current.past.length === 0}>
            <Undo2 size={14} /> Undo
          </button>
          <button className="btn btn-secondary btn-sm" onClick={redo} disabled={historyRef.current.future.length === 0}>
            <Redo2 size={14} /> Redo
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(true)} title="Clear all shapes">
            <Trash2 size={14} /> Reset shapes
          </button>
        </div>

        <div className="divider" />

        <div className="geom-measure-panel">
          <div className="geom-measure-panel-title">
            <Ruler size={14} /> Shape Measurements
          </div>
          {selectedShape && selectedMetrics ? (
            selectedMetrics.valid ? (
              <div className="geom-measure-cards">
                {selectedMetrics.type && (
                  <div className="geom-measure-card geom-measure-type">
                    <span>Detected type</span>
                    <strong>{selectedMetrics.type}</strong>
                  </div>
                )}
                {selectedMetrics.rows.map((r) => (
                  <div className="geom-measure-card" key={r.label}>
                    <span>{r.label}</span>
                    <strong>{r.value}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <div className="geom-invalid-alert">{INVALID_MESSAGE}</div>
            )
          ) : (
            <div className="tiny muted">Complete or select a shape to view its measurements.</div>
          )}
        </div>

        <div className="divider" />

        <div className="flex justify-between items-center">
          <span className="semibold small">Shapes ({shapes.length})</span>
        </div>

        {shapes.length === 0 && (
          <div className="tiny muted mt-8">
            No shapes yet. Pick a tool above and click on the canvas to draw.
          </div>
        )}

        <div className="geom-inspector">
          {shapes.map((s, si) => {
            const metrics = shapeMetrics(s);
            const metaParts = [];
            if (s.kind !== 'point') {
              if (metrics.type) metaParts.push(metrics.type);
              if (metrics.valid) {
                const pRow = metrics.rows.find((r) => r.label === 'Perimeter');
                const aRow = metrics.rows.find((r) => r.label === 'Area');
                if (pRow) metaParts.push(`P ${pRow.value}`);
                if (aRow) metaParts.push(`A ${aRow.value}`);
              } else {
                metaParts.push('Invalid');
              }
            }
            const meta = metaParts.join(' · ');
            const hidden = s.visible === false;
            return (
              <div
                key={s.id}
                className={`geom-shape-item ${selectedId === s.id ? 'selected' : ''} ${hidden ? 'hidden-shape' : ''}`}
                onClick={() => {
                  selectedRef.current = s.id;
                  setSelectedId(s.id);
                }}
              >
                <span className="geom-shape-num">#{si + 1}</span>
                <span className="geom-shape-swatch" style={{ background: s.color || SHAPE_COLORS[0] }} />
                <div className="geom-shape-info">
                  <div className="geom-shape-name-row">
                    <span className="geom-shape-name">{s.label || s.id}</span>
                    <span className="tiny muted">{KIND_LABELS[s.kind] || s.kind}</span>
                  </div>
                  {meta && <div className="tiny muted geom-shape-meta">{meta}</div>}
                </div>
                <div className="grow" />
                <button
                  type="button"
                  className="icon-btn"
                  title={hidden ? 'Show shape' : 'Hide shape'}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateShape(s.id, { visible: hidden ? true : false });
                  }}
                >
                  {hidden ? <Eye size={13} /> : <EyeOff size={13} />}
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  title="Duplicate shape"
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicateShape(s.id);
                  }}
                >
                  <Copy size={13} />
                </button>
                <button
                  type="button"
                  className="icon-btn danger"
                  title="Delete shape"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeShape(s.id);
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>

        {selectedShape && (
          <div className="geom-detail">
            <div className="geom-detail-row">
              <label className="form-label">Label</label>
              <input
                className="input input-sm"
                value={selectedShape.label || ''}
                onChange={(e) => updateShape(selectedShape.id, { label: e.target.value })}
              />
            </div>
            <div className="geom-detail-row">
              <label className="form-label">Colour</label>
              <input
                className="color-input"
                type="color"
                value={selectedShape.color || SHAPE_COLORS[0]}
                onChange={(e) => updateShape(selectedShape.id, { color: e.target.value })}
              />
            </div>
            {selectedMetrics && selectedMetrics.type && (
              <div className="geom-detail-row">
                <span className="form-label">Type</span>
                <span className="tiny">{selectedMetrics.type}</span>
              </div>
            )}
            <div className="geom-detail-row">
              <span className="form-label">Vertices</span>
              <div className="geom-coords">
                {(selectedShape.points || []).map((p, i) => (
                  <div className="geom-coord-row" key={i}>
                    <span className="tiny muted">{selectedIndex >= 0 ? letterFor(selectedIndex, i) : `P${i + 1}`}</span>
                    <input
                      className="input input-sm"
                      type="number"
                      step="0.5"
                      value={p[0]}
                      title="X"
                      onChange={(e) => {
                        const nx = num(e.target.value, p[0]);
                        updateShape(selectedShape.id, {
                          points: selectedShape.points.map((pt, j) => (j === i ? [nx, pt[1]] : pt)),
                        });
                      }}
                    />
                    <input
                      className="input input-sm"
                      type="number"
                      step="0.5"
                      value={p[1]}
                      title="Y"
                      onChange={(e) => {
                        const ny = num(e.target.value, p[1]);
                        updateShape(selectedShape.id, {
                          points: selectedShape.points.map((pt, j) => (j === i ? [pt[0], ny] : pt)),
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
            {selectedMetrics && !selectedMetrics.valid && selectedShape.kind !== 'point' && (
              <div className="geom-invalid-alert">{INVALID_MESSAGE}</div>
            )}
          </div>
        )}

        <div className="divider" />

        <div className="form-field">
          <label className="form-label">Material description (optional)</label>
          <textarea
            className="input"
            rows={2}
            placeholder="Short description students will see with this geometry…"
            value={geo.description || ''}
            onChange={(e) => commit({ ...geoRef.current, description: e.target.value })}
          />
        </div>

        <Button variant="primary" block onClick={handleSave}>
          <Save size={16} /> Save Geometry
        </Button>
        {savedTick > 0 && (
          <div className="tiny muted mt-8">
            Changes are saved to this material as you draw. The Save button confirms the geometry is ready.
          </div>
        )}

        <Modal
          open={confirmReset}
          onClose={() => setConfirmReset(false)}
          title="Reset all shapes?"
          footer={
            <>
              <Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button>
              <Button variant="danger" onClick={resetGeometry}>Reset shapes</Button>
            </>
          }
        >
          <p className="tiny muted">This removes every shape from the board. You can undo afterwards with Ctrl+Z.</p>
        </Modal>
      </div>
    </div>
  );
}
