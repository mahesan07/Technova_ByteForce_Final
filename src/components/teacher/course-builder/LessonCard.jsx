import { useState } from 'react';
import { ArrowUp, ArrowDown, Copy, Trash2, GripVertical, Save, Plus, AlertTriangle } from 'lucide-react';
import { makeMaterial, nextUid, materialTypes, validateLesson } from '../../../data/teacher/courseStore';
import MaterialBuilder from './MaterialBuilder';
import { useToast } from '../../../context/ToastContext';
import Modal from '../../Modal';
import Button from '../../Button';

export default function LessonCard({
  lesson,
  index,
  total,
  onChange,
  onMove,
  onDuplicate,
  onDelete,
  boardPrefix,
  showErrors,
}) {
  const { showToast } = useToast();
  const [localErrors, setLocalErrors] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const materials = lesson.materials || [];
  const effectiveErrors = showErrors || localErrors;

  const setMaterials = (list) => onChange({ ...lesson, materials: list });

  const addMaterial = (type) => setMaterials([...materials, makeMaterial(type)]);

  const updateMaterial = (id, mat) => setMaterials(materials.map((m) => (m.id === id ? mat : m)));

  const moveMaterial = (id, dir) => {
    const i = materials.findIndex((m) => m.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= materials.length) return;
    const next = [...materials];
    [next[i], next[j]] = [next[j], next[i]];
    setMaterials(next);
  };

  const duplicateMaterial = (id) => {
    const i = materials.findIndex((m) => m.id === id);
    if (i < 0) return;
    const copy = JSON.parse(JSON.stringify(materials[i]));
    copy.id = nextUid('mat');
    if (copy.blocks) copy.blocks.forEach((b) => { b.id = nextUid('nb'); });
    if (copy.graphSettings?.points) copy.graphSettings.points.forEach((p) => { p.id = nextUid('pt'); });
    if (copy.geometry?.shapes) copy.geometry.shapes.forEach((s) => { s.id = nextUid('sh'); });
    const next = [...materials];
    next.splice(i + 1, 0, copy);
    setMaterials(next);
  };

  const saveLesson = () => {
    const result = validateLesson(lesson);
    if (!result.ok) {
      setLocalErrors(true);
      showToast(result.errors[0], 'error');
      return;
    }
    const updated = {
      ...lesson,
      saved: true,
      materials: materials.map((m) => ({ ...m, saved: true })),
    };
    onChange(updated);
    setLocalErrors(false);
    showToast('Lesson materials saved successfully.', 'success');
  };

  const lessonHasErrors = (() => {
    const result = validateLesson(lesson);
    return !result.ok;
  })();

  return (
    <div className={`lesson-card ${lesson.saved ? 'saved' : ''}`}>
      <div className="lesson-card-head">
        <span className="drag-handle">
          <GripVertical size={15} />
        </span>
        <span className="lesson-index">Lesson {index + 1}</span>
        <input
          className={`input input-sm lesson-name ${effectiveErrors && !(lesson.name || '').trim() ? 'input-error' : ''}`}
          placeholder="Lesson name (e.g. Introduction to Linear Equations)"
          value={lesson.name || ''}
          onChange={(e) => onChange({ ...lesson, name: e.target.value, saved: false })}
        />
        <div className="grow" />
        {lesson.saved && <span className="badge badge-green">Saved</span>}
        {effectiveErrors && lessonHasErrors && <AlertTriangle size={16} color="var(--danger)" />}
        <button className="icon-btn" disabled={index === 0} onClick={() => onMove(-1)} title="Move lesson up">
          <ArrowUp size={14} />
        </button>
        <button className="icon-btn" disabled={index === total - 1} onClick={() => onMove(1)} title="Move lesson down">
          <ArrowDown size={14} />
        </button>
        <button className="icon-btn" onClick={onDuplicate} title="Duplicate lesson">
          <Copy size={14} />
        </button>
        <button className="icon-btn danger" onClick={onDelete} title="Delete lesson">
          <Trash2 size={14} />
        </button>
      </div>

      {effectiveErrors && !(lesson.name || '').trim() && (
        <div className="field-error ml-16">Lesson name is required.</div>
      )}

      <div className="materials-stack">
        {materials.map((material, i) => (
          <MaterialBuilder
            key={material.id}
            material={material}
            index={i}
            total={materials.length}
            onChange={(mat) => updateMaterial(material.id, mat)}
            onMove={(dir) => moveMaterial(material.id, dir)}
            onDuplicate={() => duplicateMaterial(material.id)}
            onDelete={() => setDeleteTarget(material.id)}
            boardPrefix={boardPrefix}
            showErrors={effectiveErrors && material.type === 'notes'}
          />
        ))}

        {materials.length === 0 && (
          <div className="materials-empty">
            <span className="tiny muted">No materials yet — add notes, graphs, geometry, videos or files below.</span>
          </div>
        )}

        <div className="add-material-row">
          <span className="tiny muted">Add Material</span>
          {materialTypes.map((t) => (
            <button key={t.id} className="chip" onClick={() => addMaterial(t.id)}>
              <Plus size={13} /> {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lesson-card-foot">
        <button className="btn btn-primary btn-sm" onClick={saveLesson}>
          <Save size={14} /> Save Materials
        </button>
        <span className="tiny muted">Lesson materials are finalised with Save Materials before moving on.</span>
      </div>

      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete this material?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setMaterials(materials.filter((m) => m.id !== deleteTarget));
                setDeleteTarget(null);
              }}
            >
              Delete Material
            </Button>
          </>
        }
      >
        <p className="muted">This material and all of its content will be removed from the lesson. This cannot be undone.</p>
      </Modal>
    </div>
  );
}
