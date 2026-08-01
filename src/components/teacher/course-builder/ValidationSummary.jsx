import { CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react';

export default function ValidationSummary({ items, note }) {
  const allOk = items.every((item) => item.ok);
  return (
    <div className="card card-pad mb-16">
      <div className="flex items-center gap-8 mb-12">
        {allOk ? (
          <CheckCircle size={18} color="var(--success)" />
        ) : (
          <XCircle size={18} color="var(--danger)" />
        )}
        <span className="semibold">
          {allOk ? 'Everything looks ready' : 'Complete the following before adding the course'}
        </span>
      </div>
      <div className="validation-list">
        {items.map((item) => (
          <div className={`validation-item ${item.ok ? 'ok' : 'bad'}`} key={item.id}>
            {item.ok ? (
              <CheckCircle size={15} color="var(--success)" />
            ) : (
              <AlertCircle size={15} color="var(--danger)" />
            )}
            <span className="grow">{item.label}</span>
            {!item.ok && item.hint && <span className="tiny muted">{item.hint}</span>}
          </div>
        ))}
      </div>
      {note && (
        <div className="flex items-center gap-8 mt-12 tiny muted">
          <Info size={14} /> {note}
        </div>
      )}
    </div>
  );
}
