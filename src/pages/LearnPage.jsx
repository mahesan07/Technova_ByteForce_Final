import { useMemo, useState } from 'react';
import { Search, BookOpen, ListFilter, GraduationCap, CheckCircle2, PlayCircle, ArrowDownUp } from 'lucide-react';
import { getAllCourses, courseProgressPct } from '../data/courseRepository';
import CourseCard from '../components/CourseCard';
import StatCard from '../components/StatCard';

const filters = ['All Courses', 'In Progress', 'Completed', 'Not Started', 'Recommended'];

const sortOptions = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'progress', label: 'Progress: high to low' },
  { id: 'name', label: 'Name (A–Z)' },
  { id: 'recent', label: 'Recently practised' },
];

const statusOf = (course) => course.status;

export default function LearnPage() {
  const [filter, setFilter] = useState('All Courses');
  const [sort, setSort] = useState('recommended');
  const [query, setQuery] = useState('');

  const enriched = useMemo(
    () =>
      getAllCourses().map((course) => {
        const pct = courseProgressPct(course);
        const lessonList = Array.isArray(course.lessons) ? course.lessons : [];
        const lessonTotal = lessonList.length || course.lessons || 0;
        const knownStatus =
          course.status === 'Completed' || course.status === 'In Progress' || course.status === 'Not Started'
            ? course.status
            : pct >= 100
              ? 'Completed'
              : pct > 0
                ? 'In Progress'
                : 'Not Started';
        return {
          ...course,
          progress: pct,
          lessons: lessonTotal,
          completedLessons: Math.round((pct / 100) * lessonTotal),
          status: knownStatus,
          lastPractised: course.lastPractised || 'Never',
          recommendedTopic:
            course.recommendedTopic || lessonList[0]?.name || 'Start the first lesson',
        };
      }),
    [],
  );

  const summary = useMemo(() => {
    const inProgress = enriched.filter((c) => statusOf(c) === 'In Progress').length;
    const completed = enriched.filter((c) => statusOf(c) === 'Completed').length;
    const notStarted = enriched.filter((c) => statusOf(c) === 'Not Started').length;
    const avg = enriched.length
      ? Math.round(enriched.reduce((sum, c) => sum + c.progress, 0) / enriched.length)
      : 0;
    return { inProgress, completed, notStarted, avg };
  }, [enriched]);

  const filtered = useMemo(() => {
    const recommendedIds = ['algebra', 'geometry'];
    let list = enriched.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));
    if (filter === 'In Progress') list = list.filter((c) => statusOf(c) === 'In Progress');
    else if (filter === 'Completed') list = list.filter((c) => statusOf(c) === 'Completed');
    else if (filter === 'Not Started') list = list.filter((c) => statusOf(c) === 'Not Started');
    else if (filter === 'Recommended') list = list.filter((c) => recommendedIds.includes(c.id));

    const sorted = [...list];
    if (sort === 'progress') sorted.sort((a, b) => b.progress - a.progress);
    else if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'recent') {
      const order = { 'Today': 0, 'Yesterday': 1, '5 days ago': 2, '3 days ago': 3, '1 week ago': 4, 'Never': 5 };
      sorted.sort((a, b) => (order[a.lastPractised] ?? 9) - (order[b.lastPractised] ?? 9));
    }
    return sorted;
  }, [filter, sort, query, enriched]);

  return (
    <div className="page-shell">
      <div className="page-head">
        <div>
          <h1 className="page-title">Learn</h1>
          <p className="page-subtitle">
            Work through structured courses at your own pace. Each course unlocks practice sets and
            graded assessments as you progress.
          </p>
        </div>
      </div>

      <div className="grid grid-4 mb-24">
        <StatCard icon={BookOpen} iconTone="blue" value={enriched.length} label="Courses enrolled" />
        <StatCard icon={PlayCircle} iconTone="orange" value={summary.inProgress} label="In progress" />
        <StatCard icon={CheckCircle2} iconTone="green" value={summary.completed} label="Completed" />
        <StatCard icon={GraduationCap} iconTone="purple" value={`${summary.avg}%`} label="Average course progress" />
      </div>

      <div className="flex wrap gap-12 items-center mb-24" style={{ justifyContent: 'space-between' }}>
        <div className="chips">
          {filters.map((f) => (
            <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <div className="flex gap-12 wrap items-center">
          <div className="select-wrap" style={{ position: 'relative' }}>
            <ListFilter size={15} style={{ position: 'absolute', left: 12, top: 11, color: 'var(--text-faint)' }} />
            <select
              className="select"
              style={{ paddingLeft: 34, width: 210 }}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort courses"
            >
              {sortOptions.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </div>
          <div style={{ position: 'relative', width: 260 }}>
            <Search size={17} style={{ position: 'absolute', left: 14, top: 12, color: 'var(--text-faint)' }} />
            <input
              className="input"
              style={{ paddingLeft: 40 }}
              placeholder="Search courses…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-3">
        {filtered.map((course) => (
          <CourseCard key={course.id} course={course} variant="learn" />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card mt-24">
          <div className="empty">
            <div className="empty-icon">
              <ArrowDownUp size={32} />
            </div>
            <h3 className="empty-title">No courses match your filter</h3>
            <p className="empty-msg">Try clearing the search or choosing a different filter.</p>
          </div>
        </div>
      )}
    </div>
  );
}
