import { useState } from 'react';
import { Mail, Clock, Send, Paperclip, HelpCircle, CheckCircle2, MessageSquare, User } from 'lucide-react';
import { teacherInfo, helpRequests } from '../data/profile';
import { courses } from '../data/courses';
import StatusBadge from '../components/StatusBadge';
import Button from '../components/Button';
import { useToast } from '../context/ToastContext';

const statusTone = { Pending: 'orange', Replied: 'blue', Resolved: 'green' };

export default function TeacherHelpPage() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState(helpRequests);
  const [form, setForm] = useState({ course: courses[0].name, topic: courses[0].topics[0], subject: '', message: '', attach: null });

  const submit = (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      showToast('Please fill in the subject and message.', 'warning');
      return;
    }
    const newReq = {
      id: `hr-${Date.now()}`,
      course: form.course,
      topic: form.topic,
      subject: form.subject,
      message: form.message,
      date: 'Today',
      status: 'Pending',
      reply: null,
    };
    setRequests((prev) => [newReq, ...prev]);
    setForm({ ...form, subject: '', message: '', attach: null });
    showToast('Your request has been sent to your teacher.', 'success', 'Request submitted');
  };

  const initials = teacherInfo.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="page-shell" style={{ maxWidth: 1080 }}>
      <div className="page-head">
        <div>
          <h1 className="page-title">Teacher Help</h1>
          <p className="page-subtitle">Send questions to your mathematics teacher and track their response.</p>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '340px 1fr', alignItems: 'start' }}>
        <div className="flex-col gap-24">
          <div className="card card-pad" style={{ textAlign: 'center' }}>
            <div className="avatar lg" style={{ width: 84, height: 84, borderRadius: 26, margin: '0 auto 14px', fontSize: 30, background: `linear-gradient(135deg, ${teacherInfo.avatarColor}, #a78bfa)` }}>
              {initials}
            </div>
            <h2 className="card-title" style={{ fontSize: 18 }}>{teacherInfo.name}</h2>
            <p className="muted small">{teacherInfo.role}</p>
            <div className="flex gap-8 justify-center mt-12 wrap">
              <StatusBadge tone="green"><span className="dot dot-green" /> Available</StatusBadge>
              <StatusBadge tone="blue">{teacherInfo.subjects.length} subjects</StatusBadge>
            </div>
            <div className="divider" />
            <div className="info-row">
              <span className="k flex items-center gap-8"><Mail size={14} /> Email</span>
              <span className="v small">{teacherInfo.email}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><Clock size={14} /> Office hours</span>
              <span className="v small" style={{ textAlign: 'right' }}>{teacherInfo.officeHours}</span>
            </div>
            <div className="info-row">
              <span className="k flex items-center gap-8"><HelpCircle size={14} /> Response time</span>
              <span className="v small">{teacherInfo.responseTime}</span>
            </div>
            <div className="mt-16">
              <div className="flex items-center gap-8 small" style={{ color: 'var(--success-hover)' }}>
                <CheckCircle2 size={15} /> Usually replies within 24 hours
              </div>
            </div>
          </div>
        </div>

        <div className="flex-col gap-24">
          <div className="card card-pad">
            <div className="flex items-center gap-12 mb-16">
              <div className="stat-icon blue" style={{ width: 44, height: 44, borderRadius: 13 }}>
                <MessageSquare size={20} />
              </div>
              <div>
                <h2 className="card-title" style={{ fontSize: 17 }}>Send a question</h2>
                <p className="card-sub">Choose a course and topic, then describe your doubt.</p>
              </div>
            </div>

            <form onSubmit={submit}>
              <div className="grid grid-2">
                <div className="field">
                  <label htmlFor="h-course">Course</label>
                  <select id="h-course" className="select" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value, topic: (courses.find((c) => c.name === e.target.value) || courses[0]).topics[0] })}>
                    {courses.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="h-topic">Topic</label>
                  <select id="h-topic" className="select" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                    {(courses.find((c) => c.name === form.course) || courses[0]).topics.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="h-subject">Subject</label>
                <input id="h-subject" className="input" placeholder="e.g. How do I factorise this quadratic?" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="h-message">Message</label>
                <textarea id="h-message" className="textarea" placeholder="Describe your doubt in detail…" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <div className="field">
                <label>Attachment (placeholder)</label>
                <label className="card card-pad" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', borderStyle: 'dashed' }}>
                  <Paperclip size={18} color="var(--text-faint)" />
                  <span className="muted small">{form.attach ? form.attach : 'Attach an image or PDF (not uploaded in this demo)'}</span>
                  <input type="file" className="sr-only" style={{ display: 'none' }} onChange={(e) => setForm({ ...form, attach: e.target.files?.[0]?.name || null })} />
                </label>
              </div>
              <Button type="submit" size="lg">
                <Send size={17} /> Submit Request
              </Button>
            </form>
          </div>

          <div>
            <h2 className="section-title">Previous help requests</h2>
            <div className="flex-col gap-12">
              {requests.map((r) => (
                <div key={r.id} className="card card-hover card-pad">
                  <div className="flex items-start justify-between gap-12 wrap">
                    <div className="grow">
                      <div className="flex items-center gap-8 wrap mb-4">
                        <span className="semibold">{r.subject}</span>
                        <StatusBadge tone={statusTone[r.status]}>{r.status}</StatusBadge>
                      </div>
                      <p className="small muted">{r.message}</p>
                      <div className="flex items-center gap-12 mt-8 tiny muted wrap">
                        <span>{r.course} · {r.topic}</span>
                        <span>{r.date}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-8" style={{ color: 'var(--text-faint)' }}>
                      <User size={15} /> {teacherInfo.name.split(' ')[0]}
                    </div>
                  </div>
                  {r.reply && (
                    <div className="card card-pad mt-12" style={{ background: 'var(--surface-2)', borderColor: 'var(--border)' }}>
                      <div className="flex items-center gap-8 mb-8">
                        <MessageSquare size={15} color="var(--primary)" />
                        <span className="semibold tiny">Teacher reply</span>
                      </div>
                      <p className="small">{r.reply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
