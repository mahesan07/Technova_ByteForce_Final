import { MessageSquare, Plus } from 'lucide-react';

const MAX_TITLE = 46;

function titleFor(conv) {
  const title = (conv && conv.title) || '';
  return title.length > MAX_TITLE ? `${title.slice(0, MAX_TITLE)}…` : title;
}

export default function ChatHistorySidebar({ conversations, onNewChat, onSelect }) {
  return (
    <aside className="chat-history">
      <div className="chat-history-head">
        <span className="semibold small">Chat history</span>
        <button className="btn btn-ghost btn-sm" onClick={onNewChat}>
          <Plus size={14} /> New chat
        </button>
      </div>
      <div className="chat-history-list">
        {conversations.length === 0 && (
          <div className="tiny muted chat-history-empty">No conversations yet.</div>
        )}
        {conversations.map((conv) => (
          <button
            key={conv.id}
            className="chat-history-item"
            onClick={() => onSelect(conv)}
            title={conv.title}
          >
            <MessageSquare size={13} />
            <span className="grow">{titleFor(conv)}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
