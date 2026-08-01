export default function StatusBadge({ tone = 'grey', children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
