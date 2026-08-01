/* Teacher course repository.
   Single frontend-only data layer bridging seeded sample content and
   localStorage-persisted created courses. Ready to swap for a real API. */

import {
  ASSESSMENT_KEY,
  COURSES_KEY,
  loadCreatedCourses,
  saveCreatedCourses,
  nextCourseId,
  todayLabel,
  courseToCard,
  authoringProgress,
  courseHierarchyStats,
  countAssessments,
  normalizeSetsForStorage,
  saveAssessmentDraft,
  assessmentDraftKey,
} from './courseStore';
import { teacherCourses } from './dashboard';
import { setsForCourse } from './sampleSets';
import { leaderboardData } from './leaderboard';

function clone(value) {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

export function seededCourses() {
  return teacherCourses.map((course) => {
    const sets = setsForCourse(course.id);
    return {
      ...clone(course),
      sets,
      lessons: [],
      owned: true,
      created: false,
    };
  });
}

export function getCourses() {
  const created = loadCreatedCourses();
  const seeded = seededCourses();
  const byId = new Map();
  seeded.forEach((c) => byId.set(c.id, c));
  created.forEach((c) => byId.set(c.id, c));
  return Array.from(byId.values()).map(courseToCard);
}

export function getCourseById(id) {
  const created = loadCreatedCourses();
  const fromCreated = created.find((c) => c.id === id);
  if (fromCreated) return { ...clone(fromCreated), created: true };
  const seeded = seededCourses().find((c) => c.id === id);
  if (seeded) return { ...seeded, created: false };
  return null;
}

export function saveCourse(course) {
  if (!course) return null;
  const created = loadCreatedCourses();
  const normalized = normalizeSetsForStorage({
    ...course,
    lastEdited: todayLabel(),
    owned: true,
    created: true,
  });
  const existing = created.some((c) => c.id === normalized.id);
  const next = existing
    ? created.map((c) => (c.id === normalized.id ? { ...c, ...normalized } : c))
    : [normalized, ...created];
  saveCreatedCourses(next);
  return normalized;
}

export function newCourseFromDraft(draft) {
  return saveCourse({
    ...draft,
    id: draft.id || nextCourseId(),
    status: draft.status === 'published' || draft.status === 'Published' ? 'Published' : 'draft',
    sets: Array.isArray(draft.sets) ? draft.sets : [],
    assessmentStatus: draft.assessmentStatus || 'pending',
  });
}

export function deleteCourse(id) {
  saveCreatedCourses(loadCreatedCourses().filter((c) => c.id !== id));
}

export function updateCourseMeta(id, patch) {
  const created = loadCreatedCourses();
  const next = created.map((c) =>
    c.id === id ? { ...c, ...patch, lastEdited: todayLabel() } : c,
  );
  saveCreatedCourses(next);
  return next.find((c) => c.id === id);
}

export function addSet(courseId, set) {
  const created = loadCreatedCourses();
  const course = created.find((c) => c.id === courseId);
  if (!course) return null;
  const next = {
    ...course,
    sets: [...(course.sets || []), set],
    lastEdited: todayLabel(),
  };
  saveCreatedCourses(created.map((c) => (c.id === courseId ? next : c)));
  return next;
}

export function updateSet(courseId, setId, patch) {
  const created = loadCreatedCourses();
  const course = created.find((c) => c.id === courseId);
  if (!course) return null;
  const next = {
    ...course,
    sets: (course.sets || []).map((s) => (s.id === setId ? { ...s, ...patch } : s)),
    lastEdited: todayLabel(),
  };
  saveCreatedCourses(created.map((c) => (c.id === courseId ? next : c)));
  return next;
}

export function deleteSet(courseId, setId) {
  const created = loadCreatedCourses();
  const course = created.find((c) => c.id === courseId);
  if (!course) return null;
  const next = {
    ...course,
    sets: (course.sets || []).filter((s) => s.id !== setId),
    lastEdited: todayLabel(),
  };
  saveCreatedCourses(created.map((c) => (c.id === courseId ? next : c)));
  return next;
}

export function addAssessment(courseId, setId, assessment) {
  const created = loadCreatedCourses();
  const course = created.find((c) => c.id === courseId);
  if (!course) return null;
  const next = {
    ...course,
    sets: (course.sets || []).map((s) =>
      s.id === setId
        ? { ...s, assessments: [...(s.assessments || []), assessment] }
        : s,
    ),
    lastEdited: todayLabel(),
  };
  saveCreatedCourses(created.map((c) => (c.id === courseId ? next : c)));
  return next;
}

export function saveAssessment(courseId, setId, assessment) {
  const created = loadCreatedCourses();
  const course = created.find((c) => c.id === courseId);
  if (!course) return null;
  const next = {
    ...course,
    sets: (course.sets || []).map((s) =>
      s.id === setId
        ? {
            ...s,
            assessments: (s.assessments || []).map((a) =>
              a.id === assessment.id ? assessment : a,
            ),
          }
        : s,
    ),
    lastEdited: todayLabel(),
  };
  saveCreatedCourses(created.map((c) => (c.id === courseId ? next : c)));
  return next;
}

export function saveAssessmentQuestions(courseId, questions) {
  const map = readAssessmentMap();
  map[courseId] = questions;
  try {
    localStorage.setItem(ASSESSMENT_KEY, JSON.stringify(map));
  } catch {
    /* storage unavailable */
  }
  return updateCourseMeta(courseId, {
    assessmentQuestions: questions,
    assessmentStatus: questions.length > 0 ? 'ready' : 'pending',
  });
}

export function saveSetAssessmentDraft(courseId, setId, draft) {
  const stored = saveAssessmentDraft(courseId, setId, draft);
  const count = (draft?.questions || []).length;
  const patch = {
    assessmentStatus: count > 0 ? 'questions-added' : 'pending',
    assessmentQuestionCount: count,
    assessmentDraftId: draft?.id || null,
    assessmentDraftStorageKey: assessmentDraftKey(courseId, setId),
  };
  const created = loadCreatedCourses();
  if (created.some((c) => c.id === courseId)) {
    updateSet(courseId, setId, patch);
  } else {
    const seeded = seededCourses().find((c) => c.id === courseId);
    if (seeded) {
      saveCourse({
        ...seeded,
        sets: (seeded.sets || []).map((s) => (s.id === setId ? { ...s, ...patch } : s)),
      });
    }
  }
  return stored;
}

export function readAssessmentMap() {
  try {
    const raw = localStorage.getItem(ASSESSMENT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getCourseAssessments(courseId) {
  const course = getCourseById(courseId);
  if (!course) return [];
  if (Array.isArray(course.sets) && course.sets.length > 0) {
    return course.sets.flatMap((set) =>
      (set.assessments || []).map((a) => ({ ...a, set: set.name, setId: set.id })),
    );
  }
  const legacy = readAssessmentMap()[courseId] || [];
  return legacy.map((a) => ({ ...a, set: 'Legacy', setId: null }));
}

export function getLeaderboardByPoints(limit = 0) {
  const ranked = [...leaderboardData].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const avgA = a.averageScore ?? a.total;
    const avgB = b.averageScore ?? b.total;
    if (avgB !== avgA) return avgB - avgA;
    if (b.total !== a.total) return b.total - a.total;
    return a.name.localeCompare(b.name);
  });
  return limit > 0 ? ranked.slice(0, limit) : ranked;
}

export function courseProgress(course) {
  const stats = courseHierarchyStats(course);
  const assessments = countAssessments(course);
  return {
    sets: stats.sets,
    chapters: stats.chapters,
    materials: stats.materials,
    assessments,
    progress: authoringProgress(course),
    assessmentStatus: course.assessmentStatus || 'pending',
  };
}

export { COURSES_KEY };
