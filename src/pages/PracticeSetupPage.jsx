import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Info, Play, Sparkles, TrendingUp, History, Target } from 'lucide-react';
import { courses, practiceLevels, timeDurations, questionCounts, questionTypes } from '../data/courses';
import StatusBadge from '../components/StatusBadge';
import Button from '../components/Button';

export default function PracticeSetupPage() {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const course = courses.find((c) => c.id === courseId) || courses[0];

  const [topic, setTopic] = useState(course.recommendedTopic);
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [duration, setDuration] = useState(20);
  const [count, setCount] = useState(10);
  const [types, setTypes] = useState(() => questionTypes.slice(0, 5).map((t) => t.id));
  const [includeMistakes, setIncludeMistakes] = useState(true);

  const estMinutes = useMemo(() => {
    const perQ = difficulty === 'Advanced' ? 2.4 : difficulty === 'Intermediate' ? 2 : 1.6;
    return Math.max(5, Math.round(count * perQ));
  }, [count, difficulty]);

  const toggleType = (id) => {
    setTypes((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  };

  const start = () => {
    const typeParams = types.join(',');
    navigate(
      `/student/practice/session/${course.id}?topic=${encodeURIComponent(topic)}&difficulty=${difficulty}&duration=${duration}&count=${count}&types=${typeParams}&mistakes=${includeMistakes}`,
    );
  };

  const levelTone = difficulty === 'Advanced' ? 'orange' : difficulty === 'Intermediate' ? 'blue' : 'green';

  return (
    <div className="page-shell" style={{ maxWidth: 1240 }}>
      <Link to="/student/practice" className="btn btn-ghost btn-sm mb-16">
        <ArrowLeft size={16} /> Back to Practice
      </Link>

      <div className="page-head">
        <div>
          <h1 className="page-title">Set up your practice</h1>
          <p className="page-subtitle">Choose your options below. Hints and explanations are always available in practice mode.</p>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 380px', alignItems: 'start' }}>
        <div className="flex-col gap-24">
          <div className="card card-pad">
            <div className="flex items-center gap-14" style={{ gap: 14 }}>
              <div className={`course-icon c-${course.colorIndex}`}>
                <Target size={26} />
              </div>
              <div className="grow">
                <h2 className="card-title" style={{ fontSize: 19 }}>{course.name}</h2>
                <p className="muted small">{course.tagline}</p>
              </div>
              <StatusBadge tone={levelTone}>{difficulty}</StatusBadge>
            </div>

            <div className="divider" />

            <div className="grid grid-2" style={{ gap: 12 }}>
              <div className="info-row">
                <span className="k">Estimated time</span>
                <span className="v">{estMinutes}–{estMinutes + 4} minutes</span>
              </div>
              <div className="info-row">
                <span className="k">Practice sets</span>
                <span className="v">{course.practiceSets} available</span>
              </div>
              <div className="info-row">
                <span className="k">Previous best</span>
                <span className="v">{course.prevBest}%</span>
              </div>
              <div className="info-row">
                <span className="k">Last practised</span>
                <span className="v">{course.lastPractised}</span>
              </div>
            </div>

            <div className="mt-16">
              <div className="flex items-center justify-between mb-8">
                <span className="small semibold">Recent performance</span>
                <span className="tiny muted">accuracy per session</span>
              </div>
              <div className="flex items-end gap-8" style={{ height: 64 }}>
                {course.recentPerformance.map((p, i) => (
                  <div key={i} className="grow flex flex-col items-center gap-8">
                    <span className="tiny semibold">{p}%</span>
                    <div
                      style={{
                        height: `${p}%`,
                        width: '100%',
                        maxHeight: 44,
                        borderRadius: 8,
                        background: p >= 80 ? 'var(--success)' : 'var(--primary)',
                        opacity: 0.85,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <h2 className="section-title">Practice options</h2>

            <div className="field">
              <label htmlFor="topic">Topic</label>
              <select id="topic" className="select" value={topic} onChange={(e) => setTopic(e.target.value)}>
                {course.topics.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Difficulty</label>
              <div className="chips">
                {practiceLevels.map((lvl) => (
                  <button
                    key={lvl.label}
                    className={`chip ${difficulty === lvl.label ? 'active' : ''}`}
                    onClick={() => setDifficulty(lvl.label)}
                    title={lvl.hint}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Time duration</label>
              <div className="chips">
                {timeDurations.map((t) => (
                  <button
                    key={t.value}
                    className={`chip ${duration === t.value ? 'active' : ''}`}
                    onClick={() => setDuration(t.value)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Question count</label>
              <div className="chips">
                {questionCounts.map((q) => (
                  <button key={q} className={`chip ${count === q ? 'active' : ''}`} onClick={() => setCount(q)}>
                    {q} questions
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Question types <span className="faint">(pick any combination)</span></label>
              <div className="chips">
                {questionTypes.map((qt) => (
                  <button
                    key={qt.id}
                    className={`chip ${types.includes(qt.id) ? 'active' : ''}`}
                    onClick={() => toggleType(qt.id)}
                  >
                    {qt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: '14px 18px', background: 'var(--surface-2)' }}>
              <label className="check-row justify-between">
                <span>
                  <span className="semibold small">Include questions from my Mistake Notebook</span>
                  <span className="tiny muted" style={{ display: 'block' }}>Refresh past mistakes ({course.id === 'algebra' ? 4 : 2} saved for this course)</span>
                </span>
                <span className={`toggle ${includeMistakes ? 'on' : ''}`} onClick={() => setIncludeMistakes((v) => !v)} role="switch" aria-checked={includeMistakes} />
              </label>
            </div>
          </div>
        </div>

        <div className="flex-col gap-24" style={{ position: 'sticky', top: 96 }}>
          <div className="card card-pad">
            <div className="flex items-center gap-12 mb-16">
              <div className="stat-icon blue" style={{ width: 42, height: 42, borderRadius: 12 }}>
                <Sparkles size={20} />
              </div>
              <div>
                <div className="semibold">Session summary</div>
                <div className="tiny muted">Everything below is mock data</div>
              </div>
            </div>
            <div className="info-row">
              <span className="k">Course</span>
              <span className="v">{course.name}</span>
            </div>
            <div className="info-row">
              <span className="k">Topic</span>
              <span className="v">{topic}</span>
            </div>
            <div className="info-row">
              <span className="k">Difficulty</span>
              <span className="v">{difficulty}</span>
            </div>
            <div className="info-row">
              <span className="k">Questions</span>
              <span className="v">{count}</span>
            </div>
            <div className="info-row">
              <span className="k">Time</span>
              <span className="v">{duration ? `${duration} minutes` : 'Untimed'}</span>
            </div>
            <div className="info-row">
              <span className="k">Question types</span>
              <span className="v">{types.length} selected</span>
            </div>

            <Button size="lg" block className="mt-16" onClick={start}>
              <Play size={18} /> Enter Practice
            </Button>
            <p className="tiny muted mt-8" style={{ textAlign: 'center' }}>
              Opens the interactive practice workspace
            </p>
          </div>

          <div className="card card-pad" style={{ background: 'var(--primary-soft)', borderColor: 'var(--primary-border)' }}>
            <div className="flex items-center gap-8 mb-12">
              <Info size={17} color="var(--primary)" />
              <span className="semibold small">Good to know</span>
            </div>
            <ul className="small muted" style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <li>Practice allows hints at any time.</li>
              <li>Practice gives full explanations.</li>
              <li>Practice is not an official assessment.</li>
              <li>AI assistance may be available.</li>
              <li>Answers are saved only as frontend mock data for now.</li>
            </ul>
          </div>

          <div className="card card-pad">
            <div className="flex items-center gap-12 mb-12">
              <div className="stat-icon orange" style={{ width: 42, height: 42, borderRadius: 12 }}>
                <History size={20} />
              </div>
              <div>
                <div className="semibold">Previous best</div>
                <div className="tiny muted">On this topic</div>
              </div>
            </div>
            <div className="stat-value" style={{ fontSize: 22 }}>{course.prevBest}%</div>
            <div className="flex items-center gap-8 mt-8 small" style={{ color: 'var(--success-hover)' }}>
              <TrendingUp size={15} /> 6% better than your last attempt
            </div>
            <div className="flex items-center gap-8 mt-8 tiny muted">
              <Clock size={13} /> Avg. time: {Math.max(6, estMinutes - 3)} min
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
