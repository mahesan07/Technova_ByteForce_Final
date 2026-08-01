import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import StatusBadge from './StatusBadge';
import ProgressBar from './ProgressBar';
import Button from './Button';

const courseIconPaths = {
  algebra: 'M12 3v18M5 8h14M5 16h14M3 8v8M21 8v8',
  geometry: 'M12 2l10 18H2zM12 2v18M5 8l14 8M19 8L5 16',
  calculus: 'M4 20l6-8 4 5 6-9M4 4h16',
  statistics: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  probability: 'M12 2a10 10 0 0 1 10 10H12V2zM12 22a10 10 0 0 1-10-10h10v10z',
};

export default function CourseCard({ course, variant = 'learn', onStart }) {
  const levelTone = course.level === 'Advanced' ? 'orange' : course.level === 'Intermediate' ? 'blue' : 'green';
  const colorIndex = course.colorIndex ?? 0;
  const lessonTotal = Array.isArray(course.lessons) ? course.lessons.length : course.lessons || 0;
  const progress = typeof course.progress === 'number' ? course.progress : 0;
  const completed = course.completedLessons ?? Math.round((progress / 100) * lessonTotal);
  const recommendedTopic = course.recommendedTopic || (Array.isArray(course.lessons) && course.lessons[0]?.name) || 'Start the first lesson';

  return (
    <div className="card card-hover course-card">
      <div className="course-card-body">
        <div className="flex items-center gap-14" style={{ gap: 14 }}>
          <div className={`course-icon c-${colorIndex}`}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={courseIconPaths[course.iconKey] || courseIconPaths.algebra} />
            </svg>
          </div>
          <div className="grow">
            <h3 className="card-title">{course.name}</h3>
            <StatusBadge tone={levelTone}>{course.level}</StatusBadge>
          </div>
        </div>

        <p className="muted small mt-16">{course.tagline}</p>

        {variant === 'learn' ? (
          <>
            <div className="course-meta">
              <StatusBadge tone="blue">{completed}/{lessonTotal} lessons</StatusBadge>
              <StatusBadge tone="green">{progress}% complete</StatusBadge>
            </div>
            <ProgressBar value={progress} tone={progress >= 80 ? 'green' : 'blue'} className="mt-16" />
            <div className="flex justify-between mt-8 small muted">
              <span>{recommendedTopic}</span>
              <span className="faint">Recommended next</span>
            </div>
            <div className="mt-16">
              <Link to={`/student/learn/${course.id}`} className="btn btn-secondary btn-block">
                {progress > 0 ? 'Continue Learning' : 'Start Course'} <ArrowRight size={16} />
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="course-meta">
              <StatusBadge tone="blue">{course.practiceSets} practice sets</StatusBadge>
              <StatusBadge tone="green">{course.accuracy}% accuracy</StatusBadge>
              <StatusBadge tone="grey">{course.lastPractised}</StatusBadge>
            </div>

            <div className="info-row">
              <span className="k">Recommended topic</span>
              <span className="v">{course.recommendedTopic}</span>
            </div>

            <div className="mt-16">
              <Button block onClick={onStart} className="mt-16">
                <Play size={16} /> Start Practice
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
