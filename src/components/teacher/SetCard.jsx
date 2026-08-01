import { Link } from 'react-router-dom';
import { BookOpen, ClipboardList, Eye } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import { getSetChapterCount, getSetAssessmentCount, setStatusTone } from '../../data/teacher/courseStore';

export default function SetCard({ courseId, set, index }) {
  const tone = setStatusTone(set.status);
  return (
    <article className="card card-pad set-card">
      <div className="flex items-center gap-12">
        <div className="set-number">{index + 1}</div>
        <div className="grow">
          <div className="semibold" style={{ fontSize: 15 }}>
            Set {set.number}{set.name ? ` — ${set.name}` : ''}
          </div>
          <div className="tiny muted">
            {set.difficulty}
            {set.description ? ` · ${set.description}` : ''}
          </div>
        </div>
        <StatusBadge tone={tone}>{set.status}</StatusBadge>
      </div>

      <div className="divider" />

      <div className="grid grid-2 mt-8" style={{ gap: 8 }}>
        <div className="course-stat">
          <span className="v">{getSetChapterCount(set)}</span>
          <span className="k">Chapters</span>
        </div>
        <div className="course-stat">
          <span className="v">{getSetAssessmentCount(set)}</span>
          <span className="k">Assessments</span>
        </div>
      </div>

      {set.assessmentQuestionCount > 0 && (
        <div className="mt-12">
          <span className="badge badge-green">Assessment Status: Questions Added</span>
          <span className="tiny muted ml-8">Draft questions saved: {set.assessmentQuestionCount}</span>
        </div>
      )}

      <div className="set-card-actions flex gap-10 mt-16 wrap">
        <Link to={`/teacher/courses/${courseId}/sets/${set.id}`} className="btn btn-secondary btn-sm">
          <Eye size={14} /> View Set
        </Link>
        <Link to={`/teacher/courses/${courseId}/sets/${set.id}/edit`} className="btn btn-primary btn-sm">
          <BookOpen size={14} /> Edit Set
        </Link>
        <Link to={`/teacher/courses/${courseId}/sets/${set.id}/assessments/create`} className="btn btn-secondary btn-sm ml-auto">
          <ClipboardList size={14} /> Manage Assessment
        </Link>
      </div>
    </article>
  );
}
