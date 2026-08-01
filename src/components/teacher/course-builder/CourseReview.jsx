import { useState } from 'react';
import { Eye, Save, Check, BookOpen, ClipboardList, ListChecks, FileText } from 'lucide-react';
import { materialTypeLabel } from '../../../data/teacher/courseStore';
import ValidationSummary from './ValidationSummary';
import Modal from '../../Modal';

function lessonStats(lesson) {
  const byType = {};
  (lesson.materials || []).forEach((m) => {
    byType[m.type] = (byType[m.type] || 0) + 1;
  });
  return Object.entries(byType).map(([type, count]) => `${count} × ${materialTypeLabel(type)}`);
}

export default function CourseReview({ draft, items, onSaveDraft, onAdd, onBack }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const lessonCount = draft.lessons.length;
  const materialCount = draft.lessons.reduce((acc, l) => acc + (l.materials || []).length, 0);
  const qCount = draft.assessmentQuestions.length;

  return (
    <div>
      <div className="card card-pad mb-16">
        <div className="flex items-center gap-8 mb-12">
          <span className="badge badge-blue">{draft.level || 'Level not set'}</span>
          <span className="badge badge-green">{lessonCount} lessons</span>
          <span className="badge badge-purple">{materialCount} materials</span>
          {qCount > 0 ? (
            <span className="badge badge-green">{qCount} assessment questions</span>
          ) : (
            <span className="badge badge-orange">Assessment pending</span>
          )}
        </div>
        <h2 className="page-title" style={{ fontSize: 22 }}>{draft.name || 'Untitled Course'}</h2>
        <p className="muted mt-8" style={{ maxWidth: 720 }}>{draft.description}</p>
        {(draft.targetClass || draft.duration) && (
          <p className="tiny muted mt-8">
            {[draft.targetClass, draft.duration].filter(Boolean).join(' · ')}
          </p>
        )}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start', gap: 16 }}>
        <div className="card card-pad">
          <div className="flex items-center gap-8 mb-12">
            <ListChecks size={18} />
            <span className="semibold">Lessons and materials</span>
          </div>
          {draft.lessons.length === 0 && <div className="tiny muted">No lessons added yet.</div>}
          <div className="review-lessons">
            {draft.lessons.map((lesson, i) => (
              <div className="review-lesson" key={lesson.id}>
                <div className="flex justify-between items-center">
                  <span className="semibold small">Lesson {i + 1}: {lesson.name || 'Untitled'}</span>
                  <span className="tiny muted">{(lesson.materials || []).length} materials</span>
                </div>
                <div className="tiny muted mt-4">{lessonStats(lesson).join(' · ') || 'No materials'}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <div className="flex items-center gap-8 mb-12">
            <ClipboardList size={18} />
            <span className="semibold">Assessment</span>
          </div>
          {qCount === 0 ? (
            <div className="tiny muted">
              Assessment questions have not been added. Students will not be assessed on this course
              until you add questions from the dashboard reminder.
            </div>
          ) : (
            <div>
              {draft.assessmentQuestions.map((q, i) => (
                <div className="review-question" key={q.id}>
                  <span className="tiny muted">{i + 1}.</span>
                  <span className="small">{q.text || '(no text)'}</span>
                  <span className="badge badge-blue" style={{ marginLeft: 8 }}>{materialTypeLabel(q.type)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ValidationSummary
        items={items}
        note="Assessment questions are optional — you can add or skip them, and add them later from the dashboard."
      />

      <div className="flex gap-12 mt-16 wrap">
        {onBack && (
          <button className="btn btn-secondary" onClick={onBack}>
            Back to Assessment
          </button>
        )}
        <button className="btn btn-secondary" onClick={onSaveDraft}>
          <Save size={16} /> Save Draft
        </button>
        <button className="btn btn-secondary" onClick={() => setPreviewOpen(true)}>
          <Eye size={16} /> Preview Course
        </button>
        <div className="grow" />
        <button className="btn btn-primary btn-lg" onClick={onAdd}>
          <Check size={16} /> Add Course
        </button>
      </div>

      <div className="card card-pad mt-16" style={{ background: 'var(--surface-2)' }}>
        <div className="flex items-center gap-8">
          <BookOpen size={16} />
          <span className="tiny muted">
            Student course synchronisation will be connected through FastAPI and PostgreSQL later.
          </span>
        </div>
      </div>

      <Modal open={previewOpen} onClose={() => setPreviewOpen(false)} title="Course Preview" size="lg">
        <div className="preview-block">
          <div className="flex gap-8 mb-8">
            <span className="badge badge-blue">{draft.level}</span>
            <span className="badge badge-green">{lessonCount} lessons</span>
            <span className="badge badge-purple">{materialCount} materials</span>
          </div>
          <h2 style={{ fontSize: 20 }}>{draft.name || 'Untitled Course'}</h2>
          <p className="muted mt-8">{draft.description}</p>
        </div>

        {draft.lessons.map((lesson, i) => (
          <div className="preview-block" key={lesson.id}>
            <div className="semibold small">Lesson {i + 1}: {lesson.name || 'Untitled'}</div>
            {(lesson.materials || []).map((m) => (
              <div className="preview-material" key={m.id}>
                <FileText size={14} />
                <div className="grow">
                  <div className="tiny muted">{materialTypeLabel(m.type)}</div>
                  <div className="small">
                    {m.type === 'notes' && `${(m.blocks || []).filter((b) => b.text || b.kind === 'graph' || b.kind === 'geometry').length} note blocks`}
                    {m.type === 'graph' && `${m.graphSettings?.equation || 'graph'} · ${(m.graphSettings?.points || []).length} points`}
                    {m.type === 'geometry' && `${(m.geometry?.shapes || []).length} shapes`}
                    {m.type === 'video' && (m.video?.embedUrl || 'no embed URL')}
                    {m.type === 'formula' && (m.formula?.text || 'empty')}
                    {m.type === 'file' && (m.file?.fileName || 'no file')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}

        <div className="preview-block">
          <div className="semibold small">Assessment</div>
          {qCount === 0 ? (
            <div className="tiny muted mt-8">No assessment questions yet.</div>
          ) : (
            <div className="tiny muted mt-8">{qCount} question(s) ready.</div>
          )}
        </div>
      </Modal>
    </div>
  );
}
