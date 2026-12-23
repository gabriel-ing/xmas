export function normalizeAnswer(value) {
  return String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/^(a|an|the)\s+/i, '')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');
}

export function isTextAnswerCorrect(input, acceptedAnswers = []) {
  const normalized = normalizeAnswer(input);
  if (!normalized) return false;
  return acceptedAnswers.some((ans) => normalizeAnswer(ans) === normalized);
}
