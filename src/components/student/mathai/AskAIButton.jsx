import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { queuePendingPrompt } from '../../../services/mathaiService';

export default function AskAIButton({ payload = {}, children, variant = 'primary', className = '' }) {
  const navigate = useNavigate();
  return (
    <button
      className={`btn ${variant === 'primary' ? 'btn-primary' : 'btn-secondary'} ${className}`}
      onClick={() => {
        queuePendingPrompt(payload);
        navigate('/student/mathai');
      }}
    >
      <Sparkles size={15} /> {children || 'Ask AI'}
    </button>
  );
}
