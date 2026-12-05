// Sound from nothing: a small WebAudio synth — scan sweeps, survey hums and a
// discovery chime, all generated, no audio files. Starts on the first input,
// as browsers require a gesture before they make noise.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.master = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    this.ctx = new AudioCtor();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.16;
    this.master.connect(this.ctx.destination);
  }

  tone(freqFrom, freqTo, seconds, type = 'sine', volume = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t + seconds);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }

  scan() {
    this.tone(320, 1240, 0.7, 'sine', 0.7);
  }

  surveyTick() {
    this.tone(660, 660, 0.05, 'square', 0.25);
  }

  discovery() {
    this.tone(523, 523, 0.14, 'triangle', 0.8);
    setTimeout(() => this.tone(659, 659, 0.14, 'triangle', 0.8), 90);
    setTimeout(() => this.tone(784, 784, 0.3, 'triangle', 0.9), 180);
  }

  hazard() {
    this.tone(220, 90, 0.4, 'sawtooth', 0.7);
  }

  dock() {
    this.tone(392, 392, 0.12, 'triangle', 0.7);
    setTimeout(() => this.tone(523, 523, 0.22, 'triangle', 0.7), 100);
  }
}
