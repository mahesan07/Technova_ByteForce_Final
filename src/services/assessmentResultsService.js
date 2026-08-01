/* Persists submitted assessment results so a page refresh (which drops
 * react-router location.state) still renders the full result screen. */

export const ASSESSMENT_RESULT_PREFIX = 'curiomath_assessment_result_';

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

export function saveAssessmentResult(assessmentId, result) {
  if (!assessmentId || !result) return;
  safeWrite(`${ASSESSMENT_RESULT_PREFIX}${assessmentId}`, result);
}

export function getSavedAssessmentResult(assessmentId) {
  if (!assessmentId) return null;
  return safeRead(`${ASSESSMENT_RESULT_PREFIX}${assessmentId}`);
}

export function clearSavedAssessmentResult(assessmentId) {
  if (!assessmentId) return;
  try {
    localStorage.removeItem(`${ASSESSMENT_RESULT_PREFIX}${assessmentId}`);
  } catch {
    /* storage unavailable */
  }
}
