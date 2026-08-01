import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import AssessmentQuestionBuilder from '../../components/teacher/course-builder/AssessmentQuestionBuilder';
import { useTeacherCourses } from '../../context/TeacherCourseContext';
import { useToast } from '../../context/ToastContext';
import { teacherOwnedCourses } from '../../data/teacher/courses';
import { ASSESSMENT_KEY, readStore } from '../../data/teacher/courseStore';

function loadSavedQuestions(courseId) {
  const map = readStore(ASSESSMENT_KEY) || {};
  if (Array.isArray(map[courseId])) return map[courseId];
  return [];
}

export default function TeacherAssessmentQuestionsPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { created, updateCourse } = useTeacherCourses();
  const { showToast } = useToast();

  const course = useMemo(() => {
    const createdCourse = created.find((c) => c.id === courseId);
    if (createdCourse) return { ...createdCourse, created: true };
    const mock = teacherOwnedCourses.find((c) => c.id === courseId);
    if (mock) return { ...mock, created: false };
    return null;
  }, [created, courseId]);

  const [questions, setQuestions] = useState(() =>
    course?.created ? course.assessmentQuestions || [] : loadSavedQuestions(courseId),
  );

  const saveQuestions = () => {
    const invalid = questions.find(
      (q) => !(q.text || '').trim() || !(q.correctAnswer || '').trim(),
    );
    if (invalid) {
      showToast('Every question needs text and a correct answer (or a model answer for written questions).', 'error');
      return;
    }

    if (course?.created) {
      updateCourse(course.id, {
        assessmentQuestions: questions,
        assessmentStatus: questions.length > 0 ? 'ready' : 'pending',
      });
    } else {
      const map = readStore(ASSESSMENT_KEY) || {};
      map[course.id] = questions;
      try {
        localStorage.setItem(ASSESSMENT_KEY, JSON.stringify(map));
      } catch {
        /* storage unavailable */
      }
    }
    showToast('Assessment questions saved.', 'success');
    navigate('/teacher/courses');
  };

  if (!course) {
    return (
      <div className="page-shell">
        <div className="card empty">
          <div className="empty-icon"><Info size={30} /></div>
          <div className="empty-title">Course not found</div>
          <div className="empty-msg">This course could not be found.</div>
          <Link to="/teacher/courses" className="btn btn-secondary mt-16">
            <ArrowLeft size={15} /> Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="page-head">
        <div>
          <Link to="/teacher/courses" className="btn btn-ghost btn-sm mb-12">
            <ArrowLeft size={15} /> Back to Courses
          </Link>
          <h1 className="page-title">Assessment Questions</h1>
          <p className="page-subtitle">
            Create assessment questions for <span className="semibold">{course.name}</span>. Questions
            are optional and manually written by teachers.
          </p>
        </div>
      </div>

      <div className="card card-pad mb-16">
        <div className="flex items-center gap-8">
          <Info size={16} color="var(--primary)" />
          <span className="tiny muted">
            No AI generation or hints are used. These questions will be shown to students in the
            student portal once course synchronisation is connected.
          </span>
        </div>
      </div>

      <AssessmentQuestionBuilder
        questions={questions}
        onChange={setQuestions}
        onSkip={() => {
          updateCourse(course.id, { assessmentQuestions: questions, assessmentStatus: 'pending' });
          showToast('Assessment skipped — you can add questions later from the dashboard.', 'info');
          navigate('/teacher/courses');
        }}
        onSaveQuestions={saveQuestions}
        context={{ course: course.name }}
      />
    </div>
  );
}
