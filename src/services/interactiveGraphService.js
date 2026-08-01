/* Pure math + evaluation helpers for the Interactive Graph workspace.
 *
 * Only controlled linear equations of the form  a·x + b·y = c  are supported.
 * No eval() anywhere — lines are converted to JSXGraph-safe functions or
 * two-point line definitions.
 */

export const PLOT_TOLERANCE = 0.15;
export const EQUIVALENCE_TOLERANCE = 0.03;
const EPS = 1e-9;

/* ---------- input parsing ---------- */

export function parseCoefficient(input) {
  if (input === undefined || input === null) return null;
  const str = String(input).trim();
  if (str === '') return null;
  const n = Number(str);
  return Number.isFinite(n) ? n : null;
}

export function snapTo(n, increment = 1) {
  const inc = increment > 0 ? increment : 1;
  const v = Math.round(n / inc) * inc;
  return Math.round(v * 1e9) / 1e9;
}

/* ---------- display formatting ---------- */

export function formatNumber(value, maxDigits = 4) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const rounded = Number(value.toFixed(maxDigits));
  return String(rounded);
}

export function formatCoefficient(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '';
  return formatNumber(value);
}

function term(value, variable, first) {
  if (value === 0) return '';
  const abs = Math.abs(value);
  const num = abs === 1 ? '' : formatNumber(abs);
  const sign = value < 0 ? (first ? '-' : ' - ') : first ? '' : ' + ';
  return `${sign}${num}${variable}`;
}

export function formatEquation(a, b, c) {
  const numA = Number(a) || 0;
  const numB = Number(b) || 0;
  const numC = Number(c) || 0;
  const parts = [];
  parts.push(term(numA, 'x', true));
  parts.push(term(numB, 'y', parts.length === 0));
  if (parts.every((p) => p === '')) return `0 = ${formatNumber(numC)}`;
  return `${parts.join('')} = ${formatNumber(numC)}`;
}

export function formatPoint(p) {
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return '—';
  return `(${formatNumber(p.x)}, ${formatNumber(p.y)})`;
}

/* ---------- geometry ---------- */

/* Two points that define the line across the visible bounds. Returns null for
 * an invalid equation (both coefficients zero). Handles vertical/horizontal. */
export function linePoints(a, b, c, xMin, xMax, yMin, yMax) {
  const na = Number(a) || 0;
  const nb = Number(b) || 0;
  const nc = Number(c) || 0;
  if (Math.abs(na) < EPS && Math.abs(nb) < EPS) return null;
  if (Math.abs(nb) > EPS) {
    const atX = (x) => (nc - na * x) / nb;
    return [
      [xMin, atX(xMin)],
      [xMax, atX(xMax)],
    ];
  }
  const x = nc / na;
  return [
    [x, yMin],
    [x, yMax],
  ];
}

export function pointsDistinct(p1, p2, tolerance = 1e-6) {
  if (!p1 || !p2) return false;
  return Math.hypot(p1.x - p2.x, p1.y - p2.y) > tolerance;
}

/* Line through two points in standard form. Handles vertical/horizontal. */
export function lineThrough(p1, p2) {
  const a = p1.y - p2.y;
  const b = p2.x - p1.x;
  const c = a * p1.x + b * p1.y;
  return { a, b, c };
}

/* Normalised unit-vector (sign-corrected) coefficients of a line. */
function normalizedCoefficients(a, b, c) {
  const n = Math.hypot(a, b, c);
  if (!Number.isFinite(n) || n < EPS) return null;
  let u = [a / n, b / n, c / n];
  const first = u.find((v) => Math.abs(v) > 1e-9);
  if (first < 0) u = u.map((v) => -v);
  return u;
}

/* Proportional-coefficient comparison. Accepts scalar multiples and sign
 * flips, e.g. 3x+4y=9 ≡ 6x+8y=18 ≡ -3x-4y=-9. */
export function coefficientsEquivalent(a1, b1, c1, a2, b2, c2, tolerance = EQUIVALENCE_TOLERANCE) {
  const u1 = normalizedCoefficients(a1, b1, c1);
  const u2 = normalizedCoefficients(a2, b2, c2);
  if (!u1 || !u2) return false;
  return u1.every((v, i) => Math.abs(v - u2[i]) <= tolerance);
}

/* ---------- plot-mode evaluation ---------- */

/* Validate student-plotted points against a·x + b·y = c.
 * Every point must satisfy |a·x + b·y − c| <= tolerance and the implied line
 * through the first two distinct points must be equivalent to the target. */
export function validatePlottedPoints(points, a, b, c, tolerance = PLOT_TOLERANCE) {
  const pts = (points || []).filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y));
  if (pts.length < 2) {
    return { valid: false, reason: 'need-more' };
  }
  const [p1, p2] = pts;
  if (!pointsDistinct(p1, p2)) {
    return { valid: false, reason: 'duplicate' };
  }
  for (const p of pts) {
    const err = Math.abs(Number(a) * p.x + Number(b) * p.y - Number(c));
    if (err > tolerance) {
      return { valid: false, reason: 'off-line' };
    }
  }
  const implied = lineThrough(p1, p2);
  if (!coefficientsEquivalent(implied.a, implied.b, implied.c, a, b, c, 0.06)) {
    return { valid: false, reason: 'off-line' };
  }
  return { valid: true, reason: 'ok' };
}

export function pointSatisfies(p, a, b, c, tolerance = PLOT_TOLERANCE) {
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return false;
  return Math.abs(Number(a) * p.x + Number(b) * p.y - Number(c)) <= tolerance;
}

/* ---------- line analysis + comparison ---------- */

export function lineInfo(a, b, c) {
  const na = Number(a) || 0;
  const nb = Number(b) || 0;
  const nc = Number(c) || 0;
  if (Math.abs(na) < EPS && Math.abs(nb) < EPS) {
    return { valid: false, kind: 'invalid', slope: null, xIntercept: null, yIntercept: null, undefinedSlope: true };
  }
  if (Math.abs(nb) < EPS) {
    return { valid: true, kind: 'vertical', slope: null, xIntercept: nc / na, yIntercept: null, undefinedSlope: true };
  }
  if (Math.abs(na) < EPS) {
    return { valid: true, kind: 'horizontal', slope: 0, xIntercept: null, yIntercept: nc / nb, undefinedSlope: false };
  }
  return { valid: true, kind: 'sloped', slope: -na / nb, xIntercept: nc / na, yIntercept: nc / nb, undefinedSlope: false };
}

export function compareLines(a1, b1, c1, a2, b2, c2) {
  const line1 = lineInfo(a1, b1, c1);
  const line2 = lineInfo(a2, b2, c2);
  if (!line1.valid || !line2.valid) {
    return { state: 'invalid', line1, line2, intersection: null, parallel: false, coincident: false, intersecting: false };
  }
  const na1 = Number(a1) || 0;
  const nb1 = Number(b1) || 0;
  const nc1 = Number(c1) || 0;
  const na2 = Number(a2) || 0;
  const nb2 = Number(b2) || 0;
  const nc2 = Number(c2) || 0;
  const det = na1 * nb2 - na2 * nb1;
  if (Math.abs(det) < EPS) {
    const same = coefficientsEquivalent(na1, nb1, nc1, na2, nb2, nc2);
    return {
      state: same ? 'coincident' : 'parallel',
      line1,
      line2,
      intersection: null,
      parallel: true,
      coincident: same,
      intersecting: false,
    };
  }
  const x = (nc1 * nb2 - nc2 * nb1) / det;
  const y = (na1 * nc2 - na2 * nc1) / det;
  return {
    state: 'intersecting',
    line1,
    line2,
    intersection: { x, y },
    parallel: false,
    coincident: false,
    intersecting: true,
  };
}

export function slopeLabel(lineInfoResult) {
  if (!lineInfoResult || !lineInfoResult.valid) return '—';
  if (lineInfoResult.undefinedSlope) return 'Undefined';
  return formatNumber(lineInfoResult.slope);
}
