import { Send } from 'lucide-react';

export default function ChatInput({ value, onChange, onSend, disabled }) {
  const submit = () => {
    if (disabled || !value.trim()) return;
    onSend(value);
  };

  return (
    <div className="chat-composer-row">
      <textarea
        className="chat-input"
        placeholder="Ask MathAI anything about your maths…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        rows={1}
      />
      <button className="btn btn-primary send-button" onClick={submit} disabled={disabled || !value.trim()}>
        <Send size={18} />
      </button>
    </div>
  );
}
