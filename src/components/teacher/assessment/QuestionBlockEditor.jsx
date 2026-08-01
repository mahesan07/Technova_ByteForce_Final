import { useState } from 'react';
import { GripVertical, Plus, Trash2, FileType, Sigma } from 'lucide-react';
import {
  nextUid,
  predefinedEquations,
  defaultGraphSettings,
  defaultGeometry,
  questionContentKinds,
  contentBlockEmpty,
} from '../../../data/teacher/courseStore';

function makeBlock(kind) {
  const block = { id: nextUid('qb'), kind };
  if (kind === 'text' || kind === 'formula') block.text = '';
  if (kind === 'graph') block.graphSettings = defaultGraphSettings();
  if (kind === 'geometry') block.geometry = defaultGeometry();
  if (kind === 'image') block.image = { fileName: '', fileType: '', previewUrl: '' };
  return block;
}

function BlockEditor({ block, onChange }) {
  if (block.kind === 'text') {
    return (
      <textarea
        className="input"
        rows={2}
        placeholder="Question text…"
        value={block.text || ''}
        onChange={(e) => onChange({ ...block, text: e.target.value })}
      />
    );
  }
  if (block.kind === 'formula') {
    return (
      <textarea
        className="input aq-formula-input"
        rows={2}
        placeholder="Formula or equation, e.g. x² + 2x − 3 = 0"
        value={block.text || ''}
        onChange={(e) => onChange({ ...block, text: e.target.value })}
      />
    );
  }
  if (block.kind === 'graph') {
    const gs = block.graphSettings || defaultGraphSettings();
    return (
      <div className="aq-block-embed">
        <span className="badge badge-purple">Graph</span>
        <label className="small muted">Equation</label>
        <select
          className="select mt-4"
          value={predefinedEquations.includes(gs.equation) ? gs.equation : 'y = x'}
          onChange={(e) => onChange({ ...block, graphSettings: { ...gs, equation: e.target.value } })}
        >
          {predefinedEquations.map((eq) => (
            <option key={eq} value={eq}>{eq}</option>
          ))}
        </select>
        <div className="tiny muted mt-8">Interactive graph rendered for students using the selected equation.</div>
      </div>
    );
  }
  if (block.kind === 'geometry') {
    const geo = block.geometry || defaultGeometry();
    const shapes = geo.shapes || [];
    return (
      <div className="aq-block-embed">
        <span className="badge badge-purple">Geometry</span>
        <div className="tiny muted mt-8">{shapes.length} shape{shapes.length === 1 ? '' : 's'} on the workspace.</div>
        <button
          type="button"
          className="btn btn-secondary btn-sm mt-8"
          onClick={() =>
            onChange({
              ...block,
              geometry: {
                ...geo,
                shapes: [
                  ...shapes,
                  { id: nextUid('sh'), kind: 'triangle', label: `Shape ${shapes.length + 1}`, color: '#2563eb', points: [[-3, -2], [0, 3], [3, -2]] },
                ],
              },
            })
          }
        >
          <Plus size={13} /> Add Shape
        </button>
        {shapes.length > 0 && (
          <button
            type="button"
            className="btn btn-ghost btn-sm mt-8"
            onClick={() => onChange({ ...block, geometry: { ...geo, shapes: shapes.slice(0, -1) } })}
          >
            <Trash2 size={13} /> Remove Last Shape
          </button>
        )}
      </div>
    );
  }
  if (block.kind === 'image') {
    const img = block.image || {};
    return (
      <div className="aq-block-embed">
        <span className="badge badge-purple">Image</span>
        <input
          className="input input-sm mt-8"
          placeholder="Image file name (upload connects to storage later)"
          value={img.fileName || ''}
          onChange={(e) => onChange({ ...block, image: { ...img, fileName: e.target.value } })}
        />
        <div className="thumb-placeholder mt-8" style={{ minHeight: 60 }}>
          <span className="tiny muted">Image preview placeholder</span>
        </div>
      </div>
    );
  }
  return null;
}

export default function QuestionBlockEditor({ blocks, onChange, showErrors }) {
  const [dragKind, setDragKind] = useState(null);
  const [hoverIndex, setHoverIndex] = useState(null);

  const addBlock = (kind, index = blocks.length) => {
    const next = [...blocks];
    next.splice(index, 0, makeBlock(kind));
    onChange(next);
  };

  const updateBlock = (id, patch) =>
    onChange(blocks.map((b) => (b.id === id ? patch : b)));

  const removeBlock = (id) => onChange(blocks.filter((b) => b.id !== id));

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!dragKind) return;
    const list = Array.from(e.currentTarget.querySelectorAll('.aq-block'));
    let index = list.length;
    list.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      if (e.clientY < rect.top + rect.height / 2 && index === list.length) index = i;
    });
    setHoverIndex(index);
  };

  const handleDrop = () => {
    if (dragKind && hoverIndex !== null) addBlock(dragKind, hoverIndex);
    setDragKind(null);
    setHoverIndex(null);
  };

  return (
    <div className="aq-blocks">
      <div className="small semibold mb-8">Question content blocks</div>

      <div className="aq-block-toolbar">
        {questionContentKinds.map((kind) => (
          <button
            key={kind.id}
            type="button"
            className={`chip ${kind.id === 'graph' || kind.id === 'geometry' ? 'aq-draggable' : ''}`}
            draggable={kind.id === 'graph' || kind.id === 'geometry'}
            onDragStart={(e) => {
              setDragKind(kind.id);
              e.dataTransfer.effectAllowed = 'copy';
            }}
            onDragEnd={() => setDragKind(null)}
            onClick={() => addBlock(kind.id)}
            title={kind.id === 'graph' || kind.id === 'geometry' ? 'Drag in, or click to add' : 'Add block'}
          >
            {kind.id === 'graph' ? <FileType size={13} /> : kind.id === 'geometry' ? <Sigma size={13} /> : <Plus size={13} />}
            {kind.label}
          </button>
        ))}
      </div>
      <div className="tiny muted mb-8">Graph and geometry blocks can be dragged into the list below, or added with the fallback buttons above.</div>

      <div
        className="aq-block-list"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onDragLeave={() => setHoverIndex(null)}
      >
        {blocks.map((block, i) => (
          <div
            key={block.id}
            className={`aq-block ${hoverIndex === i ? 'hover-target' : ''} ${contentBlockEmpty(block) ? 'is-empty' : ''}`}
          >
            <div className="aq-block-gutter">
              <GripVertical size={15} />
            </div>
            <div className="grow">
              <div className="aq-block-head">
                <span className="badge badge-purple">{questionContentKinds.find((k) => k.id === block.kind)?.label}</span>
                <div className="grow" />
                <button type="button" className="icon-btn danger" onClick={() => removeBlock(block.id)} title="Remove block">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="aq-block-body">
                <BlockEditor block={block} onChange={(b) => updateBlock(block.id, b)} />
              </div>
            </div>
          </div>
        ))}
        {blocks.length === 0 && (
          <div className="materials-empty">
            <span className="tiny muted">No content blocks yet — add text, formula, graph, geometry or image blocks above.</span>
          </div>
        )}
        {hoverIndex !== null && <div className="drop-indicator" />}
      </div>

      {showErrors && blocks.every(contentBlockEmpty) && !(blocks.length === 0) && (
        <div className="field-error mt-8">Fill in at least one content block.</div>
      )}
    </div>
  );
}
