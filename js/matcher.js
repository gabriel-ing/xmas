export function normalizeAnswer(value) {
  return String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/^(a|an|the)\s+/i, '')
    .replace(/[-–—/]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    [prev, curr] = [curr, prev];
  }

  return prev[b.length];
}

function maxAllowedDistance(length) {
  if (length <= 3) return 0;
  if (length <= 5) return 1;
  if (length <= 10) return 2;
  return 3;
}

function isPureNumeric(str) {
  return /^\d+$/.test(str);
}

function tokensMatchFuzzy(inputToken, targetToken) {
  if (inputToken === targetToken) return true;
  if (isPureNumeric(inputToken) || isPureNumeric(targetToken)) return false;
  const maxLen = Math.max(inputToken.length, targetToken.length);
  const allowed = maxLen <= 3 ? 0 : maxLen <= 6 ? 1 : 2;
  return levenshtein(inputToken, targetToken) <= allowed;
}

function matchesAllKeywords(inputNormalized, targetNormalized) {
  const inputTokens = inputNormalized.split(' ').filter(Boolean);
  const targetTokens = targetNormalized.split(' ').filter(Boolean);
  if (targetTokens.length === 0 || inputTokens.length === 0) return false;
  if (targetTokens.every(isPureNumeric)) return false;
  // Don't let a huge rambling guess accidentally contain a keyword.
  if (inputTokens.length > targetTokens.length + 4) return false;

  // Reject single-word extra-word guesses like "frosty snowman" for "snow"
  // only when the target is very short (<= 3 chars).
  if (targetTokens.length === 1 && targetTokens[0].length <= 3 && inputTokens.length > 2) {
    return false;
  }

  return targetTokens.every((tTok) =>
    inputTokens.some((iTok) => tokensMatchFuzzy(iTok, tTok))
  );
}

export function isTextAnswerCorrect(input, acceptedAnswers = []) {
  const normalized = normalizeAnswer(input);
  if (!normalized) return false;

  return acceptedAnswers.some((raw) => {
    const target = normalizeAnswer(raw);
    if (!target) return false;

    // 1. Exact normalized match
    if (normalized === target) return true;

    // Never fuzzy-match pure numbers (e.g. "12" shouldn't match "15").
    if (isPureNumeric(target)) return false;

    // 2. Full-string fuzzy match (edit distance scaled by length)
    const maxLen = Math.max(normalized.length, target.length);
    if (levenshtein(normalized, target) <= maxAllowedDistance(maxLen)) {
      return true;
    }

    // 3. Keyword/phrase match allowing small filler words & per-word typos
    return matchesAllKeywords(normalized, target);
  });
}
