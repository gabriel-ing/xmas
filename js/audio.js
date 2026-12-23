class WiiAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
  }

  tone(freq, startOffset, duration, type = 'sine', volume = 0.08) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  tap() {
    this.tone(784, 0, 0.09, 'sine', 0.06);
    this.tone(1046.5, 0.02, 0.1, 'triangle', 0.035);
  }

  correct() {
    this.tone(523.25, 0, 0.16, 'triangle', 0.08);
    this.tone(659.25, 0.07, 0.18, 'triangle', 0.08);
    this.tone(783.99, 0.14, 0.24, 'sine', 0.085);
    this.tone(1046.5, 0.21, 0.34, 'sine', 0.07);
  }

  wrong() {
    this.tone(280, 0, 0.16, 'sine', 0.075);
    this.tone(210, 0.1, 0.24, 'sine', 0.06);
  }

  tick() {
    this.tone(880, 0, 0.05, 'sine', 0.035);
  }

  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      this.tone(freq, i * 0.08, 0.42, i % 2 === 0 ? 'triangle' : 'sine', 0.07);
    });
  }
}

export const audio = new WiiAudio();
