import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, BookOpen } from 'lucide-react';
import SetEditor from '../../components/teacher/SetEditor';
import StatusBadge from '../../components/StatusBadge';
import { useTeacherCourses } from '../../context/TeacherCourseContext';
import { useToast } from '../../context/ToastContext';
import { getCourseById } from '../../data/teacher/teacherCourseService';
import { setStatusTone } from '../../data/teacher/courseStore';

export default function TeacherSetEditorPage() {
  const { courseId, setId } = useParams();
  const navigate = useNavigate();
  const { updateSet, addCourse } = useTeacherCourses();
  const { showToast } = useToast();

  const course = useMemo(() => getCourseById(courseId), [courseId]);
  const set = useMemo(() => course?.sets?.find((s) => s.id === setId) || null, [course, setId]);

  const [localSet, setLocalSet] = useState(null);
  const activeSet = localSet || set;

  if (!course || !activeSet) {
    return (
      <div className="page-shell">
        <div className="card empty">
          <div className="empty-icon"><BookOpen size={30} /></div>
          <div className="empty-title">Set not found</div>
          <div className="empty-msg">This set could not be found.</div>
          <Link to={`/teacher/courses/${courseId}`} className="btn btn-primary mt-16" style={{ margin: '16px auto 0' }}>
            Back to Course
          </Link>
        </div>
      </div>
    );
  }

  const save = () => {
    if (course.created) {
      updateSet(courseId, setId, activeSet);
    } else {
      addCourse({
        ...course,
        sets: (course.sets || []).map((s) => (s.id === setId ? activeSet : s)),
        owned: true,
      });
    }
    showToast(`Set ${activeSet.number} saved to “${course.name}”.`, 'success');
    navigate(`/teacher/courses/${courseId}/sets/${setId}`);
  };

  return (
    <div className="page-shell" style={{ maxWidth: 1240 }}>
      <div className="page-head">
        <div>
          <Link to={`/teacher/courses/${courseId}/sets/${setId}`} className="btn btn-ghost btn-sm" style={{ marginBottom: 10 }}>
            <ArrowLeft size={15} /> Set {set?.number} details
          </Link>
          <div className="flex items-center gap-10 wrap">
            <h1 className="page-title">Editing — Set {activeSet.number}{activeSet.name ? `: ${activeSet.name}` : ''}</h1>
            <StatusBadge tone={setStatusTone(activeSet.status)}>{activeSet.status}</StatusBadge>
          </div>
          <p className="page-subtitle">
            {course.name} · {activeSet.difficulty} · Chapters, lessons and materials for this set
          </p>
        </div>
        <button className="btn btn-primary" onClick={save}>
          <Save size={16} /> Save Set
        </button>
      </div>

      <div className="card card-pad mb-24">
        <SetEditor
          set={activeSet}
          onChange={setLocalSet}
          boardPrefix={`course-${courseId}-set-${setId}`}
          showErrors={false}
        />
      </div>
    </div>
  );
}
