import { CheckCircle2, Circle, FileText, MonitorPlay, Sigma, Shapes, Image, Lock } from 'lucide-react';

const materialIcon = (type) => {
  if (type === 'notes') return FileText;
  if (type === 'graph' || type === 'geometry') return Shapes;
  if (type === 'video') return MonitorPlay;
  if (type === 'formula') return Sigma;
  return Image;
};

export default function CourseLessonSidebar({
  course,
  progress,
  activeLessonId,
  activeMaterialId,
  onSelectMaterial,
}) {
  return (
    <aside className="course-sidebar">
      <div className="course-sidebar-head">
        <div className="tiny muted">Course content</div>
        <div className="semibold">{course.name}</div>
      </div>
      <div className="course-sidebar-list">
        {course.lessons.map((lesson) => {
          const lessonData = progress.lessonProgress.find((lp) => lp.lesson.id === lesson.id);
          const done = lessonData?.done ?? 0;
          const total = lessonData?.total ?? lesson.materials.length;
          const isActiveLesson = lesson.id === activeLessonId;
          return (
            <div key={lesson.id} className={`course-lesson ${isActiveLesson ? 'active' : ''}`}>
              <div className="course-lesson-head">
                <span className="course-lesson-icon">
                  {total > 0 && done === total ? <CheckCircle2 size={15} color="var(--success)" /> : <Circle size={15} color="var(--text-faint)" />}
                </span>
                <div className="grow">
                  <div className="small semibold">{lesson.name}</div>
                  <div className="tiny muted">{done}/{total} complete</div>
                </div>
              </div>
              <div className="course-material-list">
                {lesson.materials.map((material) => {
                  const Icon = materialIcon(material.type);
                  const isActive = material.id === activeMaterialId;
                  const isDone = progress.completed.includes(material.id);
                  return (
                    <button
                      key={material.id}
                      className={`course-material ${isActive ? 'active' : ''}`}
                      onClick={() => onSelectMaterial(lesson.id, material.id)}
                    >
                      <Icon size={14} />
                      <span className="grow">{material.title || material.name || 'Untitled material'}</span>
                      {isDone && <CheckCircle2 size={13} color="var(--success)" />}
                    </button>
                  );
                })}
                {lesson.materials.length === 0 && (
                  <div className="course-material course-material-empty">
                    <Lock size={13} />
                    <span className="tiny muted">No materials yet</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
