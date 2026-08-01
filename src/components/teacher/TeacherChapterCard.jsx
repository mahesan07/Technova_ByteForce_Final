import { Link } from 'react-router-dom';
import { Eye, Pencil, Copy, Trash2, BookOpen } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import { chapterStats, materialTypeSummary, setStatusTone } from '../../data/teacher/courseStore';

export default function TeacherChapterCard({
  courseId,
  setId,
  chapter,
  index,
  onDuplicate,
  onDelete,
}) {
  const stats = chapterStats(chapter);
  const summary = materialTypeSummary(chapter.materials);
  const tone = setStatusTone(chapter.status);

  return (
    <article className="card card-hover card-pad teacher-chapter-card">
      <div className="flex items-center gap-12">
        <div className="chapter-number" style={{ width: 40, height: 40, borderRadius: 12 }}>
          {chapter.number || index + 1}
        </div>
        <div className="grow">
          <div className="semibold" style={{ fontSize: 15 }}>
            Chapter {chapter.number || index + 1}{chapter.title ? ` — ${chapter.title}` : ' (Untitled)'}
          </div>
          <div className="tiny muted">
            {stats.materials} material{stats.materials === 1 ? '' : 's'}
            {chapter.lastUpdated ? ` · Updated ${chapter.lastUpdated}` : ''}
          </div>
        </div>
        <StatusBadge tone={tone}>{chapter.status || 'Draft'}</StatusBadge>
      </div>

      {chapter.description && (
        <p className="tiny muted mt-12" style={{ lineHeight: 1.5 }}>
          {chapter.description}
        </p>
      )}

      {summary.length > 0 && (
        <div className="flex gap-8 wrap mt-12">
          {summary.map((s) => (
            <span className="badge badge-purple" key={s.type}>
              {s.count} × {s.label}
            </span>
          ))}
        </div>
      )}

      <div className="divider mt-16" />

      <div className="flex gap-10 mt-16 wrap">
        <Link to={`/teacher/courses/${courseId}/sets/${setId}/chapters/${chapter.id}`} className="btn btn-secondary btn-sm">
          <Eye size={14} /> View Materials
        </Link>
        <Link to={`/teacher/courses/${courseId}/sets/${setId}/chapters/${chapter.id}/edit`} className="btn btn-primary btn-sm">
          <Pencil size={14} /> Edit
        </Link>
        <button className="btn btn-ghost btn-sm" onClick={() => onDuplicate(chapter)} title="Duplicate chapter">
          <Copy size={14} /> Duplicate
        </button>
        <button className="btn btn-danger-outline btn-sm" onClick={() => onDelete(chapter)} title="Delete chapter">
          <Trash2 size={14} /> Delete
        </button>
      </div>
      <div className="tiny muted mt-12 flex items-center gap-6">
        <BookOpen size={13} />
        Open this chapter to add or edit its notes, graphs, geometry, videos, formulas and files.
      </div>
    </article>
  );
}
