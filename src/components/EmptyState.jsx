export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">{Icon && <Icon size={32} />}</div>
      <h3 className="empty-title">{title}</h3>
      {message && <p className="empty-msg">{message}</p>}
      {action && <div className="mt-16">{action}</div>}
    </div>
  );
}
