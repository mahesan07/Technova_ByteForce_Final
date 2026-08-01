import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, ClipboardList, BookOpen, Layers } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import MaterialViewer from '../../components/teacher/MaterialViewer';
import { getCourseById } from '../../data/teacher/teacherCourseService';
import { setStatusTone, getSetChapterCount, getSetAssessmentCount } from '../../data/teacher/courseStore';

export default function TeacherSetDetailsPage() {
  const { courseId, setId } = useParams();
  const course = useMemo(() => getCourseById(courseId), [courseId]);
  const set = useMemo(
    () => course?.sets?.find((s) => s.id === setId) || null,
    [course, setId],
  );

  if (!course || !set) {
    return (
      <div className="page-shell">
        <div className="card empty">
          <div className="empty-icon"><BookOpen size={30} /></div>
          <div className="empty-title">Set not found</div>
          <div className="empty-msg">This set could not be found in the course.</div>
          <Link to={`/teacher/courses/${courseId}`} className="btn btn-primary mt-16" style={{ margin: '16px auto 0' }}>
            Back to Course
          </Link>
        </div>
      </div>
    );
  }

  const chapterCount = getSetChapterCount(set);
  const assessmentCount = getSetAssessmentCount(set);

  return (
    <div className="page-shell" style={{ maxWidth: 1240 }}>
      <div className="page-head">
        <div>
          <Link to={`/teacher/courses/${courseId}`} className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }}>
            <ArrowLeft size={15} /> {course.name}
          </Link>
          <div className="flex items-center gap-10 wrap">
            <h1 className="page-title">Set {set.number}{set.name ? ` — ${set.name}` : ''}</h1>
            <StatusBadge tone={setStatusTone(set.status)}>{set.status}</StatusBadge>
          </div>
          <p className="page-subtitle">
            {set.difficulty} · {chapterCount} chapter{chapterCount === 1 ? '' : 's'} · {assessmentCount} assessment{assessmentCount === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex gap-10">
          <Link to={`/teacher/courses/${courseId}/sets/${setId}/assessments/create`} className="btn btn-secondary">
            <ClipboardList size={16} /> New Assessment
          </Link>
          <Link to={`/teacher/courses/${courseId}/sets/${setId}/edit`} className="btn btn-primary">
            <Pencil size={16} /> Edit Set
          </Link>
        </div>
      </div>

      {set.description && (
        <div className="card card-pad mb-24">
          <p className="muted" style={{ lineHeight: 1.6 }}>{set.description}</p>
        </div>
      )}

      {chapterCount === 0 ? (
        <div className="card empty">
          <div className="empty-icon"><Layers size={30} /></div>
          <div className="empty-title">No content yet</div>
          <div className="empty-msg">This set has no chapters yet. Edit the set to add chapters and materials.</div>
          <Link to={`/teacher/courses/${courseId}/sets/${setId}/edit`} className="btn btn-primary mt-16">
            <Pencil size={16} /> Edit Set
          </Link>
        </div>
      ) : (
        (set.chapters || []).map((chapter, ci) => (
          <div className="card card-pad mb-16" key={chapter.id}>
            <div className="chapter-head">
              <span className="chapter-number">{ci + 1}</span>
              <div className="grow">
                <div className="semibold" style={{ fontSize: 15 }}>{chapter.title}</div>
              </div>
            </div>
            <div className="divider" />
            {(chapter.materials || []).length > 0 ? (
              <div className="mv-lesson-materials">
                {(chapter.materials || []).map((material) => (
                  <MaterialViewer key={material.id} material={material} />
                ))}
              </div>
            ) : (
              <div className="tiny muted">No materials in this chapter yet.</div>
            )}
          </div>
        ))
      )}

      <div className="card-head">
        <h2 className="section-title">
          <ClipboardList size={19} /> Assessments
        </h2>
        <Link to={`/teacher/courses/${courseId}/sets/${setId}/assessments/create`} className="btn btn-secondary btn-sm">
          <ClipboardList size={15} /> New Assessment
        </Link>
      </div>
      <div className="card card-pad mb-24">
        {set.assessmentQuestionCount > 0 && (
          <div className="flex items-center gap-8 mb-12" style={{ alignItems: 'center' }}>
            <span className="badge badge-green">Assessment Status: Questions Added</span>
            <span className="tiny muted">Draft questions saved: {set.assessmentQuestionCount}</span>
          </div>
        )}
        {(set.assessments || []).length > 0 ? (
          (set.assessments || []).map((assessment) => (
            <div className="list-row" key={assessment.id}>
              <div className="stat-icon blue" style={{ width: 40, height: 40, borderRadius: 12 }}>
                <ClipboardList size={18} />
              </div>
              <div className="grow">
                <div className="semibold small">{assessment.title}</div>
                <div className="tiny muted">
                  {(assessment.questions || []).length} questions
                  {assessment.durationMin ? ` · ${assessment.durationMin} min` : ''}
                  {assessment.date ? ` · ${assessment.date}` : ''}
                </div>
              </div>
              <StatusBadge tone={setStatusTone(assessment.status)}>{assessment.status || 'Draft'}</StatusBadge>
            </div>
          ))
        ) : (
          <div className="empty">
            <div className="empty-icon"><ClipboardList size={30} /></div>
            <div className="empty-title">No assessments for this set</div>
            <div className="empty-msg">Create the first assessment for Set {set.number}.</div>
          </div>
        )}
      </div>
    </div>
  );
}
