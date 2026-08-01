import { useState } from 'react';
import { Plus, BookOpen, Trash2, ArrowUp, ArrowDown, AlertTriangle } from 'lucide-react';
import { makeChapter, makeLesson, nextUid, validateSet, SET_STATUSES } from '../../data/teacher/courseStore';
import LessonCard from './course-builder/LessonCard';
import Modal from '../Modal';
import Button from '../Button';
import { useToast } from '../../context/ToastContext';

function cloneWithNewIds(node) {
  if (Array.isArray(node)) return node.map(cloneWithNewIds);
  if (node && typeof node === 'object') {
    const out = {};
    Object.keys(node).forEach((k) => {
      out[k] = k === 'id' ? nextUid('x') : cloneWithNewIds(node[k]);
    });
    return out;
  }
  return node;
}

export default function SetEditor({ set, onChange, boardPrefix, showErrors }) {
  const { showToast } = useToast();
  const [deleteTarget, setDeleteTarget] = useState(null);

  const chapters = set.chapters || [];
  const setChapters = (list) => onChange({ ...set, chapters: list, saved: undefined });

  const addChapter = () => setChapters([...chapters, makeChapter()]);

  const updateChapter = (id, patch) =>
    setChapters(chapters.map((ch) => (ch.id === id ? { ...ch, ...patch } : ch)));

  const moveChapter = (id, dir) => {
    const i = chapters.findIndex((ch) => ch.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= chapters.length) return;
    const next = [...chapters];
    [next[i], next[j]] = [next[j], next[i]];
    setChapters(next);
  };

  const removeChapter = (id) => setChapters(chapters.filter((ch) => ch.id !== id));

  const updateChapterLessons = (chapterId, lessons) =>
    updateChapter(chapterId, { lessons });

  const addLesson = (chapterId) =>
    updateChapterLessons(chapterId, [
      ...(chapters.find((ch) => ch.id === chapterId)?.lessons || []),
      makeLesson(),
    ]);

  const updateLesson = (chapterId, lessonId, lesson) =>
    updateChapterLessons(
      chapterId,
      (chapters.find((ch) => ch.id === chapterId)?.lessons || []).map((l) =>
        l.id === lessonId ? lesson : l,
      ),
    );

  const moveLesson = (chapterId, lessonId, dir) => {
    const list = [...(chapters.find((ch) => ch.id === chapterId)?.lessons || [])];
    const i = list.findIndex((l) => l.id === lessonId);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    updateChapterLessons(chapterId, list);
  };

  const duplicateLesson = (chapterId, lessonId) => {
    const list = chapters.find((ch) => ch.id === chapterId)?.lessons || [];
    const i = list.findIndex((l) => l.id === lessonId);
    if (i < 0) return;
    const copy = cloneWithNewIds(list[i]);
    const next = [...list];
    next.splice(i + 1, 0, copy);
    updateChapterLessons(chapterId, next);
  };

  const saveSet = () => {
    const result = validateSet(set);
    if (!result.ok) {
      showToast(result.errors[0], 'error');
      return;
    }
    const updated = {
      ...set,
      chapters: chapters.map((ch) => ({
        ...ch,
        lessons: (ch.lessons || []).map((l) => ({
          ...l,
          saved: true,
          materials: (l.materials || []).map((m) => ({ ...m, saved: true })),
        })),
      })),
    };
    onChange(updated);
    showToast('Set content saved successfully.', 'success');
  };

  const hasIssues = validateSet(set).errors.length > 0;

  return (
    <div>
      <div className="set-meta-row">
        <div className="form-field grow">
          <label className="form-label">Set name <span className="req">*</span></label>
          <input
            className={`input ${showErrors && !(set.name || '').trim() ? 'input-error' : ''}`}
            placeholder="e.g. Limits and Continuity"
            value={set.name || ''}
            onChange={(e) => onChange({ ...set, name: e.target.value })}
          />
        </div>
        <div className="form-field">
          <label className="form-label">Difficulty</label>
          <select
            className="select"
            value={set.difficulty || 'Intermediate'}
            onChange={(e) => onChange({ ...set, difficulty: e.target.value })}
          >
            {['Beginner', 'Intermediate', 'Advanced', 'Master'].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label className="form-label">Status</label>
          <select
            className="select"
            value={set.status || 'Draft'}
            onChange={(e) => onChange({ ...set, status: e.target.value })}
          >
            {SET_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-field">
        <label className="form-label">Set description</label>
        <textarea
          className="input"
          rows={2}
          placeholder="What does this set of chapters cover?"
          value={set.description || ''}
          onChange={(e) => onChange({ ...set, description: e.target.value })}
        />
      </div>

      <div className="divider" />

      {chapters.map((chapter, ci) => (
        <div className="chapter-block" key={chapter.id}>
          <div className="chapter-head">
            <span className="chapter-number">{ci + 1}</span>
            <input
              className={`input input-sm chapter-title ${showErrors && !(chapter.title || '').trim() ? 'input-error' : ''}`}
              placeholder="Chapter title (e.g. Differentiation Rules)"
              value={chapter.title || ''}
              onChange={(e) => updateChapter(chapter.id, { title: e.target.value })}
            />
            <div className="grow" />
            <button className="icon-btn" disabled={ci === 0} onClick={() => moveChapter(chapter.id, -1)} title="Move chapter up">
              <ArrowUp size={14} />
            </button>
            <button className="icon-btn" disabled={ci === chapters.length - 1} onClick={() => moveChapter(chapter.id, 1)} title="Move chapter down">
              <ArrowDown size={14} />
            </button>
            <button className="icon-btn danger" onClick={() => setDeleteTarget({ kind: 'chapter', id: chapter.id })} title="Delete chapter">
              <Trash2 size={14} />
            </button>
          </div>

          {(chapter.lessons || []).map((lesson, li) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              index={li}
              total={(chapter.lessons || []).length}
              onChange={(l) => updateLesson(chapter.id, lesson.id, l)}
              onMove={(dir) => moveLesson(chapter.id, lesson.id, dir)}
              onDuplicate={() => duplicateLesson(chapter.id, lesson.id)}
              onDelete={() => setDeleteTarget({ kind: 'lesson', chapterId: chapter.id, id: lesson.id })}
              boardPrefix={`${boardPrefix}-${set.id}-ch${ci}-l${li}`}
              showErrors={showErrors}
            />
          ))}

          {(chapter.lessons || []).length === 0 && (
            <div className="materials-empty">
              <span className="tiny muted">
                No lessons in this chapter yet — add your first lesson.
              </span>
            </div>
          )}

          <div className="flex gap-10 mt-12">
            <button className="btn btn-secondary btn-sm" onClick={() => addLesson(chapter.id)}>
              <Plus size={14} /> Add Lesson
            </button>
          </div>
        </div>
      ))}

      {chapters.length === 0 && (
        <div className="card empty">
          <div className="empty-icon"><AlertTriangle size={30} /></div>
          <div className="empty-title">No chapters yet</div>
          <div className="empty-msg">Every set needs at least one chapter. Add your first chapter to begin.</div>
        </div>
      )}

      <div className="flex gap-12 mt-16 wrap">
        <button className="btn btn-secondary" onClick={addChapter}>
          <Plus size={16} /> Add Chapter
        </button>
        <button className="btn btn-primary" onClick={saveSet}>
          <BookOpen size={16} /> Save Set
        </button>
        {hasIssues && showErrors && (
          <span className="badge badge-orange self-center">Set content is incomplete</span>
        )}
      </div>

      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title={deleteTarget?.kind === 'chapter' ? 'Delete this chapter?' : 'Delete this lesson?'}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteTarget?.kind === 'chapter') {
                  removeChapter(deleteTarget.id);
                } else if (deleteTarget?.kind === 'lesson') {
                  updateChapterLessons(
                    deleteTarget.chapterId,
                    (chapters.find((ch) => ch.id === deleteTarget.chapterId)?.lessons || []).filter(
                      (l) => l.id !== deleteTarget.id,
                    ),
                  );
                }
                setDeleteTarget(null);
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        <p className="muted">
          {deleteTarget?.kind === 'chapter'
            ? 'This chapter and all of its lessons and materials will be removed from the set.'
            : 'This lesson and all of its materials will be permanently removed from the set.'}
        </p>
      </Modal>
    </div>
  );
}
