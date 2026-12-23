import {
  ROUNDS,
  ORIGAMI_MODELS,
  ROUND_TIME_LIMIT_MS,
  ORIGAMI_TIME_LIMIT_MS,
  getRank
} from './data.js';
import { isTextAnswerCorrect } from './matcher.js';
import { loadState, saveState, clearState, createInitialState } from './storage.js';
import { audio } from './audio.js';
import { startSnowfall } from './snow.js';
import { formatTime, startCountdown } from './timer.js';

const appShell = document.getElementById('app');
const hudEl = document.getElementById('hud');
const screenEl = document.getElementById('screen');
const fxLayer = document.getElementById('fx-layer');

let state = loadState() || createInitialState();
let stopTimer = null;

audio.setEnabled(state.soundEnabled);
startSnowfall(document.getElementById('snow-canvas'));

function persist() {
  saveState(state);
}

function getMaxQuizScore() {
  return ROUNDS.reduce(
    (sum, r) => sum + r.questions.reduce((s, q) => s + q.points, 0),
    0
  );
}

function getMaxOrigamiScore() {
  return Math.max(...ORIGAMI_MODELS.map((m) => m.points));
}

function getRoundScore(round) {
  return round.questions.reduce(
    (sum, q) => sum + (state.answers[q.id]?.points ?? 0),
    0
  );
}

function getTotalScore() {
  return state.quizScore + (state.origamiResult?.points ?? 0);
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function clearActiveTimer() {
  if (stopTimer) {
    stopTimer();
    stopTimer = null;
  }
}

function burstSparkles(originEl, palette = ['#ffffff', '#67ddff', '#ffe27a', '#6ce8ad']) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = originEl?.getBoundingClientRect() ?? {
    left: window.innerWidth / 2,
    top: window.innerHeight / 2,
    width: 0,
    height: 0
  };
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  for (let i = 0; i < 18; i++) {
    const dot = document.createElement('div');
    dot.className = 'sparkle';
    const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.25;
    const dist = 50 + Math.random() * 90;
    dot.style.left = `${cx}px`;
    dot.style.top = `${cy}px`;
    dot.style.background = palette[i % palette.length];
    dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    dot.style.setProperty('--ty', `${Math.sin(angle) * dist - 18}px`);
    dot.style.setProperty('--rot', `${Math.round(Math.random() * 360)}deg`);
    fxLayer.appendChild(dot);
    dot.addEventListener('animationend', () => dot.remove(), { once: true });
  }
}

function bumpScorePill() {
  const pill = document.getElementById('hud-score');
  if (!pill) return;
  pill.classList.remove('bump');
  void pill.offsetWidth;
  pill.classList.add('bump');
}

function confirmAndRestart() {
  audio.tap();
  const ok = window.confirm('Start over from the beginning? This will clear your score and timers.');
  if (!ok) return;
  clearActiveTimer();
  clearState();
  state = createInitialState();
  audio.setEnabled(state.soundEnabled);
  render();
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  audio.setEnabled(state.soundEnabled);
  if (state.soundEnabled) audio.tap();
  persist();
  renderHud();
}

function renderHud() {
  const showHud = state.screen !== 'title' && state.screen !== 'origami-play';
  hudEl.classList.toggle('hidden', !showHud);
  if (!showHud) return;

  let badgeLabel = 'Quazzaing Christmas';
  if (state.screen === 'round-intro' || state.screen === 'quiz') {
    const r = ROUNDS[state.roundIndex];
    badgeLabel = r ? `${r.icon} ${r.shortLabel}` : 'Quiz';
  } else if (state.screen === 'origami-select') {
    badgeLabel = '🎁 Round 3';
  } else if (state.screen === 'results') {
    badgeLabel = '🏁 Finished';
  }

  const showRoundTimer = state.screen === 'quiz';
  const activeRound = showRoundTimer ? ROUNDS[state.roundIndex] : null;
  const roundLimitMs = activeRound?.timeLimitMs ?? ROUND_TIME_LIMIT_MS;
  const endTime = activeRound ? state.roundEndTimes?.[activeRound.id] : null;
  const initialTimerText = endTime
    ? formatTime(Math.max(0, endTime - Date.now()))
    : formatTime(roundLimitMs);

  hudEl.innerHTML = `
    <div class="hud-group">
      <span class="round-badge">${escapeHtml(badgeLabel)}</span>
      ${
        showRoundTimer
          ? `<span id="round-timer" class="hud-timer-pill" aria-label="Round time left">⏱ ${initialTimerText}</span>`
          : ''
      }
    </div>
    <div class="hud-group">
      <span id="hud-score" class="score-pill" aria-label="Score">⭐ ${getTotalScore()}</span>
      <button type="button" id="hud-restart-btn" class="icon-pill" aria-label="Start over" title="Start over">
        ↺
      </button>
      <button type="button" id="sound-toggle" class="icon-pill" aria-label="${
        state.soundEnabled ? 'Mute sound' : 'Unmute sound'
      }" title="Toggle sound">
        ${state.soundEnabled ? '🔊' : '🔇'}
      </button>
    </div>
  `;

  document.getElementById('hud-restart-btn')?.addEventListener('click', confirmAndRestart);
  document.getElementById('sound-toggle')?.addEventListener('click', toggleSound);
}

function render() {
  clearActiveTimer();
  appShell.classList.toggle('workshop-mode', state.screen === 'origami-play');
  renderHud();

  switch (state.screen) {
    case 'title':
      renderTitle();
      break;
    case 'round-intro':
      renderRoundIntro();
      break;
    case 'quiz':
      renderQuiz();
      break;
    case 'origami-select':
      renderOrigamiSelect();
      break;
    case 'origami-play':
      renderOrigamiPlay();
      break;
    case 'results':
      renderResults();
      break;
    default:
      state.screen = 'title';
      renderTitle();
  }
}

function renderTitle() {
  const hasProgress =
    Object.keys(state.answers).length > 0 ||
    state.selectedOrigamiId !== null ||
    state.origamiResult !== null;

  screenEl.innerHTML = `
    <section class="wii-card title-card">
      <div class="card-inner">
        <div class="logo-orb" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="54" height="54" fill="none">
            <path d="M32 7L38 22L54 24L42 35L45 51L32 43L19 51L22 35L10 24L26 22L32 7Z" fill="#FFF7C7" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M32 14L35.5 23L45 24L38 31L40 40L32 35" fill="#F5B400" opacity="0.5"/>
          </svg>
        </div>
        <span class="title-kicker">★ Official Family Quiz ★</span>
        <h1>Quazzaing<br />Christmas</h1>
        <p class="subtitle">
          Three winter rounds made for playing together on your phones.
        </p>

        <div class="round-preview-row" aria-label="Rounds overview">
          <div class="mini-channel">
            <span class="mini-channel-icon">❄️</span>
            <span class="mini-channel-label">Riddles</span>
            <span class="mini-channel-sub">4 Qs · 2:00</span>
          </div>
          <div class="mini-channel">
            <span class="mini-channel-icon">🧩</span>
            <span class="mini-channel-label">Puzzles</span>
            <span class="mini-channel-sub">4 Qs · 5:00</span>
          </div>
          <div class="mini-channel">
            <span class="mini-channel-icon">🎁</span>
            <span class="mini-channel-label">Finale</span>
            <span class="mini-channel-sub">3:00 timer</span>
          </div>
        </div>

        <div>
          <label class="field-label" for="player-name-input">Your name (optional)</label>
          <input
            id="player-name-input"
            class="wii-input"
            type="text"
            maxlength="24"
            placeholder="e.g. Aunt Clara"
            autocomplete="nickname"
            value="${escapeHtml(state.playerName)}"
          />
        </div>

        <button type="button" id="start-btn" class="wii-btn wii-btn-primary">
          <span>${hasProgress ? 'Continue Game' : 'Start Challenge'}</span>
        </button>

        <div class="btn-row" style="justify-content:center; align-items:center;">
          <button type="button" id="title-sound-btn" class="text-link-btn">
            ${state.soundEnabled ? '🔊 Sound On' : '🔇 Sound Off'}
          </button>
          ${
            hasProgress
              ? `<button type="button" id="reset-btn" class="text-link-btn">Start Fresh</button>`
              : ''
          }
        </div>
      </div>
    </section>
  `;

  const nameInput = document.getElementById('player-name-input');
  nameInput.addEventListener('input', () => {
    state.playerName = nameInput.value;
    persist();
  });

  document.getElementById('start-btn').addEventListener('click', () => {
    audio.unlock();
    audio.tap();
    state.playerName = nameInput.value.trim();
    if (!hasProgress) {
      state.screen = 'round-intro';
      state.roundIndex = 0;
      state.questionIndex = 0;
    } else if (state.origamiResult) {
      state.screen = 'results';
    } else if (state.selectedOrigamiId && state.origamiEndTime) {
      state.screen = 'origami-play';
    } else {
      const next = findNextUnanswered();
      if (next) {
        state.roundIndex = next.roundIndex;
        state.questionIndex = next.questionIndex;
        state.screen = 'quiz';
      } else {
        state.screen = 'origami-select';
      }
    }
    persist();
    render();
  });

  document.getElementById('title-sound-btn').addEventListener('click', () => {
    toggleSound();
    renderTitle();
  });

  document.getElementById('reset-btn')?.addEventListener('click', () => {
    audio.tap();
    clearState();
    state = createInitialState();
    audio.setEnabled(state.soundEnabled);
    render();
  });
}

function findNextUnanswered() {
  for (let r = 0; r < ROUNDS.length; r++) {
    if (state.timedOutRounds?.[ROUNDS[r].id]) continue;
    for (let q = 0; q < ROUNDS[r].questions.length; q++) {
      if (!state.answers[ROUNDS[r].questions[q].id]) {
        return { roundIndex: r, questionIndex: q };
      }
    }
  }
  return null;
}

function getRoundFirstUnansweredIndex(round) {
  return round.questions.findIndex((q) => !state.answers[q.id]);
}

function finishCurrentRound() {
  const round = ROUNDS[state.roundIndex];
  if (round && state.roundEndTimes?.[round.id]) {
    delete state.roundEndTimes[round.id];
  }
  if (state.roundIndex + 1 < ROUNDS.length) {
    state.roundIndex += 1;
    state.questionIndex = 0;
    state.screen = 'round-intro';
  } else {
    state.screen = 'origami-select';
  }
  persist();
  render();
}

function renderRoundIntro() {
  const round = ROUNDS[state.roundIndex];
  if (!round) {
    state.screen = 'origami-select';
    persist();
    render();
    return;
  }

  screenEl.innerHTML = `
    <section class="wii-card title-card">
      <div class="card-inner">
        <div class="logo-orb" aria-hidden="true" style="font-size:2.4rem;">
          ${round.icon}
        </div>
        <span class="title-kicker">${escapeHtml(round.shortLabel)} of 3</span>
        <h2>${escapeHtml(round.title)}</h2>
        <p class="subtitle">${escapeHtml(round.intro)}</p>
        <p class="single-try-note">
          ${round.questions.length} questions · 10 pts each · ${formatTime(round.timeLimitMs ?? ROUND_TIME_LIMIT_MS)} timer · Go back &amp; forth freely
        </p>
        <button type="button" id="begin-round-btn" class="wii-btn wii-btn-primary">
          <span>Begin ${escapeHtml(round.shortLabel)}</span>
        </button>
      </div>
    </section>
  `;

  document.getElementById('begin-round-btn').addEventListener('click', () => {
    audio.tap();
    state.roundEndTimes = state.roundEndTimes || {};
    if (!state.roundEndTimes[round.id]) {
      state.roundEndTimes[round.id] = Date.now() + (round.timeLimitMs ?? ROUND_TIME_LIMIT_MS);
    }
    state.screen = 'quiz';
    state.questionIndex = 0;
    persist();
    render();
  });
}

function renderQuiz() {
  const round = ROUNDS[state.roundIndex];
  const question = round?.questions[state.questionIndex];
  if (!round || !question) {
    finishCurrentRound();
    return;
  }

  state.roundEndTimes = state.roundEndTimes || {};
  state.timedOutRounds = state.timedOutRounds || {};
  const endTime =
    state.roundEndTimes[round.id] || Date.now() + (round.timeLimitMs ?? ROUND_TIME_LIMIT_MS);
  state.roundEndTimes[round.id] = endTime;
  persist();

  const record = state.answers[question.id] ?? null;
  const allAnswered = round.questions.every((q) => Boolean(state.answers[q.id]));
  const hasPrev = state.questionIndex > 0;
  const hasNext = state.questionIndex + 1 < round.questions.length;

  const dotsHtml = round.questions
    .map((q, i) => {
      const ans = state.answers[q.id];
      let cls = 'dot';
      if (ans) cls += ans.correct ? ' correct' : ' wrong';
      if (i === state.questionIndex) cls += ' current';
      return `<button type="button" class="${cls}" data-jump-q="${i}" aria-label="Go to question ${i + 1}${ans ? ' (answered)' : ''}" ${i === state.questionIndex ? 'aria-current="step"' : ''}></button>`;
    })
    .join('');

  const visualHtml = question.visualSvg
    ? `<div class="puzzle-visual">${question.visualSvg}</div>`
    : question.visualText
      ? `<div class="puzzle-visual">${escapeHtml(question.visualText)}</div>`
      : '';

  let interactionHtml = '';
  if (question.type === 'choice') {
    const letters = ['A', 'B', 'C', 'D'];
    interactionHtml = `
      <div class="choices-grid">
        ${question.options
          .map((opt, idx) => {
            let cls = 'choice-btn';
            if (record) {
              if (idx === question.correctIndex) cls += ' is-correct';
              else if (record.value === idx && !record.correct) cls += ' is-wrong';
            }
            return `
              <button
                type="button"
                class="${cls}"
                data-choice="${idx}"
                ${record ? 'disabled' : ''}
              >
                <span class="choice-letter">${letters[idx]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  } else {
    interactionHtml = `
      <form id="text-answer-form" class="puzzle-form" autocomplete="off">
        <input
          id="answer-input"
          class="wii-input"
          type="text"
          placeholder="${escapeHtml(question.placeholder || 'Type your answer…')}"
          value="${record ? escapeHtml(record.value) : ''}"
          ${record ? 'disabled' : ''}
          enterkeyhint="done"
        />
        ${
          !record
            ? `<button type="submit" class="wii-btn wii-btn-primary"><span>Lock In Answer</span></button>`
            : ''
        }
      </form>
    `;
  }

  let feedbackHtml = '';
  if (record) {
    const answerLabel =
      question.type === 'choice'
        ? question.options[question.correctIndex]
        : question.displayAnswer || question.acceptedAnswers[0];
    feedbackHtml = `
      <div class="feedback ${record.correct ? 'correct' : 'wrong'}">
        <div class="feedback-title">
          ${record.correct ? `✓ Correct! +${record.points} pts` : `✕ Not quite — answer: ${escapeHtml(answerLabel)}`}
        </div>
        ${question.explanation ? `<p>${escapeHtml(question.explanation)}</p>` : ''}
      </div>
    `;
  } else {
    feedbackHtml = `<p class="single-try-note">Think it over — skip back &amp; forth anytime before the timer ends!</p>`;
  }

  const nextBtnLabel = hasNext
    ? 'Next →'
    : allAnswered
      ? state.roundIndex + 1 < ROUNDS.length
        ? `Start ${ROUNDS[state.roundIndex + 1].shortLabel} →`
        : 'Mystery Finale →'
      : 'Finish Round →';

  const navHtml = `
    <div class="quiz-nav-row">
      <button type="button" id="prev-btn" class="wii-btn wii-btn-soft nav-btn" ${hasPrev ? '' : 'disabled'}>
        <span>← Prev</span>
      </button>
      <button type="button" id="next-btn" class="wii-btn ${allAnswered && !hasNext ? 'wii-btn-success' : 'wii-btn-soft'} nav-btn">
        <span>${nextBtnLabel}</span>
      </button>
    </div>
  `;

  screenEl.innerHTML = `
    <div class="progress-dots" aria-label="Question progress">${dotsHtml}</div>
    <section class="wii-card">
      <div class="card-inner">
        <div class="question-meta">
          <span>${escapeHtml(round.shortLabel)} · Q${state.questionIndex + 1} of ${round.questions.length}</span>
          <span class="points-tag">+${question.points} pts</span>
        </div>
        <p class="prompt-text">${escapeHtml(question.prompt)}</p>
        ${visualHtml}
        ${interactionHtml}
        ${feedbackHtml}
        ${navHtml}
      </div>
    </section>
  `;

  screenEl.querySelectorAll('[data-jump-q]').forEach((dotBtn) => {
    dotBtn.addEventListener('click', () => {
      const targetIdx = Number(dotBtn.dataset.jumpQ);
      if (targetIdx === state.questionIndex) return;
      audio.tap();
      state.questionIndex = targetIdx;
      persist();
      render();
    });
  });

  document.getElementById('prev-btn')?.addEventListener('click', () => {
    if (!hasPrev) return;
    audio.tap();
    state.questionIndex -= 1;
    persist();
    render();
  });

  document.getElementById('next-btn')?.addEventListener('click', () => {
    audio.tap();
    if (hasNext) {
      state.questionIndex += 1;
      persist();
      render();
    } else if (allAnswered) {
      finishCurrentRound();
    } else {
      const nextOpen = getRoundFirstUnansweredIndex(round);
      if (nextOpen !== -1 && nextOpen !== state.questionIndex) {
        state.questionIndex = nextOpen;
        persist();
        render();
      } else {
        finishCurrentRound();
      }
    }
  });

  if (!record) {
    if (question.type === 'choice') {
      screenEl.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.choice);
          const correct = idx === question.correctIndex;
          submitAnswer(question, idx, correct, btn);
        });
      });
    } else {
      const form = document.getElementById('text-answer-form');
      const input = document.getElementById('answer-input');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input.value.trim();
        if (!val) {
          input.focus();
          return;
        }
        const correct = isTextAnswerCorrect(val, question.acceptedAnswers);
        submitAnswer(question, val, correct, form.querySelector('button[type="submit"]'));
      });
    }
  }

  const timerEl = document.getElementById('round-timer');
  stopTimer = startCountdown(
    endTime,
    (remainingMs, wholeSec) => {
      if (!timerEl) return;
      timerEl.textContent = `⏱ ${formatTime(remainingMs)}`;
      const isUrgent = wholeSec <= 30 && wholeSec > 0;
      timerEl.classList.toggle('urgent', isUrgent);
      if (wholeSec <= 10 && wholeSec > 0) {
        audio.tick();
      }
    },
    () => {
      if (!timerEl) return;
      timerEl.textContent = '⏱ 0:00';
      timerEl.classList.remove('urgent');
      timerEl.classList.add('expired');
      state.timedOutRounds[round.id] = true;
      delete state.roundEndTimes[round.id];
      persist();
      audio.wrong();
      screenEl.querySelectorAll('button, input').forEach((el) => {
        el.disabled = true;
      });
      setTimeout(() => finishCurrentRound(), 900);
    }
  );
}

function submitAnswer(question, value, correct, sourceEl) {
  if (state.answers[question.id]) return; // Single try guard
  const points = correct ? question.points : 0;
  state.answers[question.id] = { value, correct, points };
  state.quizScore += points;
  persist();

  if (correct) {
    audio.correct();
    burstSparkles(sourceEl);
  } else {
    audio.wrong();
  }

  render();
  if (correct) bumpScorePill();
}

function renderOrigamiSelect() {
  const tierCopy = {
    easy: { icon: '🎁', blurb: 'A gentle finale challenge. Worth 10 points.' },
    medium: { icon: '✨', blurb: 'A step up in difficulty. Worth 20 points.' },
    hard: { icon: '🔥', blurb: 'The toughest finale challenge. Worth 30 points.' }
  };

  screenEl.innerHTML = `
    <section class="wii-card">
      <div class="card-inner">
        <div class="question-meta">
          <span>Round 3 of 3</span>
          <span class="points-tag">3:00 Timer</span>
        </div>
        <h2>Mystery Finale</h2>
        <p class="subtitle">
          Pick your difficulty to reveal the final challenge. The <strong>3-minute timer</strong> starts as soon as you choose!
        </p>

        <div class="origami-grid">
          ${ORIGAMI_MODELS.map((m) => {
            const meta = tierCopy[m.id] || { icon: '🎁', blurb: 'Final challenge.' };
            return `
            <button type="button" class="channel-card" data-model="${m.id}">
              <div class="channel-card-icon ${m.id}" aria-hidden="true">${meta.icon}</div>
              <div class="channel-card-body">
                <div class="channel-card-title">
                  <span>${escapeHtml(m.difficulty)}</span>
                  <span class="difficulty-pill ${m.id}">Locked</span>
                </div>
                <div class="channel-card-meta">
                  ${escapeHtml(meta.blurb)}
                </div>
              </div>
              <div class="channel-card-pts">+${m.points}</div>
            </button>
          `;
          }).join('')}
        </div>
      </div>
    </section>
  `;

  screenEl.querySelectorAll('[data-model]').forEach((card) => {
    card.addEventListener('click', () => {
      audio.tap();
      const modelId = card.dataset.model;
      state.selectedOrigamiId = modelId;
      state.origamiEndTime = Date.now() + ORIGAMI_TIME_LIMIT_MS;
      state.screen = 'origami-play';
      persist();
      render();
    });
  });
}

function renderOrigamiPlay() {
  const model =
    ORIGAMI_MODELS.find((m) => m.id === state.selectedOrigamiId) || ORIGAMI_MODELS[0];
  const viewerUrl = `vendor/origami/index.html?model=${encodeURIComponent(model.modelKey)}&embed=1`;

  screenEl.innerHTML = `
    <div class="workshop-screen">
      <div class="workshop-bar">
        <div class="workshop-title">
          <strong>${model.icon} ${escapeHtml(model.name)} (${escapeHtml(model.difficulty)})</strong>
          <span>+${model.points} pts · Drag to orbit · Pinch to zoom</span>
        </div>
        <div class="hud-group">
          <div id="origami-timer" class="timer-pill" aria-live="polite">
            ⏱ 3:00
          </div>
          <button type="button" id="workshop-restart-btn" class="icon-pill" aria-label="Start over" title="Start over">
            ↺
          </button>
        </div>
      </div>

      <div class="origami-frame-wrap">
        <iframe
          class="origami-frame"
          src="${viewerUrl}"
          title="${escapeHtml(model.name)} origami viewer"
          allow="fullscreen"
        ></iframe>
      </div>

      <div class="workshop-actions">
        <button type="button" id="origami-skip-btn" class="wii-btn wii-btn-soft">
          <span>Give Up</span>
        </button>
        <button type="button" id="origami-done-btn" class="wii-btn wii-btn-success">
          <span>I Finished It!</span>
        </button>
      </div>
    </div>
  `;

  const timerEl = document.getElementById('origami-timer');
  const doneBtn = document.getElementById('origami-done-btn');
  const skipBtn = document.getElementById('origami-skip-btn');
  document.getElementById('workshop-restart-btn')?.addEventListener('click', confirmAndRestart);

  const endTime = state.origamiEndTime || Date.now() + ORIGAMI_TIME_LIMIT_MS;
  state.origamiEndTime = endTime;
  persist();

  let finished = false;
  function completeRound(completed, expired = false) {
    if (finished) return;
    finished = true;
    clearActiveTimer();
    const remainingMs = Math.max(0, endTime - Date.now());
    state.origamiResult = {
      modelId: model.id,
      modelName: model.name,
      difficulty: model.difficulty,
      completed,
      expired,
      points: completed ? model.points : 0,
      remainingMs
    };
    state.origamiEndTime = null;
    state.screen = 'results';
    persist();

    if (completed) {
      audio.fanfare();
      burstSparkles(doneBtn, ['#ffe27a', '#6ce8ad', '#67ddff', '#ffffff']);
    } else {
      audio.wrong();
    }
    setTimeout(() => render(), completed ? 280 : 0);
  }

  doneBtn.addEventListener('click', () => completeRound(true, false));
  skipBtn.addEventListener('click', () => completeRound(false, false));

  stopTimer = startCountdown(
    endTime,
    (remainingMs, wholeSec) => {
      if (!timerEl) return;
      timerEl.textContent = `⏱ ${formatTime(remainingMs)}`;
      const isUrgent = wholeSec <= 30 && wholeSec > 0;
      timerEl.classList.toggle('urgent', isUrgent);
      if (wholeSec <= 10 && wholeSec > 0) {
        audio.tick();
      }
    },
    () => {
      if (!timerEl) return;
      timerEl.textContent = '⏱ 0:00';
      timerEl.classList.remove('urgent');
      timerEl.classList.add('expired');
      doneBtn.disabled = true;
      setTimeout(() => completeRound(false, true), 900);
    }
  );
}

function renderResults() {
  const total = getTotalScore();
  const maxPossible = getMaxQuizScore() + getMaxOrigamiScore();
  const rank = getRank(total, maxPossible);
  const nameLine = state.playerName
    ? `${escapeHtml(state.playerName)}’s Final Score`
    : 'Your Final Score';

  const origami = state.origamiResult;
  const origamiStatus = origami?.completed
    ? `✓ ${origami.modelName} (${formatTime(origami.remainingMs)} left)`
    : origami?.expired
      ? `⏱ Time’s up (${origami.modelName})`
      : origami
        ? `Skipped (${origami.modelName})`
        : 'Not played';

  screenEl.innerHTML = `
    <section class="wii-card results-card">
      <div class="card-inner">
        <span class="rank-badge">${rank.icon} ${escapeHtml(rank.title)}</span>
        <h2>${nameLine}</h2>

        <div class="total-score-wrap">
          <div class="total-score-num">${total}</div>
          <div class="total-score-den">out of ${maxPossible} possible points</div>
        </div>

        <div class="breakdown-list">
          ${ROUNDS.map(
            (r) => `
            <div class="breakdown-row">
              <span>${r.icon} ${escapeHtml(r.title)}</span>
              <span>${getRoundScore(r)} / ${r.questions.reduce((s, q) => s + q.points, 0)}</span>
            </div>
          `
          ).join('')}
          <div class="breakdown-row">
            <span>🦢 ${escapeHtml(origamiStatus)}</span>
            <span>+${origami?.points ?? 0}</span>
          </div>
        </div>

        <p class="single-try-note">Screenshot this card to share your score in the family chat!</p>

        <button type="button" id="play-again-btn" class="wii-btn wii-btn-primary">
          <span>Play Again</span>
        </button>
      </div>
    </section>
  `;

  document.getElementById('play-again-btn').addEventListener('click', () => {
    audio.tap();
    clearState();
    state = createInitialState();
    audio.setEnabled(state.soundEnabled);
    render();
  });
}

// Initial boot
render();
