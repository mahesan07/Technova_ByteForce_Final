import { useEffect, useRef, useState } from 'react';
import JXG from 'jsxgraph';
import {
  Plus,
  Save,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  SkipForward,
  Pencil,
  Eye,
  Check,
  Info,
  X,
} from 'lucide-react';
import {
  makeQuestion,
  questionTypes,
  questionTypeLabel,
  defaultGraphSettings,
  defaultGeometry,
  equationFn,
} from '../../../data/teacher/courseStore';
import Modal from '../../Modal';
import Button from '../../Button';
import { useToast } from '../../../context/ToastContext';
import GraphMaterial from './GraphMaterial';
import GeometryMaterial from './GeometryMaterial';

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const MAX_CHOICES = 6;

function cloneWithNewIds(node) {
  if (Array.isArray(node)) return node.map(cloneWithNewIds);
  if (node && typeof node === 'object') {
    const out = {};
    Object.keys(node).forEach((k) => {
      out[k] = k === 'id' ? makeQuestion().id : cloneWithNewIds(node[k]);
    });
    return out;
  }
  return node;
}

function num(value, fallback) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

function GraphPreview({ settings, boardId }) {
  const gs = settings || defaultGraphSettings();
  const xMin = num(gs.xMin, -10);
  const xMax = num(gs.xMax, 10);
  const yMin = num(gs.yMin, -10);
  const yMax = num(gs.yMax, 10);
  const pointsKey = JSON.stringify(gs.points || []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const el = document.getElementById(boardId);
    if (!el) return undefined;

    let board;
    try {
      board = JXG.JSXGraph.initBoard(boardId, {
        boundingbox: [xMin, yMax, xMax, yMin],
        axis: gs.axis,
        grid: gs.grid,
        keepAspectRatio: true,
        showNavigation: false,
        showCopyright: false,
      });
    } catch {
      return undefined;
    }

    if (gs.title) {
      board.create('text', [xMin + 0.6, yMax - 0.8, gs.title], { fontSize: 14, color: '#0f172a' });
    }
    board.create('functiongraph', [equationFn(gs.equation), xMin, xMax], {
      strokeColor: '#2563eb',
      strokeWidth: 3,
    });
    (gs.points || []).forEach((p) => {
      try {
        board.create('point', [num(p.x, 0), num(p.y, 0)], {
          size: 4,
          color: p.color || '#f59e0b',
          name: p.label || '',
          fixed: true,
        });
      } catch {
        /* noop */
      }
    });

    return () => {
      try {
        JXG.JSXGraph.freeBoard(board);
      } catch {
        /* noop */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, xMin, xMax, yMin, yMax, gs.grid, gs.axis, gs.title, gs.equation, pointsKey]);

  return <div id={boardId} className="graph-workspace aq-preview-board" />;
}

function GeometryPreview({ geometry, boardId }) {
  const geo = geometry || defaultGeometry();
  const shapes = geo.shapes || [];
  const xMin = num(geo.xMin, -10);
  const xMax = num(geo.xMax, 10);
  const yMin = num(geo.yMin, -10);
  const yMax = num(geo.yMax, 10);
  const shapesKey = JSON.stringify(shapes);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const el = document.getElementById(boardId);
    if (!el) return undefined;

    let board;
    try {
      board = JXG.JSXGraph.initBoard(boardId, {
        boundingbox: [xMin, yMax, xMax, yMin],
        axis: true,
        grid: true,
        keepAspectRatio: true,
        showNavigation: false,
        showCopyright: false,
      });
    } catch {
      return undefined;
    }

    const elements = [];
    shapes.forEach((shape) => {
      const color = shape.color || '#2563eb';
      const points = shape.points || [];
      const makePoint = (coords) => {
        try {
          return board.create('point', coords, { size: 4, color, face: 'circle', fixed: true });
        } catch {
          return null;
        }
      };
      let element = null;
      if (shape.kind === 'point') {
        element = makePoint(points[0]);
      } else if (shape.kind === 'line') {
        element = board.create('line', points.map(makePoint), { strokeColor: color, strokeWidth: 2.5 });
      } else if (shape.kind === 'segment') {
        element = board.create('segment', points.map(makePoint), { strokeColor: color, strokeWidth: 2.5 });
      } else if (shape.kind === 'circle') {
        element = board.create('circle', points.map(makePoint), { strokeColor: color, strokeWidth: 2.5, fillColor: color, fillOpacity: 0.08 });
      } else if (shape.kind === 'rectangle') {
        const [a, c] = points;
        const rectObjs = [
          makePoint(a),
          board.create('point', [a[0], c[1]], { size: 2, visible: false }),
          makePoint(c),
          board.create('point', [c[0], a[1]], { size: 2, visible: false }),
        ];
        element = board.create('polygon', rectObjs, { strokeColor: color, strokeWidth: 2.5, fillColor: color, fillOpacity: 0.12 });
      } else {
        element = board.create('polygon', points.map(makePoint), { strokeColor: color, strokeWidth: 2.5, fillColor: color, fillOpacity: 0.12 });
      }
      if (element) elements.push(element);
    });

    return () => {
      try {
        JXG.JSXGraph.freeBoard(board);
      } catch {
        /* noop */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, xMin, xMax, yMin, yMax, shapesKey]);

  return <div id={boardId} className="graph-workspace aq-preview-board" />;
}

function answerLabel(type) {
  switch (type) {
    case 'descriptive':
      return 'Model answer';
    case 'matching':
      return 'Correct matches';
    case 'steps':
      return 'Correct order';
    case 'error':
      return 'Error and corrected step';
    case 'graph':
    case 'geometry':
      return 'Diagram / answer';
    default:
      return 'Correct answer';
  }
}

function QuestionCardBody({ question, boardPrefix }) {
  const text = (question.text || '').trim();

  return (
    <div>
      {text && <p className="aq-question-text">{text}</p>}

      {question.type === 'graph' && (
        <GraphPreview settings={question.graphSettings} boardId={`${boardPrefix}-graph`} />
      )}
      {question.type === 'geometry' && (
        <GeometryPreview geometry={question.geometry} boardId={`${boardPrefix}-geom`} />
      )}

      {question.type === 'mcq' && (
        <div className="aq-choices">
          {(question.options || []).map((opt, i) => {
            const correct =
              (opt || '').trim().toLowerCase() ===
              (question.correctAnswer || '').trim().toLowerCase();
            return (
              <div key={i} className={`aq-choice${correct ? ' aq-choice-correct' : ''}`}>
                <span className="aq-choice-key">{String.fromCharCode(65 + i)}</span>
                <span className="grow">{opt || `Option ${String.fromCharCode(65 + i)}`}</span>
                {correct && <Check size={16} />}
              </div>
            );
          })}
        </div>
      )}

      {question.type !== 'mcq' && (question.correctAnswer || '').trim() && (
        <div className="aq-answer">
          <div className="tiny muted semibold">{answerLabel(question.type)}</div>
          <div>{question.correctAnswer}</div>
        </div>
      )}

      {(question.explanation || '').trim() && (
        <div className="tiny muted mt-12">
          <span className="semibold">Explanation:</span> {question.explanation}
        </div>
      )}
    </div>
  );
}

export default function AssessmentQuestionBuilder({ questions, onChange, onSkip, onSaveQuestions, context }) {
  const { showToast } = useToast();
  const [draft, setDraft] = useState(() => makeQuestion());
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);
  const editorRef = useRef(null);

  const isEditing = editingId !== null;
  const editingIndex = isEditing ? questions.findIndex((q) => q.id === editingId) : -1;

  const scrollToEditor = () => {
    if (editorRef.current && typeof editorRef.current.scrollIntoView === 'function') {
      editorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const setDraftField = (patch) => setDraft((prev) => ({ ...prev, ...patch }));

  const setType = (type) => {
    setDraft((prev) => {
      let next = { ...prev, type };
      if (type === 'mcq' && next.options.length < 2) {
        next = { ...next, options: [...next.options, ''] };
      }
      if (type === 'graph' && !next.graphSettings) {
        next = { ...next, graphSettings: defaultGraphSettings() };
      }
      if (type === 'geometry' && !next.geometry) {
        next = { ...next, geometry: defaultGeometry() };
      }
      return next;
    });
  };

  const updateOption = (i, val) => {
    const options = [...(draft.options || [])];
    options[i] = val;
    setDraftField({ options });
  };

  const addOption = () => {
    if ((draft.options || []).length >= MAX_CHOICES) return;
    setDraftField({ options: [...(draft.options || []), ''] });
  };

  const removeOption = (i) => {
    if ((draft.options || []).length <= 2) return;
    setDraftField({ options: (draft.options || []).filter((_, idx) => idx !== i) });
  };

  const setCorrect = (i) => {
    setDraftField({ correctAnswer: (draft.options || [])[i] });
  };

  const resetEditor = () => {
    setDraft(makeQuestion());
    setEditingId(null);
  };

  const submit = () => {
    const text = (draft.text || '').trim();
    if (!text) {
      showToast('Question text is required before adding.', 'error');
      return;
    }

    let next;
    if (draft.type === 'mcq') {
      const options = (draft.options || []).map((o) => (o || '').trim()).filter(Boolean);
      if (options.length < 2) {
        showToast('MCQ questions need at least two choices.', 'error');
        return;
      }
      if (options.length > MAX_CHOICES) {
        showToast('MCQ questions allow at most six choices.', 'error');
        return;
      }
      const selected = (draft.correctAnswer || '').trim();
      const match = options.find((o) => o.toLowerCase() === selected.toLowerCase());
      if (!match) {
        showToast('Select the correct choice for this question.', 'error');
        return;
      }
      next = { ...draft, text, type: 'mcq', options, correctAnswer: match };
    } else {
      const answer = (draft.correctAnswer || '').trim();
      if (!answer) {
        showToast('Provide an answer for this question type.', 'error');
        return;
      }
      next = { ...draft, text, correctAnswer: answer };
    }

    if (isEditing) {
      onChange(
        questions.map((q) => (q.id === editingId ? next : q)),
      );
      showToast(`Question ${editingIndex + 1} updated.`, 'success');
    } else {
      onChange([...questions, next]);
      showToast('Question added.', 'success');
    }
    resetEditor();
  };

  const startEdit = (id) => {
    const q = questions.find((item) => item.id === id);
    if (!q) return;
    const copy = JSON.parse(JSON.stringify(q));
    if (copy.type === 'graph' && !copy.graphSettings) copy.graphSettings = defaultGraphSettings();
    if (copy.type === 'geometry' && !copy.geometry) copy.geometry = defaultGeometry();
    if (copy.type === 'mcq' && copy.options.length < 2) copy.options = ['', ''];
    setDraft(copy);
    setEditingId(id);
    scrollToEditor();
  };

  const cancelEdit = () => {
    resetEditor();
  };

  const duplicate = (id) => {
    const i = questions.findIndex((q) => q.id === id);
    if (i < 0) return;
    const next = [...questions];
    next.splice(i + 1, 0, cloneWithNewIds(questions[i]));
    onChange(next);
    showToast('Question duplicated.', 'info');
  };

  const move = (id, dir) => {
    const i = questions.findIndex((q) => q.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= questions.length) return;
    const next = [...questions];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const remove = () => {
    if (deleteTarget === null) return;
    onChange(questions.filter((q) => q.id !== deleteTarget));
    setDeleteTarget(null);
  };

  const preview = previewTarget !== null ? questions.find((q) => q.id === previewTarget) : null;

  return (
    <div>
      <div className="card card-pad mb-16">
        <div className="flex items-center gap-8">
          <Info size={16} color="var(--primary)" />
          <span className="tiny muted">
            Assessment questions are optional. Teachers manually create questions — no AI generation
            is used, and students will not see hints or answers in the student portal.
          </span>
        </div>
      </div>

      <div className="aq-editor" ref={editorRef}>
        <div className="aq-editor-head">
          <span className="semibold">Question Editor</span>
          {isEditing && (
            <span className="tiny muted">
              Editing Question {editingIndex + 1}
              <button className="btn btn-ghost btn-sm ml-8" onClick={cancelEdit}>
                <X size={13} /> Cancel
              </button>
            </span>
          )}
        </div>
        <div className="aq-editor-body">
          <div className="flex gap-12 wrap items-center">
            <div className="form-field grow">
              <label className="form-label">Answer type</label>
              <select className="select" value={draft.type} onChange={(e) => setType(e.target.value)}>
                {questionTypes.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
            <div className="form-field" style={{ width: 150 }}>
              <label className="form-label">Marks</label>
              <input
                className="input"
                type="number"
                min="1"
                value={draft.marks}
                onChange={(e) => setDraftField({ marks: e.target.value })}
              />
            </div>
            <div className="form-field" style={{ width: 150 }}>
              <label className="form-label">Difficulty</label>
              <select
                className="select"
                value={draft.difficulty}
                onChange={(e) => setDraftField({ difficulty: e.target.value })}
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field mt-16">
            <label className="form-label">Question text <span className="req">*</span></label>
            <textarea
              className="input"
              rows={2}
              placeholder="Type the question…"
              value={draft.text}
              onChange={(e) => setDraftField({ text: e.target.value })}
            />
          </div>

          {draft.type === 'mcq' && (
            <div className="form-field mt-16">
              <div className="flex items-center gap-8">
                <label className="form-label mb-0">Choices</label>
                {(draft.options || []).length >= MAX_CHOICES && (
                  <span className="tiny muted">Maximum six choices.</span>
                )}
              </div>
              {(draft.options || []).map((opt, oi) => (
                <div className="flex gap-8 mb-8" key={oi}>
                  <span className="aq-choice-key" style={{ lineHeight: '38px' }}>
                    {String.fromCharCode(65 + oi)}
                  </span>
                  <input
                    className="input grow"
                    placeholder={`Choice ${String.fromCharCode(65 + oi)}`}
                    value={opt}
                    onChange={(e) => updateOption(oi, e.target.value)}
                  />
                  <button
                    className="icon-btn danger"
                    title="Remove choice"
                    disabled={(draft.options || []).length <= 2}
                    onClick={() => removeOption(oi)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {(draft.options || []).length < MAX_CHOICES && (
                <button className="btn btn-secondary btn-sm" onClick={addOption}>
                  <Plus size={13} /> Add Choice
                </button>
              )}
              <div className="form-field mt-12">
                <label className="form-label">Correct choice <span className="req">*</span></label>
                <select
                  className="select"
                  value={draft.correctAnswer}
                  onChange={(e) => {
                    const i = (draft.options || []).indexOf(e.target.value);
                    setCorrect(i >= 0 ? i : 0);
                  }}
                >
                  <option value="">Select…</option>
                  {(draft.options || []).map((opt, oi) => (
                    <option key={oi} value={opt}>
                      {String.fromCharCode(65 + oi)} — {opt || `Choice ${String.fromCharCode(65 + oi)}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {draft.type !== 'mcq' && (
            <div className="form-field mt-16">
              <label className="form-label">{answerLabel(draft.type)} <span className="req">*</span></label>
              <textarea
                className="input"
                rows={draft.type === 'descriptive' || draft.type === 'steps' ? 3 : 2}
                placeholder={
                  draft.type === 'steps'
                    ? 'Step 1\nStep 2\nStep 3'
                    : draft.type === 'error'
                      ? 'The error is in step 2: it should be 4 instead of 6.'
                      : draft.type === 'graph' || draft.type === 'geometry'
                        ? 'Describe what students should read from the diagram, or the expected answer.'
                        : 'Type the expected answer…'
                }
                value={draft.correctAnswer}
                onChange={(e) => setDraftField({ correctAnswer: e.target.value })}
              />
            </div>
          )}

          {draft.type === 'graph' && (
            <div className="mt-16">
              <label className="form-label">Graph diagram (shown with the question)</label>
              <GraphMaterial
                value={draft.graphSettings}
                onChange={(graphSettings) => setDraftField({ graphSettings })}
                boardId={`aq-ed-${editingId || 'draft'}-graph`}
              />
            </div>
          )}

          {draft.type === 'geometry' && (
            <div className="mt-16">
              <label className="form-label">Geometry diagram (shown with the question)</label>
              <GeometryMaterial
                value={draft.geometry}
                onChange={(geometry) => setDraftField({ geometry })}
                boardId={`aq-ed-${editingId || 'draft'}-geom`}
              />
            </div>
          )}

          <div className="form-field mt-16">
            <label className="form-label">Explanation (optional)</label>
            <input
              className="input"
              placeholder="Shown after the student answers"
              value={draft.explanation}
              onChange={(e) => setDraftField({ explanation: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="aq-toolbar">
        <div className="aq-toolbar-left">
          <button className="btn btn-secondary" onClick={submit}>
            <Plus size={16} /> {isEditing ? 'Update Question' : 'Add Question'}
          </button>
          {onSaveQuestions && (
            <button className="btn btn-primary" onClick={onSaveQuestions}>
              <Save size={16} /> Save Questions
            </button>
          )}
        </div>
        <div className="aq-toolbar-right">
          {onSkip && (
            <button className="btn btn-ghost" onClick={onSkip}>
              <SkipForward size={16} /> Skip for Now
            </button>
          )}
        </div>
      </div>

      <div className="aq-section-head">
        <span className="semibold">Added Questions ({questions.length})</span>
      </div>

      {questions.length === 0 && (
        <div className="card aq-empty">
          No questions have been added yet. Create the first question using the editor above.
        </div>
      )}

      {questions.map((q, i) => (
        <div className="aq-card" key={q.id}>
          <div className="aq-card-head">
            <span className="aq-card-title">Question {i + 1}</span>
            <span className="badge badge-blue">{questionTypeLabel(q.type)}</span>
            <span className="badge badge-grey">{q.marks || 1} mark{q.marks === '1' ? '' : 's'}</span>
            <span className="badge badge-purple">{q.difficulty || 'Easy'}</span>
            <div className="aq-card-actions">
              <button className="icon-btn" onClick={() => startEdit(q.id)} title="Edit question">
                <Pencil size={14} />
              </button>
              <button className="icon-btn" onClick={() => duplicate(q.id)} title="Duplicate question">
                <Copy size={14} />
              </button>
              <button className="icon-btn danger" onClick={() => setDeleteTarget(q.id)} title="Delete question">
                <Trash2 size={14} />
              </button>
              <button className="icon-btn" disabled={i === 0} onClick={() => move(q.id, -1)} title="Move question up">
                <ArrowUp size={14} />
              </button>
              <button
                className="icon-btn"
                disabled={i === questions.length - 1}
                onClick={() => move(q.id, 1)}
                title="Move question down"
              >
                <ArrowDown size={14} />
              </button>
              <button className="icon-btn" onClick={() => setPreviewTarget(q.id)} title="Preview question">
                <Eye size={14} />
              </button>
            </div>
          </div>
          <div className="aq-card-body">
            <QuestionCardBody question={q} boardPrefix={`aq-${q.id}`} />
            <div className="aq-meta">
              {context?.course && (
                <span className="badge badge-grey">Course · {context.course}</span>
              )}
              {context?.set && <span className="badge badge-grey">Set · {context.set}</span>}
              {context?.chapter && <span className="badge badge-grey">Chapter · {context.chapter}</span>}
              {context?.lesson && <span className="badge badge-grey">Lesson · {context.lesson}</span>}
              {context?.topic && <span className="badge badge-grey">Topic · {context.topic}</span>}
            </div>
          </div>
        </div>
      ))}

      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete this question?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={remove}>
              Delete Question
            </Button>
          </>
        }
      >
        <p className="muted">This assessment question will be permanently removed. This cannot be undone.</p>
      </Modal>

      <Modal
        open={previewTarget !== null}
        onClose={() => setPreviewTarget(null)}
        title={preview ? `Preview — Question ${questions.findIndex((q) => q.id === preview.id) + 1}` : 'Preview'}
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setPreviewTarget(null)}>
            Close
          </Button>
        }
      >
        {preview && <QuestionCardBody question={preview} boardPrefix={`aq-pv-${preview.id}`} />}
      </Modal>
    </div>
  );
}
