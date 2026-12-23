const STORAGE_KEY = 'north-pole-quiz-v1';

export function createInitialState() {
  return {
    playerName: '',
    screen: 'title', // title | round-intro | quiz | origami-select | origami-play | results
    roundIndex: 0,
    questionIndex: 0,
    answers: {}, // { [questionId]: { value, correct, points } }
    quizScore: 0,
    roundEndTimes: {}, // { [roundId]: endTimeMs }
    timedOutRounds: {}, // { [roundId]: true }
    selectedOrigamiId: null,
    origamiResult: null, // { modelId, modelName, completed, expired, points, remainingMs }
    origamiEndTime: null,
    soundEnabled: true
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return { ...createInitialState(), ...parsed };
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
