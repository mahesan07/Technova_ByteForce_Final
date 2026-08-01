/* Small helper for persisting Fun Tool best scores and play counts. */

export const FUN_TOOL_SCORES_KEY = 'curiomath_fun_tool_scores';

function safeRead(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

export function getToolScore(toolId) {
  const all = safeRead(FUN_TOOL_SCORES_KEY);
  return all[toolId] || { best: null, plays: 0, latest: null };
}

export function recordToolScore(toolId, score) {
  const all = safeRead(FUN_TOOL_SCORES_KEY);
  const current = all[toolId] || { best: null, plays: 0, latest: null };
  const next = {
    best: current.best === null ? score : Math.max(current.best, score),
    plays: current.plays + 1,
    latest: score,
  };
  all[toolId] = next;
  safeWrite(FUN_TOOL_SCORES_KEY, all);
  return next;
}

export function pctOf(score, max) {
  return max > 0 ? Math.round((score / max) * 100) : 0;
}
