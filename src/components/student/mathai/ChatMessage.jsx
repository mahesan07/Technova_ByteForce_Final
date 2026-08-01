import { Sparkles, User, Loader2 } from 'lucide-react';

export default function ChatMessage({ message, streaming = false }) {
  const isUser = message.role === 'user';
  return (
    <div className={`chat-message-row ${message.role}`}>
      {!isUser && (
        <div className="chat-avatar">
          <Sparkles size={15} />
        </div>
      )}
      <div className="chat-message-bubble">
        {streaming ? (
          <div className="chat-streaming">
            <Loader2 size={15} className="spin" /> Waiting for MathAI…
          </div>
        ) : (
          <p className="chat-text">{message.content}</p>
        )}
      </div>
      {isUser && (
        <div className="chat-avatar">
          <User size={15} />
        </div>
      )}
    </div>
  );
}
