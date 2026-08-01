export const COURSES_KEY = 'curiomath_teacher_courses';
export const DRAFT_KEY = 'curiomath_teacher_course_draft';
export const ASSESSMENT_KEY = 'curiomath_teacher_assessment_questions';
export const ASSESSMENT_DRAFT_PREFIX = 'curiomath_assessment_draft';

export function readStore(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loadCreatedCourses() {
  const list = readStore(COURSES_KEY) || [];
  return list.map((c) => normalizeSetsForStorage(c));
}

export function saveCreatedCourses(list) {
  try {
    localStorage.setItem(COURSES_KEY, JSON.stringify(list.map((c) => normalizeSetsForStorage(c))));
  } catch {
    /* storage unavailable */
  }
}

let courseSeq = 0;

export function nextCourseId() {
  courseSeq += 1;
  return `course-${Date.now().toString(36)}${courseSeq}`;
}

let uidSeq = 0;

export function nextUid(prefix = 'item') {
  uidSeq += 1;
  return `${prefix}-${Date.now().toString(36)}${uidSeq}${Math.random().toString(36).slice(2, 6)}`;
}

export const todayLabel = () =>
  new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export function emptyDraft() {
  return {
    id: null,
    name: '',
    description: '',
    level: '',
    status: 'draft',
    targetClass: '',
    duration: '',
    objectives: '',
    prerequisites: '',
    sets: [],
    lessons: [],
    assessmentQuestions: [],
    assessmentStatus: 'pending',
    createdBy: 'Surya Ganesan',
  };
}

export const LEVELS = [
  { id: 'Beginner', label: 'Beginner' },
  { id: 'Intermediate', label: 'Intermediate' },
  { id: 'Advanced', label: 'Advanced' },
  { id: 'Master', label: 'Master' },
];

export const SET_STATUSES = ['Draft', 'Ready', 'Published'];

export const setStatusTone = (status) => {
  if (status === 'Published') return 'green';
  if (status === 'Ready') return 'purple';
  if (status === 'Draft') return 'orange';
  return 'grey';
};

export function makeChapter(id = null, number = null) {
  return {
    id: id || nextUid('ch'),
    number,
    title: '',
    description: '',
    status: 'Draft',
    lastUpdated: todayLabel(),
    materials: [],
  };
}

export function makeSet(sequence = 1, name = '') {
  return {
    id: nextUid('set'),
    number: sequence,
    name,
    description: '',
    difficulty: 'Intermediate',
    status: 'Draft',
    chapters: [],
    assessments: [],
  };
}

export function setStats(set) {
  const chapters = set?.chapters || [];
  let materials = 0;
  chapters.forEach((ch) => {
    materials += (ch.materials || []).length;
  });
  return { chapters: chapters.length, materials };
}

export function chapterStats(chapter) {
  const materials = chapter?.materials || [];
  const byType = {};
  materials.forEach((m) => {
    byType[m.type] = (byType[m.type] || 0) + 1;
  });
  return { materials: materials.length, byType };
}

export function materialTypeSummary(materials) {
  const byType = {};
  (materials || []).forEach((m) => {
    byType[m.type] = (byType[m.type] || 0) + 1;
  });
  return Object.keys(byType)
    .filter((t) => byType[t] > 0)
    .map((t) => ({ type: t, label: materialTypeLabel(t), count: byType[t] }));
}

export function courseHierarchyStats(course) {
  const sets = Array.isArray(course?.sets) ? course.sets : [];
  let chapters = 0;
  let materials = 0;
  sets.forEach((set) => {
    const s = setStats(set);
    chapters += s.chapters;
    materials += s.materials;
  });
  return { sets: sets.length, chapters, materials };
}

export function authoringProgress(course) {
  const sets = Array.isArray(course?.sets) ? course.sets : [];
  if (sets.length === 0) return 0;
  const ready = sets.filter(
    (s) => s.status === 'Published' || s.status === 'Ready',
  ).length;
  return Math.round((ready / sets.length) * 100);
}

export function countAssessments(course) {
  const sets = Array.isArray(course?.sets) ? course.sets : [];
  return sets.reduce((acc, set) => acc + (Array.isArray(set.assessments) ? set.assessments.length : 0), 0);
}

export function getSetCount(course) {
  return Array.isArray(course?.sets) ? course.sets.length : 0;
}

export function getChapterCount(course) {
  const sets = Array.isArray(course?.sets) ? course.sets : [];
  return sets.reduce(
    (acc, set) => acc + (Array.isArray(set?.chapters) ? set.chapters.length : 0),
    0,
  );
}

export function getAssessmentCount(course) {
  const sets = Array.isArray(course?.sets) ? course.sets : [];
  return sets.reduce(
    (acc, set) => acc + (Array.isArray(set?.assessments) ? set.assessments.length : 0),
    0,
  );
}

export function getSetChapterCount(set) {
  return Array.isArray(set?.chapters) ? set.chapters.length : 0;
}

export function getSetAssessmentCount(set) {
  return Array.isArray(set?.assessments) ? set.assessments.length : 0;
}

export function validateChapter(chapter) {
  const errors = [];
  if (!chapter) return { ok: false, errors: ['Chapter data is missing.'] };
  if (!(chapter.title || '').trim()) errors.push('Chapter name is required.');
  if (!chapter.number) errors.push('Chapter number is required.');
  if (!(chapter.materials || []).length) errors.push('Every chapter needs at least one material.');
  (chapter.materials || []).forEach((m, mi) => {
    if (m.type === 'notes' && notesBlocksEmpty(m.blocks)) {
      errors.push(`Material ${mi + 1} (Notes) needs content before it can be saved.`);
    }
    if (m.type === 'formula' && !(m.formula?.text || '').trim()) {
      errors.push(`Material ${mi + 1} (Formula) needs formula text.`);
    }
    if (m.type === 'video' && !(m.video?.embedUrl || '').trim()) {
      errors.push(`Material ${mi + 1} (Video) needs an embed URL or iframe code.`);
    }
    if (m.type === 'file' && !(m.file?.fileName || '').trim()) {
      errors.push(`Material ${mi + 1} (Image/File) needs a file selected.`);
    }
  });
  return { ok: errors.length === 0, errors };
}

export function validateChapterMeta(chapter, siblings) {
  const errors = [];
  if (!chapter) return { ok: false, errors: ['Chapter data is missing.'] };
  if (!(chapter.title || '').trim()) errors.push('Chapter name is required.');
  if (!chapter.number) errors.push('Chapter number is required.');
  const others = (siblings || []).filter((s) => s.id !== chapter.id);
  const nameKey = (chapter.title || '').trim().toLowerCase();
  if (nameKey && others.some((s) => (s.title || '').trim().toLowerCase() === nameKey)) {
    errors.push('A chapter with that name already exists in this set.');
  }
  if (chapter.number && others.some((s) => Number(s.number) === Number(chapter.number))) {
    errors.push(`Chapter number ${chapter.number} is already used in this set.`);
  }
  return { ok: errors.length === 0, errors };
}

export function validateSet(set) {
  const errors = [];
  if (!set) return { ok: false, errors: ['Set data is missing.'] };
  if (!(set.name || '').trim()) errors.push('Set name is required.');
  if (!set.number) errors.push('Set number is required.');
  const chapters = set.chapters || [];
  if (!chapters.length) errors.push('Every set needs at least one chapter.');
  const seenNumbers = new Set();
  const seenNames = new Set();
  chapters.forEach((chapter, ci) => {
    const cr = validateChapter(chapter);
    if (!(chapter.title || '').trim()) errors.push(`Chapter ${ci + 1} needs a name.`);
    if (!chapter.number) errors.push(`Chapter ${ci + 1} needs a number.`);
    const nameKey = (chapter.title || '').trim().toLowerCase();
    if (nameKey && seenNames.has(nameKey)) errors.push(`Chapter names must be unique — “${chapter.title}” is duplicated.`);
    if (nameKey) seenNames.add(nameKey);
    if (chapter.number && seenNumbers.has(chapter.number)) errors.push(`Chapter numbers must be unique — ${chapter.number} is duplicated.`);
    if (chapter.number) seenNumbers.add(chapter.number);
    cr.errors.forEach((e) => errors.push(e));
  });
  return { ok: errors.length === 0, errors };
}

export function flattenCourseLessons(course) {
  if (!course) return [];
  if (Array.isArray(course.sets) && course.sets.length > 0) {
    const lessons = [];
    course.sets.forEach((set) => {
      (set.chapters || []).forEach((chapter) => {
        (chapter.lessons || []).forEach((lesson) => {
          lessons.push({
            ...lesson,
            setId: set.id,
            setNumber: set.number,
            set: set.name,
            chapterId: chapter.id,
            chapter: chapter.title,
          });
        });
      });
    });
    return lessons;
  }
  return Array.isArray(course.lessons) ? course.lessons : [];
}

export function migrateCourse(course) {
  if (!course) return course;
  const sets = (course.sets || []).map((set) => ({
    ...set,
    chapters: (set.chapters || []).map((chapter, ci) => {
      const ch = { ...chapter, number: chapter.number || ci + 1, materials: chapter.materials || [] };
      const lessons = chapter.lessons || [];
      if (lessons.length > 0 && (ch.materials || []).length === 0) {
        const materials = [];
        lessons.forEach((lesson) => {
          const mats = (lesson.materials || []).map((m) => ({ ...m }));
          const notesIdx = mats.findIndex((m) => m.type === 'notes');
          if (notesIdx >= 0) {
            if (!(mats[notesIdx].title || '').trim()) {
              mats[notesIdx] = { ...mats[notesIdx], title: lesson.name || '' };
            }
          } else {
            const blocks = [{ kind: 'h2', text: lesson.name || '' }];
            if (lesson.topic) blocks.push({ kind: 'p', text: lesson.topic });
            mats.unshift({ id: `${ch.id}-head`, type: 'notes', title: lesson.name || '', blocks });
          }
          materials.push(...mats);
        });
        ch.materials = materials;
      }
      delete ch.lessons;
      return ch;
    }),
  }));
  return { ...course, sets };
}

function deriveStudentLessons(course) {
  const lessons = [];
  (course.sets || []).forEach((set) => {
    (set.chapters || []).forEach((chapter) => {
      lessons.push({
        id: `${chapter.id}-lesson`,
        name: chapter.title || 'Chapter',
        topic: chapter.description || '',
        order: lessons.length,
        materials: chapter.materials || [],
      });
    });
  });
  return lessons;
}

export function normalizeSetsForStorage(course) {
  const migrated = migrateCourse(course);
  if (!migrated) return migrated;
  const sets = (migrated.sets || []).map((set) => ({
    ...set,
    chapters: (set.chapters || []).map((chapter, ci) => ({
      ...chapter,
      number: chapter.number || ci + 1,
      materials: (chapter.materials || []).map(({ saved: _saved, ...material }) => material),
    })),
  }));
  return { ...migrated, sets, lessons: deriveStudentLessons({ ...migrated, sets }) };
}

export const materialTypes = [
  { id: 'notes', label: 'Notes' },
  { id: 'graph', label: 'Graph' },
  { id: 'geometry', label: 'Geometry' },
  { id: 'video', label: 'Video' },
  { id: 'formula', label: 'Formula / Worked Example' },
  { id: 'file', label: 'Image / File' },
];

export const materialTypeLabel = (type) => {
  const match = materialTypes.find((m) => m.id === type);
  return match ? match.label : type;
};

export const questionTypes = [
  { id: 'mcq', label: 'Multiple Choice' },
  { id: 'numerical', label: 'Numerical' },
  { id: 'fill', label: 'Fill in the Blank' },
  { id: 'equation', label: 'Equation Solving' },
  { id: 'matching', label: 'Matching' },
  { id: 'descriptive', label: 'Descriptive' },
  { id: 'graph', label: 'Graph-Based' },
  { id: 'geometry', label: 'Geometry-Based' },
  { id: 'steps', label: 'Step Arrangement' },
  { id: 'error', label: 'Error Detection' },
];

export const questionTypeLabel = (type) => {
  const match = questionTypes.find((q) => q.id === type);
  return match ? match.label : type;
};

export const defaultGraphSettings = () => ({
  xMin: -10,
  xMax: 10,
  yMin: -10,
  yMax: 10,
  grid: true,
  axis: true,
  title: '',
  equation: 'y = x',
  points: [],
});

const eqFns = {
  'y = x': (x) => x,
  'y = x²': (x) => x * x,
  'y = 2x + 1': (x) => 2 * x + 1,
  'y = -x + 3': (x) => -x + 3,
  'y = |x|': (x) => Math.abs(x),
  'y = sin(x)': (x) => Math.sin(x),
  'y = x² + 2': (x) => x * x + 2,
  'y = √x': (x) => (x >= 0 ? Math.sqrt(x) : NaN),
};

export const predefinedEquations = Object.keys(eqFns);

export const equationFn = (key) => eqFns[key] || ((x) => x);

export const defaultGeometry = () => ({
  xMin: -10,
  xMax: 10,
  yMin: -10,
  yMax: 10,
  showLabels: true,
  showCoordinates: false,
  shapes: [],
});

export const DEFAULT_POINT_COLOR = '#f59e0b';

export function makeMaterial(type, id = null) {
  const material = { id: id || nextUid('mat'), type, title: '', saved: false };
  if (type === 'notes') {
    material.blocks = [{ id: nextUid('nb'), kind: 'p', text: '' }];
  } else if (type === 'graph') {
    material.graphSettings = defaultGraphSettings();
  } else if (type === 'geometry') {
    material.geometry = defaultGeometry();
  } else if (type === 'video') {
    material.video = { title: '', embedUrl: '' };
  } else if (type === 'formula') {
    material.formula = { text: '', explanation: '', workedExample: '', finalResult: '' };
  } else if (type === 'file') {
    material.file = { fileName: '', fileType: '', previewUrl: '' };
  }
  return material;
}

export function makeLesson(id = null) {
  return { id: id || nextUid('les'), name: '', order: 0, materials: [] };
}

export function makeQuestion(id = null) {
  return {
    id: id || nextUid('q'),
    type: 'mcq',
    text: '',
    options: ['', ''],
    correctAnswer: '',
    marks: '1',
    difficulty: 'Easy',
    explanation: '',
  };
}

export const answerTypes = [
  { id: 'mcq', label: 'Multiple Choice' },
  { id: 'theory', label: 'Theory / Written' },
];

export const questionContentKinds = [
  { id: 'text', label: 'Text' },
  { id: 'formula', label: 'Formula' },
  { id: 'graph', label: 'Graph' },
  { id: 'geometry', label: 'Geometry' },
  { id: 'image', label: 'Image' },
];

export function makeAssessmentQuestion(id = null) {
  return {
    id: id || nextUid('aq'),
    prompt: '',
    contentBlocks: [{ id: nextUid('qb'), kind: 'text', text: '' }],
    answerType: 'mcq',
    choices: ['', ''],
    correctIndex: 0,
    modelAnswer: '',
    markingPoints: [''],
    minWords: '',
    explanation: '',
    marks: '1',
    difficulty: 'Easy',
  };
}

export function contentBlockText(block) {
  if (block.kind === 'text' || block.kind === 'formula') return (block.text || '').trim();
  if (block.kind === 'graph') return (block.graphSettings?.equation || '').trim();
  if (block.kind === 'geometry') return (block.geometry?.shapes?.length || 0) > 0 ? 'geometry' : '';
  if (block.kind === 'image') return (block.image?.fileName || '').trim();
  return '';
}

export function contentBlockEmpty(block) {
  return !contentBlockText(block);
}

export function validateAssessmentQuestion(question) {
  const errors = [];
  if (!question) return { ok: false, errors: ['Question data is missing.'] };
  const hasContent = (question.contentBlocks || []).some((b) => !contentBlockEmpty(b)) ||
    (question.prompt || '').trim();
  if (!hasContent) errors.push('Every question needs some content (text, formula, graph, geometry or image).');
  if (!question.answerType) errors.push('An answer type is required.');
  if (question.answerType === 'mcq') {
    const choices = (question.choices || []).map((c) => (c || '').trim());
    if (choices.length < 2) errors.push('Multiple choice needs at least 2 choices.');
    if (choices.length > 6) errors.push('Multiple choice supports at most 6 choices.');
    if (choices.some((c) => !c)) errors.push('Every choice needs text.');
    const seen = new Set();
    choices.forEach((c) => {
      if (c) {
        const key = c.toLowerCase();
        if (seen.has(key)) errors.push('Choices must be unique — remove the duplicate choice.');
        seen.add(key);
      }
    });
    if (question.correctIndex == null || question.correctIndex < 0 || question.correctIndex >= choices.length) {
      errors.push('Select one correct choice.');
    }
  }
  if (question.answerType === 'theory') {
    if (!(question.modelAnswer || '').trim()) errors.push('A model answer is required for theory questions.');
    if ((question.markingPoints || []).filter((m) => (m || '').trim()).length === 0) {
      errors.push('Add at least one marking point.');
    }
  }
  return { ok: errors.length === 0, errors };
}

export function makeAssessment(id = null) {
  return {
    id: id || nextUid('assess'),
    title: '',
    description: '',
    timing: '',
    date: '',
    time: '',
    durationMin: '',
    totalMarks: '',
    assigned: '',
    status: 'Draft',
    questions: [],
  };
}

export function assessmentDraftKey(courseId, setId) {
  return `${ASSESSMENT_DRAFT_PREFIX}_${courseId}_${setId}`;
}

export function getAssessmentDraft(courseId, setId) {
  return readStore(assessmentDraftKey(courseId, setId));
}

export function saveAssessmentDraft(courseId, setId, draft) {
  try {
    localStorage.setItem(assessmentDraftKey(courseId, setId), JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function loadQuestionsForSet(courseId, setId) {
  const draft = getAssessmentDraft(courseId, setId);
  return draft?.questions || [];
}

export function saveQuestionsForSet(courseId, setId, questions) {
  const draft = getAssessmentDraft(courseId, setId) || {};
  return saveAssessmentDraft(courseId, setId, { ...draft, questions });
}

export function materialStats(course) {
  return (course.lessons || []).reduce(
    (acc, lesson) => {
      const count = (lesson.materials || []).length;
      acc.lessons += 1;
      acc.materials += count;
      return acc;
    },
    { lessons: 0, materials: 0 },
  );
}

export function notesBlocksEmpty(blocks) {
  return !blocks || blocks.every((block) => {
    if (block.kind === 'graph') return false;
    if (block.kind === 'geometry') return false;
    return !(block.text || '').trim();
  });
}

export function extractEmbedUrl(input) {
  if (!input || typeof input !== 'string') return null;
  const iframe = input.match(/<iframe[^>]*src=["']([^"']+)["']/i);
  if (iframe) return iframe[1];
  const trimmed = input.trim();
  if (/^https:\/\/.+/i.test(trimmed)) return trimmed;
  return null;
}

export function validateLesson(lesson) {
  const errors = [];
  if (!(lesson.name || '').trim()) errors.push('Lesson name is required.');
  if (!(lesson.materials || []).length) errors.push('Every lesson needs at least one material.');
  (lesson.materials || []).forEach((m) => {
    if (m.type === 'notes' && notesBlocksEmpty(m.blocks)) {
      errors.push('Notes are required before this lesson can be saved.');
    }
    if (m.type === 'formula' && !(m.formula?.text || '').trim()) {
      errors.push('Formula text is required.');
    }
    if (m.type === 'video' && !(m.video?.embedUrl || '').trim()) {
      errors.push('A video material needs an embed URL or iframe code.');
    }
    if (m.type === 'file' && !(m.file?.fileName || '').trim()) {
      errors.push('A file material needs a file selected.');
    }
  });
  return { ok: errors.length === 0, errors };
}

export function courseToCard(course) {
  const stats = courseHierarchyStats(course);
  return {
    id: course.id,
    name: course.name || 'Untitled Course',
    level: course.level || 'Beginner',
    enrolled: course.enrolled || 0,
    sets: Array.isArray(course.sets) ? course.sets : [],
    chapters: stats.chapters,
    materials: stats.materials,
    assessments: countAssessments(course),
    description: course.description || 'No description provided yet.',
    status: course.status === 'published' || course.status === 'Published' ? 'Published' : 'Draft',
    lastUpdated: course.lastEdited || todayLabel(),
    colorIndex: (course.id.length + course.name.length) % 5,
    owned: true,
    created: course.created !== false,
    assessmentStatus: course.assessmentStatus || 'pending',
    assessmentQuestions: course.assessmentQuestions || [],
    authoringProgress: authoringProgress(course),
  };
}
