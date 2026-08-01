import { ArrowUp, ArrowDown, Copy, Trash2, GripVertical } from 'lucide-react';
import { materialTypeLabel } from '../../../data/teacher/courseStore';
import NotesEditor from './NotesEditor';
import GraphMaterial from './GraphMaterial';
import GeometryMaterial from './GeometryMaterial';
import VideoMaterial from './VideoMaterial';
import FileMaterial from './FileMaterial';

export default function MaterialBuilder({
  material,
  index,
  total,
  onChange,
  onMove,
  onDuplicate,
  onDelete,
  boardPrefix,
  showErrors,
}) {
  const set = (patch) => onChange({ ...material, ...patch });

  const body = (() => {
    if (material.type === 'notes') {
      return (
        <NotesEditor
          blocks={material.blocks || []}
          onChange={(blocks) => set({ blocks })}
          errors={showErrors}
          boardPrefix={boardPrefix}
        />
      );
    }
    if (material.type === 'graph') {
      return (
        <GraphMaterial
          value={material.graphSettings}
          onChange={(graphSettings) => set({ graphSettings })}
          boardId={`${boardPrefix}-graph-${material.id}`}
        />
      );
    }
    if (material.type === 'geometry') {
      return (
        <GeometryMaterial
          value={material.geometry}
          onChange={(geometry) => set({ geometry })}
          boardId={`${boardPrefix}-geom-${material.id}`}
        />
      );
    }
    if (material.type === 'video') {
      return <VideoMaterial value={material.video} onChange={(video) => set({ video })} />;
    }
    if (material.type === 'file') {
      return <FileMaterial value={material.file} onChange={(file) => set({ file })} />;
    }
    if (material.type === 'formula') {
      return (
        <div className="formula-material">
          <div className="form-field">
            <label className="form-label">Formula or worked example text</label>
            <textarea
              className="input"
              rows={4}
              placeholder="Write the formula or a step-by-step worked example for this lesson…"
              value={material.formula?.text || ''}
              onChange={(e) => set({ formula: { ...(material.formula || {}), text: e.target.value } })}
            />
            {showErrors && !(material.formula?.text || '').trim() && (
              <div className="field-error mt-8">Formula text is required.</div>
            )}
          </div>
          {(material.formula?.text || '').trim() && (
            <div className="formula-preview">
              <span className="tiny muted">Preview</span>
              <div className="formula-preview-text">{material.formula.text}</div>
            </div>
          )}
        </div>
      );
    }
    return null;
  })();

  return (
    <div className="material-card">
      <div className="material-card-head">
        <span className="drag-handle" title="Drag to reorder (not yet enabled)">
          <GripVertical size={15} />
        </span>
        <span className="material-index">M{index + 1}</span>
        <span className="badge badge-purple">{materialTypeLabel(material.type)}</span>
        <input
          className="input input-sm material-title"
          placeholder="Material title (optional)"
          value={material.title || ''}
          onChange={(e) => set({ title: e.target.value })}
        />
        <div className="grow" />
        <button className="icon-btn" title="Move up" disabled={index === 0} onClick={() => onMove(-1)}>
          <ArrowUp size={14} />
        </button>
        <button
          className="icon-btn"
          title="Move down"
          disabled={index === total - 1}
          onClick={() => onMove(1)}
        >
          <ArrowDown size={14} />
        </button>
        <button className="icon-btn" title="Duplicate" onClick={onDuplicate}>
          <Copy size={14} />
        </button>
        <button className="icon-btn danger" title="Delete material" onClick={onDelete}>
          <Trash2 size={14} />
        </button>
      </div>
      <div className="material-card-body">{body}</div>
    </div>
  );
}
