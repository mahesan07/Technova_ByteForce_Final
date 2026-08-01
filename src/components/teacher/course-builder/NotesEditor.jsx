import { useMemo, useRef, useState } from 'react';
import {
  Bold, Italic, Underline, Undo2, Redo2, Heading, AlignLeft, List, ListOrdered,
  Sigma, GripVertical, ArrowUp, ArrowDown, Copy, Trash2, FileType, Move,
} from 'lucide-react';
import { nextUid, defaultGraphSettings, defaultGeometry, notesBlocksEmpty } from '../../../data/teacher/courseStore';
import GraphMaterial from './GraphMaterial';
import GeometryMaterial from './GeometryMaterial';

const kindPlaceholder = {
  h2: 'Heading text (rendered as a section heading)',
  p: 'Write paragraph text. Use **bold**, *italic* or __underline__ markers.',
  ul: 'List item',
  ol: 'List item',
  formula: 'e.g. x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
};

function renderInline(text) {
  const tokens = text.split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g);
  return tokens.map((token, i) => {
    if (!token) return null;
    if (token.startsWith('**') && token.endsWith('**')) return <strong key={i}>{token.slice(2, -2)}</strong>;
    if (token.startsWith('__') && token.endsWith('__')) return <u key={i}>{token.slice(2, -2)}</u>;
    if (token.startsWith('*') && token.endsWith('*')) return <em key={i}>{token.slice(1, -1)}</em>;
    return <span key={i}>{token}</span>;
  });
}

function BlockPreview({ kind, text }) {
  if (!text) return null;
  if (kind === 'h2') return <div className="note-preview-h2">{renderInline(text)}</div>;
  if (kind === 'ul') return <div className="note-preview-ul">{renderInline(text)}</div>;
  if (kind === 'ol') return <div className="note-preview-ol">{renderInline(text)}</div>;
  if (kind === 'formula') return <div className="note-preview-formula">{text}</div>;
  return <div className="note-preview-p">{renderInline(text)}</div>;
}

export default function NotesEditor({ blocks, onChange, errors, boardPrefix = 'notes' }) {
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const activeElRef = useRef(null);
  const [dragId, setDragId] = useState(null);
  const [dragAdd, setDragAdd] = useState(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const containerRef = useRef(null);

  const commit = (next) => {
    setPast((prev) => [...prev, blocks]);
    setFuture([]);
    onChange(next);
  };

  const updateBlock = (id, patch) => {
    onChange(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const addBlock = (kind, index = blocks.length) => {
    let block;
    if (kind === 'graph') {
      block = { id: nextUid('nb'), kind: 'graph', graphSettings: defaultGraphSettings() };
    } else if (kind === 'geometry') {
      block = { id: nextUid('nb'), kind: 'geometry', geometry: defaultGeometry() };
    } else {
      block = { id: nextUid('nb'), kind, text: '' };
    }
    const next = [...blocks];
    next.splice(index, 0, block);
    commit(next);
  };

  const removeBlock = (id) => commit(blocks.filter((b) => b.id !== id));

  const duplicateBlock = (id) => {
    const i = blocks.findIndex((b) => b.id === id);
    if (i < 0) return;
    const copy = JSON.parse(JSON.stringify(blocks[i]));
    copy.id = nextUid('nb');
    const next = [...blocks];
    next.splice(i + 1, 0, copy);
    commit(next);
  };

  const moveBlock = (id, dir) => {
    const i = blocks.findIndex((b) => b.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    commit(next);
  };

  const moveTo = (id, to) => {
    const i = blocks.findIndex((b) => b.id === id);
    if (i < 0) return;
    const next = [...blocks];
    const [block] = next.splice(i, 1);
    next.splice(to, 0, block);
    commit(next);
  };

  const applyFormat = (marker) => {
    const el = activeElRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start === end) return;
    const selected = el.value.slice(start, end);
    const nextText = el.value.slice(0, start) + marker + selected + marker + el.value.slice(end);
    updateBlock(activeId, { text: nextText });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + marker.length, start + marker.length + selected.length);
    });
  };

  const resize = (el) => {
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!dragId && !dragAdd) return;
    const container = containerRef.current;
    if (!container) return;
    const children = Array.from(container.querySelectorAll('.note-block'));
    let index = children.length;
    for (let i = 0; i < children.length; i += 1) {
      const rect = children[i].getBoundingClientRect();
      if (e.clientY < rect.top + rect.height / 2) {
        index = i;
        break;
      }
    }
    setHoverIndex(index);
  };

  const handleDrop = () => {
    if (dragId && hoverIndex !== null) {
      moveTo(dragId, hoverIndex);
    } else if (dragAdd && hoverIndex !== null) {
      addBlock(dragAdd, hoverIndex);
    }
    setDragId(null);
    setDragAdd(null);
    setHoverIndex(null);
  };

  const empty = useMemo(() => notesBlocksEmpty(blocks), [blocks]);

  return (
    <div className="notes-editor">
      <div className="notes-toolbar">
        <div className="toolbar-group">
          <button className="toolbar-btn" title="Bold (**…**)" onClick={() => applyFormat('**')}>
            <Bold size={15} />
          </button>
          <button className="toolbar-btn" title="Italic (*…*)" onClick={() => applyFormat('*')}>
            <Italic size={15} />
          </button>
          <button className="toolbar-btn" title="Underline (__…__)" onClick={() => applyFormat('__')}>
            <Underline size={15} />
          </button>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group">
          <button className="toolbar-btn" title="Heading" onClick={() => addBlock('h2')}>
            <Heading size={15} /> Heading
          </button>
          <button className="toolbar-btn" title="Paragraph" onClick={() => addBlock('p')}>
            <AlignLeft size={15} /> Paragraph
          </button>
          <button className="toolbar-btn" title="Bulleted list" onClick={() => addBlock('ul')}>
            <List size={15} /> Bullets
          </button>
          <button className="toolbar-btn" title="Numbered list" onClick={() => addBlock('ol')}>
            <ListOrdered size={15} /> Numbered
          </button>
          <button className="toolbar-btn" title="Formula text" onClick={() => addBlock('formula')}>
            <Sigma size={15} /> Formula
          </button>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group toolbar-drag-group">
          <span className="toolbar-hint">
            <Move size={13} /> Drag into the editor
          </span>
          <button
            className="toolbar-btn toolbar-draggable"
            title="Insert interactive graph"
            draggable
            onDragStart={(e) => {
              setDragAdd('graph');
              e.dataTransfer.effectAllowed = 'copy';
            }}
            onDragEnd={() => setDragAdd(null)}
          >
            <FileType size={15} /> Graph
          </button>
          <button
            className="toolbar-btn toolbar-draggable"
            title="Insert interactive geometry workspace"
            draggable
            onDragStart={(e) => {
              setDragAdd('geometry');
              e.dataTransfer.effectAllowed = 'copy';
            }}
            onDragEnd={() => setDragAdd(null)}
          >
            <RulerIcon size={15} /> Geometry
          </button>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group">
          <button
            className="toolbar-btn"
            title="Undo"
            disabled={past.length === 0}
            onClick={() => {
              const prev = past[past.length - 1];
              if (!prev) return;
              setPast((p) => p.slice(0, -1));
              setFuture((f) => [blocks, ...f]);
              onChange(prev);
            }}
          >
            <Undo2 size={15} />
          </button>
          <button
            className="toolbar-btn"
            title="Redo"
            disabled={future.length === 0}
            onClick={() => {
              const nxt = future[0];
              if (!nxt) return;
              setFuture((f) => f.slice(1));
              setPast((p) => [...p, blocks]);
              onChange(nxt);
            }}
          >
            <Redo2 size={15} />
          </button>
        </div>
      </div>

      <div
        className="notes-canvas"
        ref={containerRef}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onDragLeave={() => setHoverIndex(null)}
      >
        {blocks.map((block, i) => (
          <div
            key={block.id ?? i}
            className={`note-block ${hoverIndex === i ? 'hover-target' : ''}`}
            draggable
            onDragStart={(e) => {
              setDragId(block.id);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragEnd={() => setDragId(null)}
          >
            <div className="note-block-gutter">
              <span className="drag-handle"><GripVertical size={15} /></span>
              <div className="note-block-actions">
                <button title="Move up" disabled={i === 0} onClick={() => moveBlock(block.id, -1)}>
                  <ArrowUp size={14} />
                </button>
                <button title="Move down" disabled={i === blocks.length - 1} onClick={() => moveBlock(block.id, 1)}>
                  <ArrowDown size={14} />
                </button>
                <button title="Duplicate" onClick={() => duplicateBlock(block.id)}>
                  <Copy size={14} />
                </button>
                <button className="danger" title="Delete" onClick={() => removeBlock(block.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="note-block-body">
              {block.kind === 'graph' ? (
                <GraphMaterial
                  value={block.graphSettings}
                  onChange={(gs) => updateBlock(block.id, { graphSettings: gs })}
                  boardId={`${boardPrefix}-graph-${block.id}`}
                  showDelete
                />
              ) : block.kind === 'geometry' ? (
                <GeometryMaterial
                  value={block.geometry}
                  onChange={(g) => updateBlock(block.id, { geometry: g })}
                  boardId={`${boardPrefix}-geom-${block.id}`}
                />
              ) : (
                <>
                  <textarea
                    className="note-textarea"
                    rows={2}
                    placeholder={kindPlaceholder[block.kind]}
                    value={block.text}
                    onFocus={(e) => {
                      setActiveId(block.id);
                      activeElRef.current = e.target;
                    }}
                    onInput={(e) => resize(e.target)}
                    onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                  />
                  <BlockPreview kind={block.kind} text={block.text} />
                </>
              )}
            </div>
          </div>
        ))}

        {blocks.length === 0 && (
          <div className="notes-empty">
            <AlignLeft size={20} />
            <div>No content yet. Use the toolbar above to add notes, formula text, or drag a Graph / Geometry block into the editor.</div>
          </div>
        )}
        {hoverIndex !== null && <div className="drop-indicator" />}
      </div>

      {errors && empty && (
        <div className="field-error mt-8">Notes are required before this lesson can be saved.</div>
      )}
    </div>
  );
}

function RulerIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM7 7v3M11 7v2M15 7v3" />
    </svg>
  );
}
