import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpenCheck, CheckCircle2, Plus, Trash2, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSession } from '../../../context/SessionContext';
import { mistakeNotebookData } from '../../../data/funTools/mistakeNotebookData';

const NOTEBOOK_KEY = 'curiomath_mistake_notebook';

function readNotebook() {
  try {
    const raw = localStorage.getItem(NOTEBOOK_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* storage unavailable */
  }
  return { entries: mistakeNotebookData, masteredIds: [], deletedIds: [] };
}

function writeNotebook(state) {
  try {
    localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable */
  }
}

export default function MistakeNotebookPage() {
  const { mistakes: practiceMistakes } = useSession();
  const [state, setState] = useState(() => readNotebook());
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ question: '', myAnswer: '', correctAnswer: '', course: '', topic: '', note: '' });

  const update = (patch) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      writeNotebook(next);
      return next;
    });
  };

  const entries = useMemo(() => {
    const custom = state.entries
      .filter((e) => !state.deletedIds.includes(e.id))
      .map((e) => ({
        ...e,
        fromPractice: false,
        mastered: state.masteredIds.includes(e.id),
      }));
    const practice = practiceMistakes
      .filter((m) => !state.deletedIds.includes(m.id))
      .map((m) => ({
        id: m.id,
        question: typeof m.question === 'string' ? m.question : JSON.stringify(m.question),
        myAnswer: '—',
        correctAnswer: 'Review the practice result',
        course: m.courseName || 'Practice',
        topic: 'Practice mistake',
        date: m.addedAt || '—',
        note: 'Saved automatically after practice.',
        mastered: state.masteredIds.includes(m.id),
        fromPractice: true,
      }));
    return [...practice, ...custom];
  }, [state, practiceMistakes]);

  const masteredCount = entries.filter((e) => e.mastered).length;

  const toggleMastered = (id) => {
    const masteredIds = state.masteredIds.includes(id)
      ? state.masteredIds.filter((x) => x !== id)
      : [...state.masteredIds, id];
    update({ masteredIds });
  };

  const removeEntry = (id) => update({ deletedIds: [...state.deletedIds, id] });

  const addEntry = () => {
    const q = form.question.trim();
    if (!q) return;
    const entry = {
      id: `mn-${Date.now()}`,
      question: q,
      myAnswer: form.myAnswer.trim() || '—',
      correctAnswer: form.correctAnswer.trim() || '—',
      course: form.course.trim() || 'General',
      topic: form.topic.trim() || 'Revision',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      note: form.note.trim() || 'Added from the notebook.',
      mastered: false,
    };
    update({ entries: [entry, ...state.entries] });
    setForm({ question: '', myAnswer: '', correctAnswer: '', course: '', topic: '', note: '' });
    setShowAdd(false);
  };

  return (
    <div className="page-shell">
      <Link to="/student/practice" className="back-link"><ArrowLeft size={15} /> Back to Practice</Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">Mistake Notebook</h1>
          <p className="page-subtitle">
            Every mistake is a chance to improve. Review errors, mark them mastered, and watch your
            accuracy climb.
          </p>
        </div>
        <div className="flex gap-10">
          <div className="stat-chip"><CheckCircle2 size={15} /> {masteredCount} mastered</div>
          <button className="btn btn-primary" onClick={() => setShowAdd((v) => !v)}>
            <Plus size={15} /> Add mistake
          </button>
          <button className="btn btn-ghost" onClick={() => update({ entries: mistakeNotebookData, masteredIds: [], deletedIds: [] })}>
            <RotateCcw size={15} /> Reset
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="card card-pad mb-16">
          <h3 className="section-title">Add a mistake</h3>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Question</label>
              <input className="input" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} placeholder="What did you get wrong?" />
            </div>
            <div className="form-field">
              <label className="form-label">My answer</label>
              <input className="input" value={form.myAnswer} onChange={(e) => setForm({ ...form, myAnswer: e.target.value })} />
            </div>
            <div className="form-field">
              <label className="form-label">Correct answer</label>
              <input className="input" value={form.correctAnswer} onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })} />
            </div>
            <div className="form-field">
              <label className="form-label">Course</label>
              <input className="input" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} />
            </div>
            <div className="form-field">
              <label className="form-label">Topic</label>
              <input className="input" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
            </div>
            <div className="form-field" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">What went wrong?</label>
              <textarea className="input" rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-10 mt-12">
            <button className="btn btn-primary" onClick={addEntry}>Save mistake</button>
            <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="card">
          <div className="empty">
            <div className="empty-icon"><BookOpenCheck size={30} /></div>
            <h3 className="empty-title">Notebook is empty</h3>
            <p className="empty-msg">Complete some practice or add a mistake to start building your notebook.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-2">
          {entries.map((entry) => (
            <div key={entry.id} className={`card card-pad mistake-card ${entry.mastered ? 'mastered' : ''}`}>
              <div className="flex justify-between items-center gap-10">
                <div className="flex gap-8 items-center">
                  <span className="tiny muted">{entry.course} · {entry.topic}</span>
                  {entry.fromPractice && <span className="badge-auto">From practice</span>}
                </div>
                <span className="tiny muted">{entry.date}</span>
              </div>
              <div className="semibold mt-8">{entry.question}</div>
              <div className="divider" />
              <div className="info-row">
                <span className="k">My answer</span>
                <span className="v err-text">{entry.myAnswer}</span>
              </div>
              <div className="info-row">
                <span className="k">Correct</span>
                <span className="v ok-text">{entry.correctAnswer}</span>
              </div>
              <p className="tiny muted mt-8">{entry.note}</p>
              <div className="flex gap-10 mt-12">
                <button className={`btn btn-sm ${entry.mastered ? 'btn-success' : 'btn-secondary'}`} onClick={() => toggleMastered(entry.id)}>
                  <CheckCircle2 size={14} /> {entry.mastered ? 'Mastered' : 'Mark mastered'}
                </button>
                <button className="icon-btn danger" title="Remove" onClick={() => removeEntry(entry.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
