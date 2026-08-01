const setComplete = (set) => set?.status === 'Published' || set?.status === 'Ready';

export default function SetProgressBar({ course, size = 'md' }) {
  const sets = Array.isArray(course?.sets) ? course.sets : [];
  const completed = sets.filter(setComplete).length;
  const percent = sets.length === 0 ? 0 : Math.round((completed / sets.length) * 100);

  return (
    <div className={`set-progress set-progress-${size}`}>
      <div className="set-progress-bar" title={`${completed} of ${sets.length} sets completed`}>
        {sets.map((set, i) => (
          <span
            key={set.id || i}
            className={`set-progress-seg ${setComplete(set) ? 'done' : ''}`}
          />
        ))}
      </div>
      <div className="set-progress-meta">
        {sets.length === 0 ? (
          <span className="tiny muted">No Sets added</span>
        ) : (
          <span className="tiny muted">
            {completed}/{sets.length} sets complete
          </span>
        )}
        <span className={`set-progress-pct ${percent === 100 ? 'full' : ''}`}>
          {percent}%
        </span>
      </div>
    </div>
  );
}
