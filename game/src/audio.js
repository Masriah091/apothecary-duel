// Apothecary Duel — synthesized sound, WebAudio only, no audio files.
// Every sound is a tiny oscillator/noise burst built at runtime.
export function createAudio() {
  const audio = {
    ctx: null, master: null, muted: false,
    ensure() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.22;
        this.master.connect(this.ctx.destination);
      } catch { /* headless / no audio: stay silent */ }
    },
    tone(freq, dur, type, vol, slideTo) {
      if (!this.ctx || this.muted) return;
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g); g.connect(this.master);
      osc.start(t0); osc.stop(t0 + dur);
    },
    noise(dur, vol, lowpass) {
      if (!this.ctx || this.muted) return;
      const t0 = this.ctx.currentTime;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass || 1200;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(filter); filter.connect(g); g.connect(this.master);
      src.start(t0);
    },
    hit(heavy) {
      this.tone(heavy ? 140 : 190, 0.12, 'square', heavy ? 0.5 : 0.35, 60);
      this.noise(0.09, heavy ? 0.4 : 0.25, 900);
    },
    block() { this.tone(320, 0.08, 'triangle', 0.25, 240); this.noise(0.05, 0.15, 2400); },
    whoosh() { this.noise(0.14, 0.18, 700); },
    jump() { this.tone(280, 0.14, 'sine', 0.2, 520); },
    ko() {
      this.tone(90, 0.5, 'sawtooth', 0.45, 40);
      this.noise(0.4, 0.35, 500);
      this.tone(660, 0.3, 'sine', 0.15, 990);
    },
    round() { this.tone(440, 0.12, 'square', 0.25); setTimeout(() => this.tone(660, 0.2, 'square', 0.25), 130); },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.28), i * 120));
    },
  };
  return audio;
}
