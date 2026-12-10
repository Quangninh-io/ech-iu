/** Hiệu ứng âm thanh tổng hợp bằng WebAudio + nhạc nền (file bgm.m4a, phát lặp). */
import bgmUrl from '../assets/music/bgm.m4a';

type Sfx =
  | 'jump' | 'tongue' | 'gulp' | 'spit' | 'fly' | 'die' | 'win' | 'pop' | 'click' | 'land' | 'cp' | 'gate'
  | 'zap' | 'charge' | 'sting' | 'dust' | 'shield' | 'block' | 'item' | 'hit' | 'clink' | 'boss' | 'crack' | 'heavy';

class AudioFx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  /** âm lượng nhạc nền / tiếng hiệu ứng (0..1), người chơi chỉnh trong Cài đặt */
  musicVol = readVol('echiu-music');
  sfxVol = readVol('echiu-sfx');
  private music: HTMLAudioElement | null = null;
  private musicGain: GainNode | null = null;

  constructor() {
    // app chạy nền / khoá màn hình thì tắt nhạc, quay lại thì phát tiếp
    document.addEventListener('visibilitychange', () => this.syncMusic());
  }

  /** gọi trong cử chỉ chạm/phím đầu tiên (trình duyệt chặn tự phát) */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = SFX_VOL * this.sfxVol;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.music) {
      const a = new Audio(bgmUrl);
      a.loop = true;
      a.preload = 'auto';
      a.setAttribute('playsinline', '');
      this.music = a;
      try {
        // đi qua WebAudio để chỉnh được âm lượng cả trên iOS (iOS bỏ qua audio.volume)
        const src = this.ctx.createMediaElementSource(a);
        const g = this.ctx.createGain();
        g.gain.value = MUSIC_VOL * this.musicVol;
        src.connect(g);
        g.connect(this.ctx.destination);
        this.musicGain = g;
      } catch {
        a.volume = MUSIC_VOL * this.musicVol;
      }
    }
    this.syncMusic();
  }

  /** đang chiếu quảng cáo: tắt nhạc và tiếng (không đổi lựa chọn tắt/bật âm của người chơi) */
  private adOn = false;
  setAdPlaying(on: boolean) {
    this.adOn = on;
    this.syncMusic();
  }

  setMusicVol(v: number) {
    this.musicVol = Math.max(0, Math.min(1, v));
    localStorage.setItem('echiu-music', String(this.musicVol));
    if (this.musicGain) this.musicGain.gain.value = MUSIC_VOL * this.musicVol;
    else if (this.music) this.music.volume = MUSIC_VOL * this.musicVol;
    this.syncMusic();
  }

  setSfxVol(v: number) {
    this.sfxVol = Math.max(0, Math.min(1, v));
    localStorage.setItem('echiu-sfx', String(this.sfxVol));
    if (this.master) this.master.gain.value = SFX_VOL * this.sfxVol;
  }

  private syncMusic() {
    const a = this.music;
    if (!a) return;
    if (this.musicVol <= 0 || this.adOn || document.hidden) a.pause();
    else if (a.paused) {
      if (this.ctx?.state === 'suspended') this.ctx.resume();
      a.play().catch(() => {});
    }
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
    if (this.sfxVol <= 0 || this.adOn || !this.ctx || this.ctx.state !== 'running') return;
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

const MUSIC_VOL = 0.4;
const SFX_VOL = 0.35;

/** Đọc âm lượng đã lưu; bản cũ chỉ có nút tắt/bật (echiu-muted) */
function readVol(key: string) {
  const v = localStorage.getItem(key);
  if (v !== null && !Number.isNaN(Number(v))) return Math.max(0, Math.min(1, Number(v)));
  return localStorage.getItem('echiu-muted') === '1' ? 0 : 1;
}

export const audio = new AudioFx();
