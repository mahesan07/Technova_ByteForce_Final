import { Link } from 'react-router-dom';
import { BookOpen, Eye, Pencil, ClipboardList } from 'lucide-react';
import StatusBadge from '../StatusBadge';
import SetProgressBar from './SetProgressBar';
import { getSetCount, getChapterCount, getAssessmentCount } from '../../data/teacher/courseStore';

export default function TeacherCourseCard({ course, showAssessments = true }) {
  return (
    <div className="card card-hover card-pad course-card">
      <div className="flex items-center gap-12">
        <div className={`course-icon c-${course.colorIndex}`}>
          <BookOpen size={22} />
        </div>
        <div className="grow">
          <div className="semibold" style={{ fontSize: 16 }}>{course.name}</div>
          <div className="tiny muted">{course.level}</div>
        </div>
        <StatusBadge tone={course.status === 'Published' ? 'green' : 'orange'}>{course.status}</StatusBadge>
      </div>

      <div className="divider" />

      <p className="tiny muted mb-16" style={{ lineHeight: 1.5 }}>
        {course.description}
      </p>

      <SetProgressBar course={course} size="md" />

      <div className="grid grid-3 mt-16" style={{ gap: 10 }}>
        <div className="course-stat">
          <span className="v">{getSetCount(course)}</span>
          <span className="k">Sets</span>
        </div>
        <div className="course-stat">
          <span className="v">{getChapterCount(course)}</span>
          <span className="k">Chapters</span>
        </div>
        <div className="course-stat">
          <span className="v">{getAssessmentCount(course)}</span>
          <span className="k">Assessments</span>
        </div>
      </div>

      <div className="divider mt-16" />

      <div className="info-row">
        <span className="k">Enrolled students</span>
        <span className="v">{course.enrolled}</span>
      </div>
      <div className="info-row">
        <span className="k">Last updated</span>
        <span className="v">{course.lastUpdated}</span>
      </div>

      <div className="flex gap-10 mt-16 wrap">
        <Link to={`/teacher/courses/${course.id}`} className="btn btn-secondary btn-sm">
          <Eye size={14} /> View Course
        </Link>
        <Link to={`/teacher/courses/${course.id}/edit`} className="btn btn-primary btn-sm">
          <Pencil size={14} /> Edit Course
        </Link>
        {showAssessments && (
          <Link to={`/teacher/courses/${course.id}/assessment-questions`} className="btn btn-ghost btn-sm">
            <ClipboardList size={14} /> Assessments
          </Link>
        )}
      </div>
    </div>
  );
}
