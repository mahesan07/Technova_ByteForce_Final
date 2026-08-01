export default function ProgressBar({ value = 0, tone = 'blue', height = 8, className = '' }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={`progress ${className}`} style={{ height }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={`progress-fill ${tone === 'green' ? 'green' : tone === 'orange' ? 'orange' : tone === 'red' ? 'red' : ''}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
