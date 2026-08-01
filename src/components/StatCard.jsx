export default function StatCard({ icon: Icon, iconTone = 'blue', value, label, hint, children }) {
  return (
    <div className="card card-hover stat-card">
      <div className={`stat-icon ${iconTone}`}>
        <Icon size={24} strokeWidth={2.2} />
      </div>
      <div className="grow">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {hint && <div className="stat-hint mt-8">{hint}</div>}
        {children}
      </div>
    </div>
  );
}
