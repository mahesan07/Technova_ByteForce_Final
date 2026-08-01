import { Check } from 'lucide-react';

const steps = [
  { id: 1, label: 'Course Details' },
  { id: 2, label: 'Add Sets' },
  { id: 3, label: 'Chapters & Lessons' },
  { id: 4, label: 'Assessment Questions' },
  { id: 5, label: 'Review & Add Course' },
];

export default function CourseStepper({ current }) {
  return (
    <div className="stepper">
      {steps.map((step, i) => {
        const state = step.id < current ? 'done' : step.id === current ? 'active' : 'todo';
        return (
          <div className={`stepper-step ${state}`} key={step.id}>
            <div className="stepper-dot">
              {state === 'done' ? <Check size={14} strokeWidth={3} /> : step.id}
            </div>
            <span className="stepper-label">{step.label}</span>
            {i < steps.length - 1 && <div className="stepper-line" />}
          </div>
        );
      })}
    </div>
  );
}
