export function formatTime(ms) {
  const clamped = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function startCountdown(endTimeMs, onTick, onExpire) {
  let lastWholeSecond = null;

  function step() {
    const remaining = Math.max(0, endTimeMs - Date.now());
    const wholeSec = Math.ceil(remaining / 1000);
    if (wholeSec !== lastWholeSecond) {
      lastWholeSecond = wholeSec;
      onTick(remaining, wholeSec);
    }
    if (remaining <= 0) {
      stop();
      onExpire();
    }
  }

  const intervalId = setInterval(step, 200);
  step();

  function stop() {
    clearInterval(intervalId);
  }

  return stop;
}
