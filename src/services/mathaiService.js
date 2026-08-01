/* Future-ready MathAI service.
 *
 * This module keeps the LLM conversation logic behind a small API so a real
 * backend/LLM provider can be connected later without touching the UI.
 * It deliberately makes no network calls and contains no API keys.
 */

export const MATHAI_HISTORY_KEY = 'curiomath_mathai_history';
export const MATHAI_CONVERSATIONS_KEY = 'curiomath_mathai_conversations';
export const MATHAI_PENDING_KEY = 'curiomath_mathai_pending_prompt';

/* Legacy string produced by the pre-integration scaffold. Never shown to the
 * user — anything matching it is dropped when history is read back. */
const PLACEHOLDER_CONTENT =
  'MathAI backend response will appear here after the LLM integration is connected.';

export const STARTER_PROMPTS = [
  'Explain quadratic equations',
  'Show the steps for finding slope',
  'Help me understand reflection',
  'Explain mean and median',
  'Give me a similar practice problem',
];

function safeRead(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

function safeRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

function sanitizeMessages(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (m) =>
      m &&
      typeof m === 'object' &&
      typeof m.content === 'string' &&
      m.content.trim() !== '' &&
      m.content !== PLACEHOLDER_CONTENT,
  );
}

function toValidConversation(id, messages) {
  const clean = sanitizeMessages(messages);
  const titleMessage = clean.find((m) => m.role === 'user');
  if (!titleMessage) return null;
  return {
    id,
    title: titleMessage.content.trim(),
    at: titleMessage.at || Date.now(),
    messages: clean,
  };
}

export function getHistory() {
  return sanitizeMessages(safeRead(MATHAI_HISTORY_KEY));
}

export function saveHistory(messages) {
  safeWrite(MATHAI_HISTORY_KEY, sanitizeMessages(messages));
}

export function clearHistory() {
  safeRemove(MATHAI_HISTORY_KEY);
}

export function getConversations() {
  const list = safeRead(MATHAI_CONVERSATIONS_KEY);
  if (!Array.isArray(list)) return [];
  return list
    .map((c) => toValidConversation(c && c.id, c && c.messages))
    .filter(Boolean)
    .sort((a, b) => (b.at || 0) - (a.at || 0));
}

export function saveConversations(list) {
  safeWrite(MATHAI_CONVERSATIONS_KEY, Array.isArray(list) ? list : []);
}

/* Move the active conversation into the saved list and start fresh.
 * The active conversation is the only thing cleared — older history is kept. */
export function archiveActiveConversation() {
  const current = getHistory();
  const conv = toValidConversation(`c-${Date.now()}`, current);
  if (!conv) return null;
  const list = getConversations();
  list.unshift(conv);
  saveConversations(list);
  clearHistory();
  return conv.id;
}

export function removeConversation(id) {
  if (!id) return;
  saveConversations(getConversations().filter((c) => c.id !== id));
}

/* Pending prompt handoff: written by other pages, consumed once by MathAI. */
export function readPendingPrompt() {
  return safeRead(MATHAI_PENDING_KEY);
}

export function clearPendingPrompt() {
  safeRemove(MATHAI_PENDING_KEY);
}

export function queuePendingPrompt(payload) {
  safeWrite(MATHAI_PENDING_KEY, { ...payload, at: Date.now() });
}

/* Turn a pending prompt payload into a user message string. */
export function promptPayloadToMessage(payload = {}) {
  if (!payload || typeof payload !== 'object') return '';
  const parts = [];
  if (payload.course || payload.topic) {
    parts.push(`Course: ${payload.course || '—'} | Topic: ${payload.topic || '—'}`);
  }
  if (payload.question) {
    parts.push(`\nQuestion: ${payload.question}`);
    parts.push(`\nMy answer: ${payload.myAnswer || 'Not answered'}`);
  }
  if (payload.correctAnswer) parts.push(`\nCorrect answer: ${payload.correctAnswer}`);
  if (payload.prompt) parts.push(`\n${payload.prompt}`);
  return parts.join('\n').trim();
}

export function makeMessage(role, content) {
  return { id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, role, content, at: Date.now() };
}

/* Placeholder completion for the MathAI backend. Replace the body of this
 * function with a real LLM call when the integration is connected. Until then
 * it resolves to null: the UI shows a transient "Waiting for MathAI…" status
 * and never persists a fake assistant reply. */
export function requestMathAIExplanation() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(null);
    }, 900);
  });
}
