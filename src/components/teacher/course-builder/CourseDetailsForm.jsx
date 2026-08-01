import { LEVELS } from '../../../data/teacher/courseStore';

export default function CourseDetailsForm({ draft, onChange, attempted }) {
  const errors = {
    name: attempted && !draft.name.trim(),
    description: attempted && !draft.description.trim(),
    level: attempted && !draft.level,
  };

  const set = (key) => (e) => onChange({ ...draft, [key]: e.target.value });

  return (
    <div className="card card-pad">
      <div className="form-field">
        <label className="form-label">
          Course Name <span className="req">*</span>
        </label>
        <input
          className={`input ${errors.name ? 'input-error' : ''}`}
          style={{ height: 52 }}
          placeholder="e.g. Trigonometry"
          value={draft.name}
          onChange={set('name')}
        />
        {errors.name && <div className="field-error">Course name is required.</div>}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="form-field">
          <label className="form-label">
            Level <span className="req">*</span>
          </label>
          <select
            className={`select ${errors.level ? 'input-error' : ''}`}
            style={{ height: 52 }}
            value={draft.level}
            onChange={set('level')}
          >
            <option value="">Select a level</option>
            {LEVELS.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>{lvl.label}</option>
            ))}
          </select>
          {errors.level && <div className="field-error">Please choose a level.</div>}
        </div>

        <div className="form-field">
          <label className="form-label">Status</label>
          <select
            className="select"
            style={{ height: 52 }}
            value={draft.status === 'published' || draft.status === 'Published' ? 'Published' : 'Draft'}
            onChange={(e) =>
              onChange({ ...draft, status: e.target.value === 'Published' ? 'published' : 'draft' })
            }
          >
            <option value="Draft">Draft</option>
            <option value="Published">Published</option>
          </select>
        </div>
      </div>

      <div className="form-field mt-16">
        <label className="form-label">
          Course Description <span className="req">*</span>
        </label>
        <textarea
          className={`input ${errors.description ? 'input-error' : ''}`}
          rows={4}
          placeholder="Describe what students will learn in this course…"
          value={draft.description}
          onChange={set('description')}
        />
        {errors.description && <div className="field-error">Course description is required.</div>}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="form-field mt-16">
          <label className="form-label">Target Grade / Class</label>
          <input className="input" placeholder="e.g. Grade 10" value={draft.targetClass} onChange={set('targetClass')} />
        </div>
        <div className="form-field mt-16">
          <label className="form-label">Estimated Duration</label>
          <input className="input" placeholder="e.g. 6 weeks" value={draft.duration} onChange={set('duration')} />
        </div>
      </div>

      <div className="form-field mt-16">
        <label className="form-label">Learning Objectives</label>
        <textarea
          className="input"
          rows={3}
          placeholder="What should students be able to do by the end of the course? One objective per line."
          value={draft.objectives}
          onChange={set('objectives')}
        />
      </div>

      <div className="form-field mt-16">
        <label className="form-label">Prerequisites</label>
        <textarea
          className="input"
          rows={2}
          placeholder="What should students already know before starting? (optional)"
          value={draft.prerequisites}
          onChange={set('prerequisites')}
        />
      </div>

      <div className="form-field mt-16">
        <label className="form-label">Thumbnail</label>
        <div className="thumb-placeholder">
          <span>Course thumbnail placeholder</span>
          <span className="tiny muted">Image upload will be connected to server storage later.</span>
        </div>
      </div>
    </div>
  );
}
