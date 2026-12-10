const EFFECTS = {
  click: [370], correct: [520, 707], mistake: [196, 132], combo: [520, 660, 880, 1050],
  level: [440, 550, 660, 880], express: [970, 1160], over: [330, 260, 196], record: [523, 660, 784, 1047, 1318],
};
const MUSIC = [130.81, 0, 196, 164.81, 130.81, 261.63, 196, 0, 116.54, 0, 174.61, 146.83, 116.54, 233.08, 174.61, 0];

export class AudioManager {
  constructor(settings) { this.settings = settings; }

  unlock() {
    const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Context) return;
    try {
      this.context ??= new Context();
      if (this.context.state === 'suspended') void this.context.resume().catch(() => {});
    } catch { /* The game remains playable without audio. */ }
  }

  tone(frequency, offset, duration, amount, wave, music = false) {
    if (!this.context || this.context.state !== 'running' || this.settings.muted || this.blocked || !amount) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    const now = this.context.currentTime + offset;
    oscillator.type = wave;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, amount), now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(this.context.destination);
    const voices = music ? this.musicVoices : this.effectVoices;
    voices.add(oscillator);
    oscillator.onended = () => { voices.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  musicVoices = new Set();
  effectVoices = new Set();

  play(name) {
    const notes = EFFECTS[name] ?? [];
    notes.forEach((note, i) => this.tone(note, i * 0.061, 0.135, this.settings.effects * 0.11, name === 'mistake' ? 'sawtooth' : 'triangle'));
  }

  stopVoices(voices) {
    for (const voice of voices) {
      try { voice.stop(); } catch { /* Already ended. */ }
    }
    voices.clear();
  }

  silence() {
    this.stopVoices(this.musicVoices);
    this.stopVoices(this.effectVoices);
  }

  setPlaying(playing) {
    if (!playing) {
      clearInterval(this.timer);
      this.timer = null;
      this.stopVoices(this.musicVoices);
    } else if (!this.timer) {
      let index = 0;
      this.timer = setInterval(() => {
        const note = MUSIC[index++ % MUSIC.length];
        if (note) this.tone(note, 0, 0.20, this.settings.music * 0.09, 'sine', true);
      }, 235);
    }
  }
}
