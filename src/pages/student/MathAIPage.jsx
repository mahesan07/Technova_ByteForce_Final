import { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  getHistory,
  saveHistory,
  archiveActiveConversation,
  getConversations,
  removeConversation,
  readPendingPrompt,
  clearPendingPrompt,
  promptPayloadToMessage,
  makeMessage,
  requestMathAIExplanation,
} from '../../services/mathaiService';
import ChatMessage from '../../components/student/mathai/ChatMessage';
import ChatInput from '../../components/student/mathai/ChatInput';
import ChatHistorySidebar from '../../components/student/mathai/ChatHistorySidebar';
import StarterPrompts from '../../components/student/mathai/StarterPrompts';

export default function MathAIPage() {
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const bootHandled = useRef(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    setMessages(getHistory());
    setConversations(getConversations());
  }, []);

  const refreshConversations = () => setConversations(getConversations());

  const autoSend = async (userMessage) => {
    setBusy(true);
    const draft = getHistory().concat(userMessage);
    saveHistory(draft);
    setMessages(draft);
    await requestMathAIExplanation();
    setBusy(false);
  };

  useEffect(() => {
    if (bootHandled.current) return;
    const pending = readPendingPrompt();
    if (!pending) {
      bootHandled.current = true;
      return;
    }
    bootHandled.current = true;
    clearPendingPrompt();
    const content = promptPayloadToMessage(pending);
    if (content) {
      const userMessage = makeMessage('user', content);
      autoSend(userMessage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, busy]);

  const send = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setInput('');
    const userMessage = makeMessage('user', trimmed);
    await autoSend(userMessage);
  };

  const newChat = () => {
    archiveActiveConversation();
    refreshConversations();
    setMessages([]);
    setInput('');
  };

  const selectConversation = (conv) => {
    if (busy) return;
    removeConversation(conv.id);
    saveHistory(conv.messages);
    refreshConversations();
    setMessages(conv.messages);
    setInput('');
  };

  const showWelcome = useMemo(() => messages.length === 0 && !busy, [messages, busy]);

  return (
    <div className="page-shell mathai-fill">
      <div className="page-head">
        <div>
          <h1 className="page-title">
            MathAI <span className="badge-ai"><Sparkles size={13} /> AI tutor</span>
          </h1>
          <p className="page-subtitle">
            Ask questions, get step-by-step explanations and turn mistakes into learning opportunities.
          </p>
        </div>
      </div>

      <div className="chat-layout">
        <ChatHistorySidebar
          conversations={conversations}
          onNewChat={newChat}
          onSelect={selectConversation}
        />

        <div className="chat-main">
          <div className="card chat-window">
            <div className="chat-scroll" ref={scrollRef}>
              {showWelcome && (
                <div className="chat-welcome">
                  <div className="chat-welcome-icon"><Sparkles size={22} /></div>
                  <h2>Welcome to MathAI</h2>
                  <p>
                    Ask a mathematics question, review a mistake or choose one of the suggested
                    prompts below.
                  </p>
                </div>
              )}
              {messages.map((m) => (
                <ChatMessage key={m.id} message={m} streaming={false} />
              ))}
              {busy && <ChatMessage message={{ role: 'assistant', content: '' }} streaming />}
            </div>
          </div>

          <div className="chat-footer">
            {showWelcome && <StarterPrompts onPick={(prompt) => send(prompt)} />}
            <ChatInput value={input} onChange={setInput} onSend={send} disabled={busy} />
            <div className="tiny muted mt-8" style={{ textAlign: 'center' }}>
              MathAI is a study helper. It won't take your assessments for you.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
