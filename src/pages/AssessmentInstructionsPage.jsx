import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Clock, FileQuestion, CalendarClock, ShieldAlert, AlertTriangle, Lock, ArrowRight,
} from 'lucide-react';
import { assessments } from '../data/assessments';
import StatusBadge from '../components/StatusBadge';
import Button from '../components/Button';

const ruleIcons = [ShieldAlert, ShieldAlert, ShieldAlert, ShieldAlert, ShieldAlert, ShieldAlert];

export default function AssessmentInstructionsPage() {
  const { assessmentId: id } = useParams();
  const navigate = useNavigate();
  const assessment = assessments.find((a) => a.id === id) || assessments[0];
  const [agreed, setAgreed] = useState(false);

  const rules = [
    'No AI assistance or chatbot is available during the assessment.',
    'No hints and no formula library.',
    'No practice tools and no Mistake Notebook access.',
    'You may not navigate to other modules while the assessment is active.',
    'The assessment automatically submits when the time ends.',
    'Answers cannot be changed after final submission.',
  ];

  return (
    <div className="page-shell" style={{ maxWidth: 900 }}>
      <Link to="/student/assessments" className="btn btn-ghost btn-sm mb-16">
        <ArrowLeft size={16} /> Back to Assessments
      </Link>

      <div className="card card-pad">
        <div className="flex items-start justify-between gap-16 wrap">
          <div>
            <StatusBadge tone="orange">
              <AlertTriangle size={13} /> Strict assessment
            </StatusBadge>
            <h1 className="page-title mt-8" style={{ fontSize: 24 }}>
              {assessment.name}
            </h1>
            <p className="muted mt-8">
              {assessment.course} · {assessment.topic}
            </p>
          </div>
          <StatusBadge tone={assessment.group === 'available' ? 'green' : 'blue'}>
            {assessment.group === 'available' ? 'Available now' : 'Scheduled'}
          </StatusBadge>
        </div>

        <div className="divider" />

        <div className="grid grid-2" style={{ gap: 8 }}>
          <div className="info-row">
            <span className="k flex items-center gap-8"><Clock size={15} /> Duration</span>
            <span className="v">{assessment.durationMin} minutes</span>
          </div>
          <div className="info-row">
            <span className="k flex items-center gap-8"><FileQuestion size={15} /> Questions</span>
            <span className="v">{assessment.questions} questions · {assessment.marks} marks</span>
          </div>
          <div className="info-row">
            <span className="k flex items-center gap-8"><CalendarClock size={15} /> Start time</span>
            <span className="v">{assessment.date} · {assessment.startTime}</span>
          </div>
          <div className="info-row">
            <span className="k flex items-center gap-8"><CalendarClock size={15} /> Closing time</span>
            <span className="v">{assessment.closeTime}</span>
          </div>
          <div className="info-row">
            <span className="k flex items-center gap-8"><Lock size={15} /> Attempt limit</span>
            <span className="v">{assessment.attemptLimit} attempt</span>
          </div>
          <div className="info-row">
            <span className="k flex items-center gap-8"><ShieldAlert size={15} /> Grading</span>
            <span className="v">Published by your teacher</span>
          </div>
        </div>

        <h2 className="section-title mt-24">Assessment rules</h2>
        <div className="card" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger-border)', padding: '20px 22px' }}>
          <div className="flex-col gap-14">
            {rules.map((rule, i) => {
              const Icon = ruleIcons[i];
              return (
                <div key={i} className="flex items-start gap-12" style={{ fontSize: 14.5 }}>
                  <Icon size={18} color="var(--danger)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{rule}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card card-pad mt-16" style={{ background: 'var(--warning-soft)', borderColor: 'var(--warning-border)' }}>
          <p className="small" style={{ color: 'var(--text)' }}>
            <strong>Warning:</strong> Assessment mode is active once you enter. Leaving this page
            may submit your attempt. The timer cannot be paused.
          </p>
        </div>

        <div className="divider" />

        <label className="check-row">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>
            I have read and agree to the assessment rules.
          </span>
        </label>

        <div className="mt-24">
          <Button size="lg" disabled={!agreed} onClick={() => navigate(`/student/assessments/${assessment.id}/session`)}>
            Enter Assessment <ArrowRight size={18} />
          </Button>
          {!agreed && (
            <p className="tiny muted mt-8">
              Check the agreement box above to enable the Enter Assessment button.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
