/** Âm thanh tổng hợp bằng WebAudio, không cần file. */
type Sfx =
  | 'jump' | 'tongue' | 'gulp' | 'spit' | 'fly' | 'die' | 'win' | 'pop' | 'click' | 'land' | 'cp' | 'gate'
  | 'zap' | 'charge' | 'sting' | 'dust' | 'shield' | 'block' | 'item' | 'hit' | 'clink' | 'boss' | 'crack' | 'heavy';

class AudioFx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  muted = localStorage.getItem('echiu-muted') === '1';

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(m: boolean) {
    this.muted = m;
    localStorage.setItem('echiu-muted', m ? '1' : '0');
  }

  private tone(type: OscillatorType, f0: number, f1: number, dur: number, vol = 0.5, delay = 0) {
    const ctx = this.ctx!;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private noise(dur: number, vol = 0.3, freq = 1200) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(this.master!);
    src.start();
  }

  play(s: Sfx) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    switch (s) {
      case 'jump':
        this.tone('square', 300, 620, 0.12, 0.18);
        break;
      case 'land':
        this.noise(0.06, 0.15, 400);
        break;
      case 'tongue':
        this.tone('sawtooth', 700, 240, 0.12, 0.12);
        this.noise(0.08, 0.15, 2500);
        break;
      case 'gulp':
        this.tone('sine', 420, 110, 0.22, 0.5);
        break;
      case 'spit':
        this.tone('triangle', 180, 900, 0.16, 0.45);
        this.noise(0.1, 0.25, 1800);
        break;
      case 'fly':
        this.tone('sine', 880, 1320, 0.08, 0.3);
        this.tone('sine', 1320, 1760, 0.1, 0.25, 0.07);
        break;
      case 'die':
        this.tone('square', 500, 80, 0.4, 0.2);
        break;
      case 'win':
        [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.22, 0.35, i * 0.11));
        break;
      case 'pop':
        this.tone('sine', 600, 1100, 0.09, 0.35);
        break;
      case 'click':
        this.tone('square', 900, 700, 0.04, 0.12);
        break;
      case 'cp':
        this.tone('triangle', 660, 990, 0.18, 0.3);
        break;
      case 'gate':
        this.noise(0.12, 0.2, 300);
        break;
      case 'zap':
        this.tone('sawtooth', 1400, 200, 0.25, 0.14);
        this.noise(0.22, 0.28, 3200);
        break;
      case 'charge':
        this.tone('sawtooth', 120, 520, 0.7, 0.07);
        break;
      case 'sting':
        this.tone('square', 1300, 1700, 0.06, 0.1);
        break;
      case 'dust':
        [1568, 1976, 2349].forEach((f, i) => this.tone('sine', f, f * 1.05, 0.15, 0.12, i * 0.05));
        break;
      case 'shield':
        this.tone('triangle', 520, 1040, 0.25, 0.3);
        this.tone('sine', 780, 1560, 0.3, 0.2, 0.05);
        break;
      case 'block':
        this.tone('triangle', 900, 600, 0.18, 0.35);
        this.noise(0.08, 0.2, 2500);
        break;
      case 'item':
        [880, 1175, 1568].forEach((f, i) => this.tone('triangle', f, f, 0.1, 0.25, i * 0.06));
        break;
      case 'hit':
        this.tone('square', 260, 90, 0.2, 0.25);
        this.noise(0.1, 0.3, 900);
        break;
      case 'clink':
        this.tone('triangle', 1900, 1500, 0.12, 0.25);
        break;
      case 'boss':
        this.tone('sawtooth', 90, 45, 0.9, 0.25);
        this.noise(0.6, 0.2, 500);
        break;
      case 'crack':
        this.noise(0.15, 0.35, 700);
        this.tone('square', 220, 110, 0.12, 0.12);
        break;
      case 'heavy':
        this.tone('sawtooth', 200, 900, 0.18, 0.2);
        this.noise(0.12, 0.3, 1500);
        break;
    }
  }
}

export const audio = new AudioFx();
