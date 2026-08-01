import { Link } from 'react-router-dom';
import {
  CalendarClock, Clock, FileQuestion, ClipboardList, CheckCircle2, BookOpen, MessageSquare,
  AlertTriangle, Sigma, ArrowRight,
} from 'lucide-react';
import { assessments } from '../data/assessments';
import StatusBadge from '../components/StatusBadge';

const groupMeta = {
  available: { label: 'Available Now', tone: 'green', icon: ClipboardList },
  upcoming: { label: 'Upcoming', tone: 'blue', icon: CalendarClock },
  completed: { label: 'Completed', tone: 'grey', icon: CheckCircle2 },
  missed: { label: 'Missed', tone: 'red', icon: AlertTriangle },
};

export default function AssessmentsPage() {
  return (
    <div className="page-shell">
      <div className="page-head">
        <div>
          <h1 className="page-title">Assessments</h1>
          <p className="page-subtitle">
            Official graded assessments. No AI assistance, hints or formula tools are available
            during an assessment, and answers are final after submission.
          </p>
        </div>
      </div>

      <div className="card card-pad mb-24" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger-border)' }}>
        <div className="flex items-center gap-12">
          <AlertTriangle size={18} color="var(--danger)" />
          <p className="small" style={{ color: 'var(--text)' }}>
            <strong>Assessment rules:</strong> leaving the assessment page may submit your attempt.
            The assessment auto-submits when the timer ends.
          </p>
        </div>
      </div>

      {['available', 'upcoming', 'completed', 'missed'].map((group) => {
        const list = assessments.filter((a) => a.group === group);
        if (list.length === 0) return null;
        const meta = groupMeta[group];
        const Icon = meta.icon;
        return (
          <div className="mb-24" key={group}>
            <h2 className="section-title">
              <Icon size={18} color={group === 'available' ? 'var(--success)' : group === 'missed' ? 'var(--danger)' : 'var(--primary)'} />
              {meta.label}
              <span className="badge badge-grey">{list.length}</span>
            </h2>
            <div className="grid grid-2">
              {list.map((a) => (
                <AssessmentCard key={a.id} assessment={a} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AssessmentCard({ assessment: a }) {
  const canEnter = a.group === 'available';
  const canViewResult = a.group === 'completed' && a.resultStatus === 'Published';
  const canViewFeedback = a.group === 'completed';

  return (
    <div className="card card-hover card-pad">
      <div className="flex items-start justify-between gap-12">
        <div className="flex items-center gap-12">
          <div className="stat-icon" style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--surface-3)', color: 'var(--text-muted)' }}>
            <Sigma size={22} />
          </div>
          <div>
            <h3 className="card-title">{a.name}</h3>
            <p className="card-sub">{a.course} · {a.topic}</p>
          </div>
        </div>
        <StatusBadge tone={a.status === 'Completed' ? 'green' : a.status === 'Missed' ? 'red' : a.status === 'Scheduled' ? 'blue' : 'orange'}>
          {a.status}
        </StatusBadge>
      </div>

      <div className="divider" />

      <div className="grid grid-2" style={{ gap: 4 }}>
        <DetailRow icon={CalendarClock} label="Date & start" value={`${a.date} · ${a.startTime}`} />
        <DetailRow icon={Clock} label="Duration" value={`${a.durationMin} minutes`} />
        <DetailRow icon={FileQuestion} label="Questions" value={`${a.questions} · ${a.marks} marks`} />
        <DetailRow icon={ClipboardList} label="Result" value={a.resultStatus} />
        <DetailRow icon={AlertTriangle} label="Attempts" value={`${a.attemptLimit} attempt allowed`} />
        <DetailRow icon={CalendarClock} label="Closes at" value={a.closeTime} />
      </div>

      <div className="btn-group mt-16">
        <Link to={`/student/assessments/${a.id}/instructions`} className="btn btn-secondary btn-sm">
          <BookOpen size={15} /> View Instructions
        </Link>
        {canEnter && (
          <Link to={`/student/assessments/${a.id}/instructions`} className="btn btn-primary btn-sm">
            Enter Assessment <ArrowRight size={15} />
          </Link>
        )}
        {canViewResult && (
          <Link to={`/student/assessments/${a.id}/result`} className="btn btn-secondary btn-sm">
            <ClipboardList size={15} /> View Result
          </Link>
        )}
        {canViewFeedback && (
          <Link to={`/student/assessments/${a.id}/result`} className="btn btn-ghost btn-sm">
            <MessageSquare size={15} /> View Feedback
          </Link>
        )}
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="info-row">
      <span className="k flex items-center gap-8">
        <Icon size={14} /> {label}
      </span>
      <span className="v">{value}</span>
    </div>
  );
}
