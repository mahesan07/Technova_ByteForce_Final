import { courses as sampleCourses } from './courses';
import {
  COURSES_KEY,
  readStore,
  todayLabel,
  defaultGraphSettings,
  defaultGeometry,
} from './teacher/courseStore';

export const STUDENT_PROGRESS_KEY = 'curiomath_student_progress';

const TEACHER_NAME = 'Surya Ganesan';

function safeGetItem(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

function safeRead(key) {
  try {
    const raw = safeGetItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Sample lesson structure used by the built-in demo courses           */
/* ------------------------------------------------------------------ */

const sampleStructures = {
  algebra: {
    lessons: [
      {
        id: 'al-l1',
        name: 'Linear Equations',
        materials: [
          {
            id: 'al-l1-m1',
            type: 'notes',
            title: 'Introduction to Linear Equations',
            blocks: [
              { kind: 'h2', text: 'What is a linear equation?' },
              { kind: 'p', text: 'A linear equation is an equation of the form **ax + b = c**, where a, b and c are constants and x is the unknown.' },
              { kind: 'p', text: 'Solving a linear equation means finding the value of x that makes both sides equal. We isolate x using inverse operations.' },
              { kind: 'formula', text: 'ax + b = c   →   x = (c - b) / a' },
            ],
          },
          {
            id: 'al-l1-m2',
            type: 'graph',
            title: 'Graph of y = x',
            graphSettings: { ...defaultGraphSettings(), title: 'y = x is a straight line through the origin', equation: 'y = x' },
          },
          {
            id: 'al-l1-m3',
            type: 'video',
            title: 'Solving linear equations',
            video: { title: 'Solving linear equations', embedUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4' },
          },
          {
            id: 'al-l1-m4',
            type: 'formula',
            title: 'Worked example',
            formula: { text: 'Solve 2x + 4 = 10\nStep 1: 2x = 10 - 4 = 6\nStep 2: x = 6 / 2\nAnswer: x = 3' },
          },
        ],
      },
      {
        id: 'al-l2',
        name: 'Quadratic Equations',
        materials: [
          {
            id: 'al-l2-m1',
            type: 'notes',
            title: 'Quadratics overview',
            blocks: [
              { kind: 'h2', text: 'Quadratic equations' },
              { kind: 'p', text: 'A quadratic equation has the form **ax² + bx + c = 0**. Its graph is a parabola.' },
              { kind: 'formula', text: 'x = (-b ± sqrt(b² - 4ac)) / 2a' },
            ],
          },
          {
            id: 'al-l2-m2',
            type: 'graph',
            title: 'Parabola y = x²',
            graphSettings: { ...defaultGraphSettings(), title: 'y = x² is a parabola', equation: 'y = x²' },
          },
          {
            id: 'al-l2-m3',
            type: 'geometry',
            title: 'Explore the vertex',
            geometry: { ...defaultGeometry(), shapes: [] },
          },
        ],
      },
      {
        id: 'al-l3',
        name: 'Inequalities',
        materials: [
          {
            id: 'al-l3-m1',
            type: 'notes',
            title: 'Solving inequalities',
            blocks: [
              { kind: 'h2', text: 'Inequalities' },
              { kind: 'p', text: 'Inequalities are solved like equations, but the solution is a range of values.' },
              { kind: 'p', text: 'Remember: multiplying or dividing by a negative number reverses the inequality sign.' },
            ],
          },
          {
            id: 'al-l3-m2',
            type: 'file',
            title: 'Inequality practice sheet',
            file: { fileName: 'inequalities-practice.pdf', fileType: 'application/pdf', previewUrl: '' },
          },
        ],
      },
    ],
  },
  geometry: {
    lessons: [
      {
        id: 'ge-l1',
        name: 'Coordinate Geometry',
        materials: [
          {
            id: 'ge-l1-m1',
            type: 'notes',
            title: 'Distance and midpoint',
            blocks: [
              { kind: 'h2', text: 'Coordinate geometry' },
              { kind: 'p', text: 'The distance between two points uses Pythagoras. The midpoint is the average of the coordinates.' },
              { kind: 'formula', text: 'd = sqrt((x2 - x1)² + (y2 - y1)²)     M = ((x1 + x2)/2, (y1 + y2)/2)' },
            ],
          },
          {
            id: 'ge-l1-m2',
            type: 'graph',
            title: 'Distance AB',
            graphSettings: {
              ...defaultGraphSettings(),
              title: 'A(1, 2) and B(5, 5) → d = 5',
              equation: 'y = x + 1',
              points: [
                { id: 'p1', x: 1, y: 2, label: 'A', color: '#2563eb' },
                { id: 'p2', x: 5, y: 5, label: 'B', color: '#f59e0b' },
              ],
            },
          },
        ],
      },
      {
        id: 'ge-l2',
        name: 'Transformations',
        materials: [
          {
            id: 'ge-l2-m1',
            type: 'notes',
            title: 'Reflection and rotation',
            blocks: [
              { kind: 'h2', text: 'Transformations' },
              { kind: 'p', text: 'A reflection flips a shape over a line. A rotation turns it around a fixed point.' },
              { kind: 'ul', text: 'Reflection in the x-axis: (x, y) → (x, -y)' },
              { kind: 'ul', text: 'Rotation 90° about the origin: (x, y) → (-y, x)' },
            ],
          },
          {
            id: 'ge-l2-m2',
            type: 'geometry',
            title: 'Triangle on the plane',
            geometry: {
              ...defaultGeometry(),
              shapes: [
                { id: 'sh1', kind: 'triangle', label: 'Triangle 1', color: '#2563eb', points: [[-6, -2], [-2, 3], [-1, -4]] },
                { id: 'sh2', kind: 'triangle', label: 'Triangle 2', color: '#f59e0b', points: [[2, 2], [6, 3], [3, -2]] },
              ],
            },
          },
        ],
      },
      {
        id: 'ge-l3',
        name: 'Circles and Mensuration',
        materials: [
          {
            id: 'ge-l3-m1',
            type: 'notes',
            title: 'Circle formulas',
            blocks: [
              { kind: 'h2', text: 'Circles' },
              { kind: 'formula', text: 'C = 2πr     A = πr²' },
            ],
          },
          {
            id: 'ge-l3-m2',
            type: 'video',
            title: 'Area and circumference',
            video: { title: 'Area and circumference of a circle', embedUrl: 'https://www.youtube.com/embed/a2y2-r5fUjk' },
          },
        ],
      },
    ],
  },
  calculus: {
    lessons: [
      {
        id: 'ca-l1',
        name: 'Limits',
        materials: [
          {
            id: 'ca-l1-m1',
            type: 'notes',
            title: 'Intro to limits',
            blocks: [
              { kind: 'h2', text: 'Limits' },
              { kind: 'p', text: 'A limit describes the value a function approaches as the input approaches a point.' },
              { kind: 'formula', text: 'lim (x → a) f(x) = L' },
            ],
          },
          {
            id: 'ca-l1-m2',
            type: 'graph',
            title: 'Approaching a value',
            graphSettings: { ...defaultGraphSettings(), title: 'y = x² near x = 2', equation: 'y = x²' },
          },
        ],
      },
      {
        id: 'ca-l2',
        name: 'Derivatives',
        materials: [
          {
            id: 'ca-l2-m1',
            type: 'notes',
            title: 'The power rule',
            blocks: [
              { kind: 'h2', text: 'Derivatives' },
              { kind: 'p', text: 'The derivative measures the rate of change. Use the power rule to differentiate polynomials.' },
              { kind: 'formula', text: 'd/dx (xⁿ) = n·xⁿ⁻¹' },
            ],
          },
          {
            id: 'ca-l2-m2',
            type: 'formula',
            title: 'Worked example',
            formula: { text: 'y = 4x² + 3x\ndy/dx = 8x + 3' },
          },
        ],
      },
    ],
  },
  statistics: {
    lessons: [
      {
        id: 'st-l1',
        name: 'Mean, Median and Mode',
        materials: [
          {
            id: 'st-l1-m1',
            type: 'notes',
            title: 'Averages',
            blocks: [
              { kind: 'h2', text: 'Averages' },
              { kind: 'p', text: 'The mean is the total divided by the count. The median is the middle value. The mode is the most frequent value.' },
              { kind: 'formula', text: 'Mean = Σx / n' },
            ],
          },
          {
            id: 'st-l1-m2',
            type: 'formula',
            title: 'Worked example',
            formula: { text: 'Data: 4, 8, 12, 16\nSum = 40, n = 4\nMean = 40 / 4 = 10' },
          },
        ],
      },
      {
        id: 'st-l2',
        name: 'Data Collection and Charts',
        materials: [
          {
            id: 'st-l2-m1',
            type: 'notes',
            title: 'Collecting data',
            blocks: [
              { kind: 'h2', text: 'Data collection' },
              { kind: 'p', text: 'Choose a sample carefully so it represents the whole population.' },
              { kind: 'ul', text: 'Random sampling' },
              { kind: 'ul', text: 'Systematic sampling' },
              { kind: 'ul', text: 'Stratified sampling' },
            ],
          },
          {
            id: 'st-l2-m2',
            type: 'file',
            title: 'Chart examples',
            file: { fileName: 'charts-overview.png', fileType: 'image/png', previewUrl: '' },
          },
        ],
      },
    ],
  },
  probability: {
    lessons: [
      {
        id: 'pr-l1',
        name: 'Basic Probability',
        materials: [
          {
            id: 'pr-l1-m1',
            type: 'notes',
            title: 'Probability basics',
            blocks: [
              { kind: 'h2', text: 'Probability' },
              { kind: 'p', text: 'Probability is a number between 0 and 1 describing how likely an event is.' },
              { kind: 'formula', text: 'P(E) = favourable outcomes / total outcomes' },
            ],
          },
          {
            id: 'pr-l1-m2',
            type: 'video',
            title: 'Probability of dice outcomes',
            video: { title: 'Probability of dice outcomes', embedUrl: 'https://www.youtube.com/embed/ScMzIvxBSi4' },
          },
        ],
      },
      {
        id: 'pr-l2',
        name: 'Compound Events',
        materials: [
          {
            id: 'pr-l2-m1',
            type: 'notes',
            title: 'Independent events',
            blocks: [
              { kind: 'h2', text: 'Compound events' },
              { kind: 'p', text: 'For independent events, multiply the probabilities to find the chance of both happening.' },
              { kind: 'formula', text: 'P(A and B) = P(A) × P(B)' },
            ],
          },
          {
            id: 'pr-l2-m2',
            type: 'graph',
            title: 'Simulating many rolls',
            graphSettings: { ...defaultGraphSettings(), title: 'y = |x| for reference', equation: 'y = |x|' },
          },
        ],
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Demo teacher-uploaded courses                                       */
/* ------------------------------------------------------------------ */

const seedTeacherCourses = [
  {
    id: 'course-coordinate-geometry',
    name: 'Coordinate Geometry Mastery',
    description: 'Learn coordinates, distance, midpoint, translation, reflection and rotation.',
    level: 'Intermediate',
    createdBy: TEACHER_NAME,
    status: 'published',
    colorIndex: 5,
    lessons: [
      {
        id: 'cg-l1',
        name: 'Coordinates and Distance',
        materials: [
          {
            id: 'cg-l1-m1',
            type: 'notes',
            title: 'Plotting coordinates',
            blocks: [
              { kind: 'h2', text: 'Coordinates' },
              { kind: 'p', text: 'A point (x, y) is located by moving x units across and y units up from the origin.' },
              { kind: 'formula', text: 'd = sqrt((x2 - x1)² + (y2 - y1)²)' },
            ],
          },
          {
            id: 'cg-l1-m2',
            type: 'graph',
            title: 'Plot A(2, 3)',
            graphSettings: {
              ...defaultGraphSettings(),
              title: 'A(2, 3)',
              equation: 'y = x',
              points: [{ id: 'p1', x: 2, y: 3, label: 'A', color: '#f59e0b' }],
            },
          },
        ],
      },
      {
        id: 'cg-l2',
        name: 'Midpoint',
        materials: [
          {
            id: 'cg-l2-m1',
            type: 'notes',
            title: 'Midpoint formula',
            blocks: [
              { kind: 'h2', text: 'Midpoint' },
              { kind: 'p', text: 'The midpoint of two points is the average of their coordinates.' },
              { kind: 'formula', text: 'M = ((x1 + x2)/2, (y1 + y2)/2)' },
            ],
          },
          {
            id: 'cg-l2-m2',
            type: 'video',
            title: 'Midpoint worked example',
            video: { title: 'Midpoint of a line segment', embedUrl: 'https://www.youtube.com/embed/a2y2-r5fUjk' },
          },
        ],
      },
      {
        id: 'cg-l3',
        name: 'Reflection and Rotation',
        materials: [
          {
            id: 'cg-l3-m1',
            type: 'notes',
            title: 'Transformations review',
            blocks: [
              { kind: 'h2', text: 'Reflection and rotation' },
              { kind: 'ul', text: 'Reflect in x-axis: (x, y) → (x, -y)' },
              { kind: 'ul', text: 'Reflect in y-axis: (x, y) → (-x, y)' },
              { kind: 'ul', text: 'Rotate 90°: (x, y) → (-y, x)' },
            ],
          },
          {
            id: 'cg-l3-m2',
            type: 'geometry',
            title: 'Reflect a triangle',
            geometry: {
              ...defaultGeometry(),
              shapes: [
                { id: 'sh1', kind: 'triangle', label: 'Original', color: '#2563eb', points: [[-7, -1], [-4, 3], [-3, -3]] },
                { id: 'sh2', kind: 'triangle', label: 'Reflected', color: '#10b981', points: [[1, -1], [4, 3], [5, -3]] },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    id: 'course-applied-statistics',
    name: 'Applied Statistics',
    description: 'Learn data collection, averages, charts and data interpretation.',
    level: 'Beginner',
    createdBy: TEACHER_NAME,
    status: 'published',
    colorIndex: 3,
    lessons: [
      {
        id: 'as-l1',
        name: 'Collecting Data',
        materials: [
          {
            id: 'as-l1-m1',
            type: 'notes',
            title: 'Sampling',
            blocks: [
              { kind: 'h2', text: 'Data collection' },
              { kind: 'p', text: 'Good data starts with a good sample. Pick a sample that fairly represents the whole group.' },
              { kind: 'ul', text: 'Random sampling' },
              { kind: 'ul', text: 'Systematic sampling' },
            ],
          },
        ],
      },
      {
        id: 'as-l2',
        name: 'Averages',
        materials: [
          {
            id: 'as-l2-m1',
            type: 'notes',
            title: 'Mean, median and mode',
            blocks: [
              { kind: 'h2', text: 'Averages' },
              { kind: 'formula', text: 'Mean = Σx / n' },
              { kind: 'p', text: 'The median is the middle of ordered data and the mode is the most common value.' },
            ],
          },
          {
            id: 'as-l2-m2',
            type: 'formula',
            title: 'Worked example',
            formula: { text: 'Scores: 6, 7, 9, 10, 8\nMean = (6+7+9+10+8)/5 = 40/5 = 8' },
          },
        ],
      },
      {
        id: 'as-l3',
        name: 'Charts and Interpretation',
        materials: [
          {
            id: 'as-l3-m1',
            type: 'notes',
            title: 'Reading charts',
            blocks: [
              { kind: 'h2', text: 'Charts' },
              { kind: 'p', text: 'Bar charts compare categories, line graphs show trends and pie charts show proportions.' },
            ],
          },
          {
            id: 'as-l3-m2',
            type: 'file',
            title: 'Chart worksheet',
            file: { fileName: 'charts-worksheet.png', fileType: 'image/png', previewUrl: '' },
          },
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Normalisation helpers                                               */
/* ------------------------------------------------------------------ */

function deriveIconKey(name) {
  const n = (name || '').toLowerCase();
  if (n.includes('algebra')) return 'algebra';
  if (n.includes('geometr')) return 'geometry';
  if (n.includes('calculus')) return 'calculus';
  if (n.includes('stat')) return 'statistics';
  if (n.includes('probab')) return 'probability';
  return 'algebra';
}

function sampleLessonsFor(course) {
  return sampleStructures[course.id] ? sampleStructures[course.id].lessons : [];
}

function toStudentCourse(raw) {
  const lessons = Array.isArray(raw.lessons) ? raw.lessons : sampleLessonsFor(raw);
  const teacherName = raw.createdBy || TEACHER_NAME;
  return {
    ...raw,
    tagline: raw.description || raw.tagline || 'Teacher-uploaded course.',
    description: raw.description || raw.tagline || 'Teacher-uploaded course.',
    level: raw.level || 'Beginner',
    teacherName,
    status:
      raw.status === 'published' || raw.status === 'Published'
        ? 'Published'
        : raw.status === 'Draft' || raw.status === 'draft'
          ? 'Draft'
          : raw.status || 'Published',
    colorIndex: typeof raw.colorIndex === 'number' ? raw.colorIndex : (raw.id?.length || 0) % 5,
    iconKey: deriveIconKey(raw.name),
    lessons,
    isTeacherCourse: true,
  };
}

function toSampleCourse(raw) {
  const lessons = sampleLessonsFor(raw);
  const hasInteractions = lessons.some((l) => (l.materials || []).length);
  return {
    ...raw,
    description: raw.description || raw.tagline,
    teacherName: 'Ms. R. Iyer',
    lessons,
    hasInteractions,
    isTeacherCourse: false,
  };
}

function dedupeById(list) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Progress persistence                                                */
/* ------------------------------------------------------------------ */

export function getStudentCourseProgress(courseId) {
  const all = safeRead(STUDENT_PROGRESS_KEY) || {};
  const entry = all[courseId];
  return {
    completed: Array.isArray(entry?.completed) ? entry.completed : [],
    last: entry?.last ?? null,
  };
}

export function saveCourseProgress(courseId, patch = {}) {
  const all = safeRead(STUDENT_PROGRESS_KEY) || {};
  const current = all[courseId] || { completed: [], last: null };
  const next = { ...all, [courseId]: { ...current, ...patch } };
  safeSetItem(STUDENT_PROGRESS_KEY, JSON.stringify(next));
  return next[courseId];
}

export function getAllMaterials(course) {
  return (course?.lessons || []).flatMap((lesson) =>
    (lesson.materials || []).map((material) => ({ lesson, material })),
  );
}

export function getCourseProgress(courseId, course) {
  const total = getAllMaterials(course).length;
  const doneIds = getStudentCourseProgress(courseId).completed;
  const available = new Set(getAllMaterials(course).map(({ material }) => material.id));
  const completedIds = doneIds.filter((id) => available.has(id));
  const pct = total > 0 ? Math.round((completedIds.length / total) * 100) : 0;
  const lessonProgress = (course?.lessons || []).map((lesson) => {
    const mats = lesson.materials || [];
    const done = mats.filter((m) => completedIds.includes(m.id)).length;
    return {
      lesson,
      done,
      total: mats.length,
      complete: mats.length > 0 && done === mats.length,
    };
  });
  return {
    total,
    done: completedIds.length,
    completed: completedIds,
    pct,
    complete: total > 0 && completedIds.length === total,
    lessonProgress,
  };
}

export function toggleMaterialComplete(courseId, materialId, done) {
  const progress = getStudentCourseProgress(courseId);
  const next = done
    ? Array.from(new Set([...progress.completed, materialId]))
    : progress.completed.filter((id) => id !== materialId);
  return saveCourseProgress(courseId, { completed: next });
}

export function setLastViewedMaterial(courseId, materialId) {
  return saveCourseProgress(courseId, { last: materialId });
}

export function courseProgressPct(course) {
  if (!course.isTeacherCourse) {
    const stored = getCourseProgress(course.id, course);
    if (stored.total > 0 && stored.done > 0) return stored.pct;
    return typeof course.progress === 'number' ? course.progress : 0;
  }
  return getCourseProgress(course.id, course).pct;
}

/* ------------------------------------------------------------------ */
/* Course list API (shared by student pages)                           */
/* ------------------------------------------------------------------ */

export function getPublishedCourses() {
  const stored = readStore(COURSES_KEY) || [];
  const published = stored.filter((c) => c.status === 'published' || c.status === 'Published');
  const mapped = [...published.map(toStudentCourse), ...seedTeacherCourses.map(toStudentCourse)];
  return dedupeById(mapped);
}

export function getAllCourses() {
  const sample = sampleCourses.map(toSampleCourse);
  return dedupeById([...sample, ...getPublishedCourses()]);
}

export function getCourseById(id) {
  return getAllCourses().find((c) => c.id === id) || null;
}

export function getCourseStats() {
  return getAllCourses().map((course) => {
    const progress = courseProgressPct(course);
    const materials = getAllMaterials(course);
    const completedMaterials = materials.filter(({ material }) =>
      getStudentCourseProgress(course.id).completed.includes(material.id),
    ).length;
    return {
      course,
      progress,
      totalMaterials: materials.length,
      completedMaterials,
      teacherName: course.teacherName,
      status: course.status,
    };
  });
}

export { todayLabel };
