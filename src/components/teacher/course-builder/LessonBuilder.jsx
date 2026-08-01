import { useState } from 'react';
import { Plus, Save, AlertTriangle } from 'lucide-react';
import { makeLesson, nextUid, validateLesson } from '../../../data/teacher/courseStore';
import LessonCard from './LessonCard';
import { useToast } from '../../../context/ToastContext';
import Modal from '../../Modal';
import Button from '../../Button';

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

export default function LessonBuilder({ lessons, onChange, showErrors, boardPrefix }) {
  const { showToast } = useToast();
  const [deleteTarget, setDeleteTarget] = useState(null);

  const addLesson = () => onChange([...lessons, makeLesson()]);

  const updateLesson = (id, lesson) => onChange(lessons.map((l) => (l.id === id ? lesson : l)));

  const moveLesson = (id, dir) => {
    const i = lessons.findIndex((l) => l.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= lessons.length) return;
    const next = [...lessons];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const duplicateLesson = (id) => {
    const i = lessons.findIndex((l) => l.id === id);
    if (i < 0) return;
    const copy = cloneWithNewIds(lessons[i]);
    const next = [...lessons];
    next.splice(i + 1, 0, copy);
    onChange(next);
  };

  const saveAll = () => {
    const firstError = lessons.reduce((acc, lesson) => {
      if (acc) return acc;
      const result = validateLesson(lesson);
      return result.ok ? null : result.errors[0];
    }, null);

    if (!lessons.length) {
      showToast('Add at least one lesson before saving materials.', 'error');
      return;
    }
    if (firstError) {
      showToast(firstError, 'error');
      return;
    }
    onChange(
      lessons.map((lesson) => ({
        ...lesson,
        saved: true,
        materials: (lesson.materials || []).map((m) => ({ ...m, saved: true })),
      })),
    );
    showToast('Lesson materials saved successfully.', 'success');
  };

  const allSaved = lessons.length > 0 && lessons.every((l) => l.saved);

  return (
    <div>
      {lessons.map((lesson, i) => (
        <LessonCard
          key={lesson.id}
          lesson={lesson}
          index={i}
          total={lessons.length}
          onChange={(l) => updateLesson(lesson.id, l)}
          onMove={(dir) => moveLesson(lesson.id, dir)}
          onDuplicate={() => duplicateLesson(lesson.id)}
          onDelete={() => setDeleteTarget(lesson.id)}
          boardPrefix={boardPrefix}
          showErrors={showErrors}
        />
      ))}

      {lessons.length === 0 && (
        <div className="card empty">
          <div className="empty-icon"><AlertTriangle size={30} /></div>
          <div className="empty-title">No lessons yet</div>
          <div className="empty-msg">Every course needs at least one lesson. Add your first lesson to begin.</div>
        </div>
      )}

      <div className="flex gap-12 mt-16">
        <button className="btn btn-secondary" onClick={addLesson}>
          <Plus size={16} /> Add Lesson
        </button>
        <button className="btn btn-primary" onClick={saveAll}>
          <Save size={16} /> Save All Materials
        </button>
        {allSaved && <span className="badge badge-green self-center">All lesson materials saved</span>}
      </div>

      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete this lesson?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                onChange(lessons.filter((l) => l.id !== deleteTarget));
                setDeleteTarget(null);
              }}
            >
              Delete Lesson
            </Button>
          </>
        }
      >
        <p className="muted">
          This lesson and all of its materials will be permanently removed from the course. This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
