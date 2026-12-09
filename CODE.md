# Ếch Iu — Source code

Xuất ngày 2026-12-09. Không gồm file ảnh/SVG, node_modules, android/ios, và file bí mật (.env.local, keystore).

## Mục lục

- [package.json](#packagejson)
- [index.html](#indexhtml)
- [vite.config.ts](#viteconfigts)
- [tsconfig.json](#tsconfigjson)
- [capacitor.config.ts](#capacitorconfigts)
- [firebase.json](#firebasejson)
- [database.rules.json](#databaserulesjson)
- [.env.example](#envexample)
- [src/game/audio.ts](#srcgameaudiots)
- [src/game/constants.ts](#srcgameconstantsts)
- [src/game/draw.ts](#srcgamedrawts)
- [src/game/game.ts](#srcgamegamets)
- [src/game/input.ts](#srcgameinputts)
- [src/game/level.ts](#srcgamelevelts)
- [src/game/levels.ts](#srcgamelevelsts)
- [src/game/remote.ts](#srcgameremotets)
- [src/game/sprites.ts](#srcgamespritests)
- [src/game/tiles.ts](#srcgametilests)
- [src/i18n.ts](#srci18nts)
- [src/main.ts](#srcmaints)
- [src/native.ts](#srcnativets)
- [src/net/firebaseStore.ts](#srcnetfirebasestorets)
- [src/net/localStore.ts](#srcnetlocalstorets)
- [src/net/room.ts](#srcnetroomts)
- [src/net/store.ts](#srcnetstorets)
- [src/style.css](#srcstylecss)

## package.json

```json
{
  "name": "ech-iu",
  "private": true,
  "version": "1.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite --host",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview --host"
  },
  "devDependencies": {
    "@capacitor/assets": "^4.0.0",
    "@capacitor/cli": "^9.1.1",
    "typescript": "^7.0.2",
    "vite": "^8.4.1"
  },
  "dependencies": {
    "@capacitor-firebase/crashlytics": "^8.7.0",
    "@capacitor/android": "^9.1.1",
    "@capacitor/app": "^9.0.2",
    "@capacitor/core": "^9.1.1",
    "@capacitor/haptics": "^9.0.0",
    "@capacitor/ios": "^9.1.1",
    "@capacitor/share": "^9.0.2",
    "@capacitor/splash-screen": "^9.0.2",
    "@capacitor/status-bar": "^9.0.2",
    "firebase": "^13.4.0"
  }
}
```

## index.html

```html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
    <meta name="theme-color" content="#F9D6CF" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Chiếc Lưỡi Thần Kỳ" />
    <meta name="description" content="Chiếc Lưỡi Thần Kỳ (Magic Tongue) — game co-op cho hai người: lè lưỡi, nuốt, nhổ nhau qua từng màn." />
    <link rel="manifest" href="./manifest.webmanifest" />
    <link rel="icon" href="./icon-192.png" />
    <link rel="apple-touch-icon" href="./icon-192.png" />
    <title>Chiếc Lưỡi Thần Kỳ</title>
  </head>
  <body>
    <canvas id="game"></canvas>
    <div id="ui"></div>
    <div id="rotate">
      <div class="rotate-phone">📱</div>
      <p>Xoay ngang điện thoại để chơi nhé</p>
    </div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

## vite.config.ts

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { host: true },
  build: { target: 'es2020', chunkSizeWarningLimit: 1200 },
});
```

## tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "strict": true,
    "noUnusedLocals": true,
    "skipLibCheck": true,
    "types": ["vite/client"],
    "isolatedModules": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

## capacitor.config.ts

```ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mkeyio.echiu',
  appName: 'Chiếc Lưỡi Thần Kỳ',
  webDir: 'dist',
  backgroundColor: '#FBEBD8',
  ios: {
    contentInset: 'never',
    scrollEnabled: false,
  },
  android: {
    backgroundColor: '#FBEBD8',
    // chỉ bật khi build thử để soi lỗi trên máy thật: CAP_DEBUG=1 npx cap sync
    webContentsDebuggingEnabled: process.env.CAP_DEBUG === '1',
  },
  // tránh trùng tên gói SwiftPM của Firebase (theo hướng dẫn @capacitor-firebase/crashlytics)
  experimental: {
    ios: { spm: { packageOptions: { '@capacitor-firebase/crashlytics': { symlink: true } } } },
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 800,
      backgroundColor: '#FBEBD8',
      showSpinner: false,
    },
  },
};

export default config;
```

## firebase.json

```json
{
  "database": { "rules": "database.rules.json" },
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [{ "source": "**", "destination": "/index.html" }]
  }
}
```

## database.rules.json

```json
{
  "rules": {
    "rooms": {
      "$code": {
        ".read": "auth != null",
        ".write": "auth != null && $code.length <= 6",
        "players": {
          "$slot": {
            ".validate": "$slot === '0' || $slot === '1'"
          }
        }
      }
    }
  }
}
```

## .env.example

```
# Sao chép file này thành .env.local rồi điền thông tin từ Firebase Console
# (Project settings → General → Your apps → Web app → SDK setup and configuration)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

## src/game/audio.ts

```ts
/** Âm thanh tổng hợp bằng WebAudio, không cần file. */
type Sfx = 'jump' | 'tongue' | 'gulp' | 'spit' | 'fly' | 'die' | 'win' | 'pop' | 'click' | 'land' | 'cp' | 'gate';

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
    }
  }
}

export const audio = new AudioFx();
```

## src/game/constants.ts

```ts
export const TILE = 32;
/** Chiều cao vùng nhìn (đơn vị thế giới). Màn hình ngang điện thoại ~ 11 ô. */
export const VIEW_H = 352;

export const FROG_W = 24;
export const FROG_H = 26;

export const PHYS = {
  gravity: 1700,
  maxFall: 900,
  run: 165,
  runHold: 140,
  accelGround: 1900,
  accelAir: 1150,
  friction: 2200,
  airFriction: 260,
  jump: 540,
  jumpHold: 470,
  jumpCut: 240,
  coyote: 0.09,
  buffer: 0.13,
};

export const TONGUE = {
  max: 165,
  out: 1000,
  back: 1300,
  reel: 900,
  pull: 640,
  spit: 720,
  grabRadius: 17,
  hookRadius: 16,
};

/** Cổng đóng lại sau khi rời nút bao lâu (giây). */
export const GATE_DELAY = 0.35;

export const SEND_INTERVAL = 1 / 15;
export const INTERP_DELAY = 120;

/** Trạng thái ếch */
export enum FS {
  Normal = 0,
  Pulled = 1,
  Eaten = 2,
  Dead = 3,
}

/** Trạng thái lưỡi */
export enum TS {
  Idle = 0,
  Out = 1,
  Back = 2,
  Reel = 3,
  Pull = 4,
  Hang = 5,
}

/** mouth: chỗ lưỡi thè ra (so với tâm-đáy, khi quay mặt sang phải) */
export const SKINS = [
  { id: 'green', name: 'Ếch xanh', en: 'Green Frog', color: '#C5D6A7', dark: '#7FA05A', mouth: { x: 4, y: -20 } },
  { id: 'beige', name: 'Ếch be', en: 'Beige Frog', color: '#E1D4BD', dark: '#B39E78', mouth: { x: 4, y: -20 } },
  { id: 'round-boy', name: 'Tròn trai', en: 'Round Boy', color: '#7F9682', dark: '#56695A', mouth: { x: 2, y: -13 } },
  { id: 'round-girl', name: 'Tròn gái', en: 'Round Girl', color: '#86AD7F', dark: '#E07FA6', mouth: { x: 2, y: -13 } },
];

/** Số mạng chung của hai người cho mỗi màn */
export const MAX_LIVES = 5;

/** Nền: 0 thường, 1 Giáng sinh */
export const THEMES = [
  { id: 'normal', name: 'Thường', en: 'Classic', icon: '🌿' },
  { id: 'xmas', name: 'Giáng sinh', en: 'Christmas', icon: '🎄' },
];
```

## src/game/draw.ts

```ts
import { TILE, TONGUE, SKINS } from './constants';
import type { Level, Plate, Pt, Rect, PadSeg } from './level';
import { SPRITES, XMAS } from './sprites';
import { PAL } from './tiles';

type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const OUT = PAL.outline;

// ---------------- Nền trời ----------------
export function drawSky(g: C, w: number, h: number, camX: number, camY: number, S: number, time: number, theme = 0) {
  if (theme === 1) return drawXmasSky(g, w, h, camX, camY, S, time);
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#F9D6CF');
  grad.addColorStop(0.55, '#FBEBD8');
  grad.addColorStop(1, '#E3F1DA');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);

  // mây
  for (let i = 0; i < 7; i++) {
    const span = w + 260 * S;
    const x = ((((i * 397 + time * (6 + i)) * S - camX * S * 0.12) % span) + span) % span - 130 * S;
    const y = (30 + ((i * 53) % 110)) * S - camY * S * 0.05;
    cloud(g, x, y, (0.7 + (i % 3) * 0.25) * S);
  }
  // đồi xa và gần
  hills(g, w, h, camX * 0.2, camY * 0.1, S, '#D6E8C4', 0.55, 90, 0.004);
  hills(g, w, h, camX * 0.4, camY * 0.2, S, '#C2DFAA', 0.68, 60, 0.007);
}

// ---------------- Nền Giáng sinh ----------------
function hash(a: number, b: number) {
  let x = (a * 374761393 + b * 668265263) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function drawXmasSky(g: C, w: number, h: number, camX: number, camY: number, S: number, time: number) {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#F4E2CC');
  grad.addColorStop(0.6, '#F8EBDC');
  grad.addColorStop(1, '#EEF1F4');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);

  // giấy dán tường: đồ Giáng sinh rải đều, trôi chậm theo camera
  if (XMAS.length) {
    const CELL = 96;
    const px = camX * 0.15,
      py = camY * 0.08;
    const vw = w / S,
      vh = h / S;
    const c0 = Math.floor(px / CELL) - 1,
      c1 = Math.ceil((px + vw) / CELL) + 1;
    const r0 = Math.floor(py / CELL) - 1,
      r1 = Math.ceil((py + vh) / CELL) + 1;
    g.save();
    g.globalAlpha = 0.9;
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) {
        const k = hash(c, r);
        const it = XMAS[Math.floor(hash(r, c + 99) * XMAS.length)];
        const sc = 0.95 + k * 0.3;
        const x = (c * CELL + (r % 2 ? CELL / 2 : 0) + (hash(c + 7, r) - 0.5) * 30 - px) * S;
        const y = (r * CELL + (hash(c, r + 5) - 0.5) * 26 - py) * S + Math.sin(time * 0.8 + c * 1.7 + r) * 1.5 * S;
        const rot = (hash(c + 3, r + 3) - 0.5) * 0.5;
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        g.drawImage(it.img, (-it.w / 2) * sc * S, (-it.h / 2) * sc * S, it.w * sc * S, it.h * sc * S);
        g.restore();
      }
    g.restore();
  }
  // đồi tuyết
  hills(g, w, h, camX * 0.2, camY * 0.1, S, '#F2F4F6', 0.6, 80, 0.004);
  hills(g, w, h, camX * 0.4, camY * 0.2, S, '#E2E9EF', 0.72, 55, 0.007);
}

/** Tuyết rơi (toạ độ màn hình, vẽ trên cùng) */
export function drawSnow(g: C, w: number, h: number, camX: number, camY: number, S: number, time: number) {
  g.fillStyle = 'rgba(255,255,255,0.9)';
  const vw = w / S,
    vh = h / S;
  for (let i = 0; i < 70; i++) {
    const depth = 0.4 + hash(i, 1) * 0.6;
    const span = vw + 40;
    const fall = 14 + depth * 22;
    const x = ((((hash(i, 2) * span + Math.sin(time * 0.9 + i) * 10 - camX * depth * 0.5) % span) + span) % span) - 20;
    const y = ((((hash(i, 3) * (vh + 20) + time * fall - camY * depth * 0.5) % (vh + 20)) + vh + 20) % (vh + 20)) - 10;
    g.beginPath();
    g.arc(x * S, y * S, (0.8 + depth * 1.3) * S, 0, TAU);
    g.fill();
  }
}

function cloud(g: C, x: number, y: number, s: number) {
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.beginPath();
  g.ellipse(x, y, 34 * s, 13 * s, 0, 0, TAU);
  g.ellipse(x - 18 * s, y + 3 * s, 20 * s, 10 * s, 0, 0, TAU);
  g.ellipse(x + 14 * s, y - 7 * s, 20 * s, 13 * s, 0, 0, TAU);
  g.fill();
}

function hills(g: C, w: number, h: number, ox: number, oy: number, S: number, color: string, base: number, amp: number, freq: number) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, h);
  const by = h * base - oy * S * 0.3;
  for (let sx = 0; sx <= w + 8; sx += 8) {
    const wx = sx / S + ox;
    const y = by - (Math.sin(wx * freq) * 0.5 + 0.5) * amp * S - Math.sin(wx * freq * 2.7 + 1) * amp * 0.25 * S;
    g.lineTo(sx, y);
  }
  g.lineTo(w, h);
  g.closePath();
  g.fill();
}

// ---------------- Vật thể (toạ độ thế giới) ----------------
export function drawPad(g: C, p: PadSeg, time: number) {
  const cx = (p.x0 + p.x1) / 2;
  const rx = (p.x1 - p.x0) / 2 + 3;
  const cy = p.y + 5 + Math.sin(time * 2 + p.x0) * 0.8;
  g.lineWidth = 2.5;
  g.strokeStyle = OUT;
  g.fillStyle = PAL.pad;
  g.beginPath();
  g.ellipse(cx, cy, rx, 6.5, 0, 0.25, TAU - 0.05);
  g.lineTo(cx, cy);
  g.closePath();
  g.fill();
  g.stroke();
  g.strokeStyle = PAL.padDark;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(cx - rx * 0.6, cy - 1);
  g.lineTo(cx, cy);
  g.lineTo(cx - rx * 0.3, cy + 4);
  g.stroke();
}

export function drawWater(g: C, lv: Level, x0: number, x1: number, y0: number, y1: number, time: number) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (lv.tiles[y * lv.w + x] !== 5) continue;
      const above = y > 0 ? lv.tiles[(y - 1) * lv.w + x] : 0;
      const px = x * TILE,
        py = y * TILE;
      if (above === 5) {
        g.fillStyle = PAL.water;
        g.fillRect(px - 0.3, py - 0.3, TILE + 0.6, TILE + 0.6);
        continue;
      }
      g.fillStyle = PAL.water;
      g.beginPath();
      g.moveTo(px - 0.3, py + TILE + 0.3);
      for (let i = 0; i <= 8; i++) {
        const wx = px + (i / 8) * TILE;
        g.lineTo(wx, py + 7 + Math.sin(wx * 0.15 + time * 3) * 2.2);
      }
      g.lineTo(px + TILE + 0.3, py + TILE + 0.3);
      g.closePath();
      g.fill();
      g.strokeStyle = PAL.waterTop;
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i <= 8; i++) {
        const wx = px + (i / 8) * TILE;
        const wy = py + 7 + Math.sin(wx * 0.15 + time * 3) * 2.2;
        if (i === 0) g.moveTo(wx, wy);
        else g.lineTo(wx, wy);
      }
      g.stroke();
    }
  }
}

const CH_COLORS = [
  { main: '#F29BB2', dark: '#C0607E' },
  { main: '#7CCFC4', dark: '#3E978C' },
];

export function drawGate(g: C, x: number, y: number, ch: number, closed: boolean) {
  const col = CH_COLORS[ch] ?? CH_COLORS[0];
  const px = x * TILE,
    py = y * TILE;
  if (!closed) {
    g.strokeStyle = col.dark;
    g.globalAlpha = 0.35;
    g.setLineDash([3, 4]);
    g.lineWidth = 1.5;
    g.strokeRect(px + 7, py + 1, TILE - 14, TILE - 2);
    g.setLineDash([]);
    g.globalAlpha = 1;
    return;
  }
  g.fillStyle = '#C98C55';
  g.strokeStyle = OUT;
  g.lineWidth = 2.2;
  for (let i = 0; i < 2; i++) {
    const bx = px + 5 + i * 11;
    g.beginPath();
    g.roundRect(bx, py - 0.5, 10, TILE + 1, 3);
    g.fill();
    g.stroke();
  }
  g.fillStyle = col.main;
  g.beginPath();
  g.arc(px + TILE / 2, py + TILE / 2, 4, 0, TAU);
  g.fill();
  g.lineWidth = 1.5;
  g.stroke();
}

export function drawBridge(g: C, x: number, y: number, ch: number, active: boolean) {
  const col = CH_COLORS[ch] ?? CH_COLORS[0];
  const px = x * TILE,
    py = y * TILE;
  if (!active) {
    g.strokeStyle = col.dark;
    g.globalAlpha = 0.4;
    g.setLineDash([3, 4]);
    g.lineWidth = 1.5;
    g.strokeRect(px + 1, py + 2, TILE - 2, 12);
    g.setLineDash([]);
    g.globalAlpha = 1;
    return;
  }
  g.fillStyle = '#D9A066';
  g.strokeStyle = OUT;
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(px - 0.5, py + 1, TILE + 1, 13, 2);
  g.fill();
  g.stroke();
  g.strokeStyle = col.dark;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(px + TILE / 2, py + 3);
  g.lineTo(px + TILE / 2, py + 12);
  g.stroke();
  g.fillStyle = col.main;
  g.fillRect(px, py + 1.5, TILE, 3);
}

export function drawPlate(g: C, p: Plate, pressed: boolean) {
  const col = CH_COLORS[p.ch] ?? CH_COLORS[0];
  const bx = p.x + 4,
    by = p.y + TILE;
  const hgt = pressed ? 3 : 7;
  g.strokeStyle = OUT;
  g.lineWidth = 2;
  g.fillStyle = '#A9784C';
  g.beginPath();
  g.roundRect(bx - 2, by - 4, TILE - 4, 4.5, 2);
  g.fill();
  g.stroke();
  g.fillStyle = col.main;
  g.beginPath();
  g.roundRect(bx + 2, by - 4 - hgt, TILE - 12, hgt + 1, 3);
  g.fill();
  g.stroke();
}

export function drawHook(g: C, h: Pt, time: number, highlight: boolean) {
  const bob = Math.sin(time * 2 + h.x * 0.05) * 1.5;
  const cx = h.x,
    cy = h.y + bob;
  if (highlight) {
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 2;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.arc(cx, cy, 15 + Math.sin(time * 6) * 1.5, 0, TAU);
    g.stroke();
    g.setLineDash([]);
  }
  // cuống
  g.strokeStyle = PAL.grassDark;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx, cy + 6);
  g.quadraticCurveTo(cx + 4, cy + 14, cx + 1, cy + 20);
  g.stroke();
  g.fillStyle = '#F7A8C4';
  g.strokeStyle = OUT;
  g.lineWidth = 1.8;
  const rot = time * 0.6;
  for (let i = 0; i < 5; i++) {
    const a = rot + (i / 5) * TAU;
    g.beginPath();
    g.ellipse(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 5.2, 3.6, a, 0, TAU);
    g.fill();
    g.stroke();
  }
  g.fillStyle = '#FFD86B';
  g.beginPath();
  g.arc(cx, cy, 3.8, 0, TAU);
  g.fill();
  g.stroke();
}

export function drawFly(g: C, f: Pt, time: number) {
  const x = f.x + Math.sin(time * 1.7 + f.x) * 3;
  const y = f.y + Math.sin(time * 3.1 + f.y) * 2.5;
  const flap = Math.sin(time * 40) * 0.5 + 0.5;
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.strokeStyle = OUT;
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(x - 3, y - 4, 4, 2 + flap * 2, -0.5, 0, TAU);
  g.ellipse(x + 3, y - 4, 4, 2 + flap * 2, 0.5, 0, TAU);
  g.fill();
  g.stroke();
  g.fillStyle = '#3B3346';
  g.beginPath();
  g.ellipse(x, y, 4.5, 3.5, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#E86A6A';
  g.beginPath();
  g.arc(x + 3, y - 1, 1.5, 0, TAU);
  g.fill();
}

export function drawCheckpoint(g: C, c: Pt, active: boolean, time: number) {
  const x = c.x,
    y = c.y;
  g.strokeStyle = OUT;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y - 30);
  g.stroke();
  g.fillStyle = '#8B5A3C';
  g.beginPath();
  g.roundRect(x - 3.5, y - 38, 7, 14, 3.5);
  g.fill();
  g.stroke();
  // lá cờ hình tim
  const wave = Math.sin(time * 4) * 1.5;
  g.save();
  g.translate(x + 9, y - 22 + wave * 0.3);
  g.fillStyle = active ? '#FF7FA3' : '#E4D8CF';
  g.strokeStyle = OUT;
  g.lineWidth = 1.6;
  heartPath(g, 0, 0, active ? 7 : 6);
  g.fill();
  g.stroke();
  g.restore();
}

export function heartPath(g: C, x: number, y: number, s: number) {
  g.beginPath();
  g.moveTo(x, y + s * 0.9);
  g.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.8, y - s * 1.2, x, y - s * 0.45);
  g.bezierCurveTo(x + s * 0.8, y - s * 1.2, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
  g.closePath();
}

export function drawExit(g: C, r: Rect, time: number, glow: number) {
  const cx = r.x + r.w / 2;
  const by = r.y + r.h;
  // quầng sáng
  const rg = g.createRadialGradient(cx, by - 20, 4, cx, by - 20, 60);
  rg.addColorStop(0, `rgba(255,190,210,${0.45 + glow * 0.4})`);
  rg.addColorStop(1, 'rgba(255,190,210,0)');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(cx, by - 20, 60, 0, TAU);
  g.fill();
  // lá sen lớn
  g.fillStyle = PAL.pad;
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(cx, by - 3, r.w / 2 + 8, 6, 0, 0, TAU);
  g.fill();
  g.stroke();
  // hoa sen
  const petals = [
    [-0.9, 16, '#F7B6CB'],
    [0.9, 16, '#F7B6CB'],
    [-0.45, 20, '#FAC6D6'],
    [0.45, 20, '#FAC6D6'],
    [0, 23, '#FDD7E3'],
  ] as const;
  for (const [a, len, col] of petals) {
    g.save();
    g.translate(cx, by - 6);
    g.rotate(a + Math.sin(time * 1.5 + a) * 0.04);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(-9, -len * 0.6, 0, -len);
    g.quadraticCurveTo(9, -len * 0.6, 0, 0);
    g.fill();
    g.stroke();
    g.restore();
  }
  // trái tim bay lên
  for (let i = 0; i < 4; i++) {
    const t = (time * 0.5 + i / 4) % 1;
    const hx = cx + Math.sin(t * 6 + i * 2) * 14;
    const hy = by - 30 - t * 50;
    g.globalAlpha = (1 - t) * 0.9;
    g.fillStyle = '#FF7FA3';
    heartPath(g, hx, hy, 4 + i * 0.5);
    g.fill();
  }
  g.globalAlpha = 1;
}

export function drawSign(g: C, x: number, y: number, near: boolean, time: number) {
  g.strokeStyle = OUT;
  g.lineWidth = 2;
  g.fillStyle = '#B98257';
  g.beginPath();
  g.roundRect(x - 2, y - 18, 4, 18, 1);
  g.fill();
  g.stroke();
  const bob = near ? Math.sin(time * 5) * 1.2 : 0;
  g.fillStyle = '#E9C08E';
  g.beginPath();
  g.roundRect(x - 11, y - 31 + bob, 22, 15, 3);
  g.fill();
  g.stroke();
  g.fillStyle = OUT;
  g.font = 'bold 11px "Baloo 2", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('?', x, y - 23 + bob);
}

// ---------------- Ếch ----------------
export interface FrogView {
  x: number; // tâm
  y: number; // đáy (chân)
  facing: number;
  skin: number;
  open: boolean;
  sx: number;
  sy: number;
  alpha?: number;
  /** đội mũ Noel */
  hat?: boolean;
}

export function drawFrog(g: C, v: FrogView) {
  const sk = SPRITES[v.skin] ?? SPRITES[0];
  if (!sk) return;
  const spr = v.open ? sk.open : sk.idle;
  const flip = v.facing !== spr.natural;
  g.save();
  g.translate(v.x, v.y + 1.5);
  g.scale((flip ? -1 : 1) * v.sx, v.sy);
  if (v.alpha !== undefined) g.globalAlpha = v.alpha;
  // bóng
  g.fillStyle = 'rgba(58,38,24,0.18)';
  g.beginPath();
  g.ellipse(0, -1, spr.w * 0.36, 3, 0, 0, TAU);
  g.fill();
  g.drawImage(spr.img, -spr.w / 2, -spr.h, spr.w, spr.h);
  if (v.hat) santaHat(g, spr.natural, v.skin, spr.h);
  g.restore();
}

/** Mũ Noel trên đầu (toạ độ sprite: gốc ở chân, đầu hướng natural) */
function santaHat(g: C, nat: number, skin: number, h: number) {
  const round = skin >= 2;
  // ếch: đội lệch về phía mặt; ếch tròn: giữa đỉnh đầu
  const cx = round ? 1.5 : nat * 3,
    top = round ? -h + 3.2 : -h + 4.5;
  g.save();
  g.translate(cx, top);
  g.rotate(nat * (round ? 0.18 : 0.3));
  g.lineJoin = 'round';
  g.fillStyle = '#E0464E';
  g.strokeStyle = OUT;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-8, 0);
  g.quadraticCurveTo(-4, -12, 5, -13);
  g.quadraticCurveTo(10, -12, 11, -6);
  g.quadraticCurveTo(7, -9, 4, -7);
  g.quadraticCurveTo(7, -3, 8, 0);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#FFFDF8';
  g.beginPath();
  g.roundRect(-9.5, -2, 19, 5, 2.5);
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(11, -5.5, 2.6, 0, TAU);
  g.fill();
  g.stroke();
  g.restore();
}

/** Toạ độ miệng (so với tâm-đáy) */
export function mouthOffset(facing: number, skin = 0) {
  const m = (SKINS[skin] ?? SKINS[0]).mouth;
  return { x: facing * m.x, y: m.y };
}

export function drawTongue(g: C, mx: number, my: number, ang: number, len: number) {
  if (len < 1) return;
  const tx = mx + Math.cos(ang) * len;
  const ty = my + Math.sin(ang) * len;
  g.lineCap = 'round';
  g.strokeStyle = '#3E0C0E';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(mx, my);
  g.lineTo(tx, ty);
  g.stroke();
  g.strokeStyle = '#CE7088';
  g.lineWidth = 4.4;
  g.stroke();
  // đầu lưỡi
  g.save();
  g.translate(tx, ty);
  g.rotate(ang);
  g.fillStyle = '#CE7088';
  g.strokeStyle = '#3E0C0E';
  g.lineWidth = 1.6;
  g.beginPath();
  g.ellipse(1, 0, 7, 5, 0, 0, TAU);
  g.fill();
  g.stroke();
  g.strokeStyle = '#A46270';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-3, 0);
  g.lineTo(4, 0);
  g.stroke();
  g.restore();
}

export function drawAim(g: C, mx: number, my: number, ang: number, spit: boolean, gravity: number) {
  g.fillStyle = 'rgba(255,255,255,0.95)';
  g.strokeStyle = 'rgba(58,38,24,0.55)';
  g.lineWidth = 1;
  if (!spit) {
    for (let d = 14; d <= TONGUE.max; d += 12) {
      g.beginPath();
      g.arc(mx + Math.cos(ang) * d, my + Math.sin(ang) * d, 2.2, 0, TAU);
      g.fill();
      g.stroke();
    }
    return;
  }
  let x = mx,
    y = my,
    vx = Math.cos(ang) * TONGUE.spit,
    vy = Math.sin(ang) * TONGUE.spit;
  for (let i = 0; i < 26; i++) {
    for (let k = 0; k < 2; k++) {
      x += vx * (1 / 60);
      y += vy * (1 / 60);
      vy += gravity * (1 / 60);
    }
    if (i % 2 === 0) {
      g.beginPath();
      g.arc(x, y, 2.6 - i * 0.05, 0, TAU);
      g.fill();
      g.stroke();
    }
  }
}

export function drawNameTag(g: C, x: number, y: number, name: string, skin: number) {
  g.font = '600 8px "Baloo 2", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const w = Math.min(80, g.measureText(name).width + 10);
  g.fillStyle = 'rgba(255,255,255,0.8)';
  g.strokeStyle = SKINS[skin]?.dark ?? '#888';
  g.lineWidth = 1;
  g.beginPath();
  g.roundRect(x - w / 2, y - 6, w, 12, 6);
  g.fill();
  g.stroke();
  g.fillStyle = OUT;
  g.fillText(name, x, y + 0.5, 74);
}

export function drawEmote(g: C, x: number, y: number, e: string, t: number) {
  const a = t < 0.2 ? t / 0.2 : t > 1.8 ? (2.2 - t) / 0.4 : 1;
  const s = 0.7 + Math.min(1, t / 0.2) * 0.3;
  g.save();
  g.globalAlpha = Math.max(0, a);
  g.translate(x, y - Math.min(t, 0.4) * 10);
  g.scale(s, s);
  g.fillStyle = '#fff';
  g.strokeStyle = OUT;
  g.lineWidth = 1.5;
  g.beginPath();
  g.roundRect(-13, -26, 26, 22, 8);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(-3, -4.5);
  g.lineTo(0, 1);
  g.lineTo(3, -4.5);
  g.fill();
  g.font = '15px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(e, 0, -14.5);
  g.restore();
}
```

## src/game/game.ts

```ts
import { L } from '../i18n';
import { TILE, VIEW_H, FROG_W as W, FROG_H as H, PHYS, TONGUE, GATE_DELAY, SEND_INTERVAL, FS, TS, SKINS } from './constants';
import { parseLevel, T, type Level } from './level';
import { LEVELS } from './levels';
import { Input, type FireCmd } from './input';
import { audio } from './audio';
import { RemoteFrog } from './remote';
import { TileArt, solidMask } from './tiles';
import * as D from './draw';
import type { Room, NetEvent, NetState } from '../net/room';
import { haptic } from '../native';

export interface GameHooks {
  setTip(text: string | null): void;
  setFlies(got: number, total: number): void;
  setPing(ms: number | null): void;
  setInBelly(text: string | null): void;
  onExitReady(): void;
  /** ếch của mình vừa chết (trừ mạng) */
  onDie(): void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  kind: 'dust' | 'heart' | 'spark' | 'poof' | 'drop';
  color: string;
  size: number;
  g: number;
}

const approach = (v: number, target: number, d: number) => (v < target ? Math.min(v + d, target) : Math.max(v - d, target));
const angDiff = (a: number, b: number) => {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
};
const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

class LocalFrog {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  facing = 1;
  grounded = false;
  coyote = 0;
  jumpBuf = 0;
  canCut = false;
  st = FS.Normal;
  deadT = 0;
  pulledT = 0;
  eatenNoHoldT = 0;
  holding = false;
  launchT = 0;
  onPartner = false;
  sx = 1;
  sy = 1;
  mouthT = 0;
  t = { st: TS.Idle, ang: 0, len: 0, hx: 0, hy: 0, cd: 0, stuckT: 0 };
  /** mục tiêu lưỡi đã khoá: -1 = người ấy, >=0 = chỉ số bông hoa, null = không */
  target: number | null = null;
  /** bắn lưỡi từ lúc đang treo: giữ nguyên vị trí tới khi lưỡi bắt được */
  hangHold = false;
  /** bông hoa vừa treo — bỏ qua khi bắn lưỡi mới */
  skipHook = -1;
}

export class Game {
  lv!: Level;
  levelIndex = 0;
  seq = 0;
  f = new LocalFrog();
  remote = new RemoteFrog();
  private chanActive: boolean[] = [];
  private chanTimer: number[] = [];
  private chanPressed: boolean[] = [];
  private masks!: Uint8Array;
  private cp = -1;
  camX = 0;
  camY = 0;
  /** Độ cao mặt đất ếch đứng gần nhất: camera bám theo mốc này, không nhấp nhô theo từng cú nhảy */
  private camAnchorY: number | null = null;
  private S = 1;
  private time = 0;
  private particles: Particle[] = [];
  private emotes: { who: 0 | 1; e: string; t: number }[] = [];
  /** Ếch người ấy vừa bị nhổ: mô phỏng trước trên máy mình bằng đúng vật lý thật, chờ vị trí thật đến */
  private spitPredict: { f: LocalFrog; t: number; rvLandT: number } | null = null;
  /** Độ lệch hình ảnh còn lại khi chuyển từ đường bay dự đoán sang vị trí thật (trượt dần về 0) */
  private remoteBlend = { x: 0, y: 0 };
  /**
   * Vẽ mượt trên màn 120Hz: vật lý chạy bước cố định 1/60s nên ở 120Hz cứ một khung
   * ếch nhích, một khung đứng yên → giật. Lưu vị trí trước bước cuối và vẽ ở giữa.
   */
  private prevPos = { x: 0, y: 0 };
  private spPrev = { x: 0, y: 0 };
  private alpha = 1;
  /** người ấy đang đứng trên đầu mình → vẽ dính theo ếch mình (không trễ mạng) */
  private remoteGlued: { x: number; y: number } | null = null;
  /** độ lệch lúc lên/xuống đầu, trượt êm (chậm–nhanh–chậm) về 0 trong 0,4s */
  private glueEase = { x: 0, y: 0, t: 1 };
  private exitT = 0;
  private exitFired = false;
  private sendT = 0;
  private dirty = false;
  private lastSent = '';
  private lastSentAt = 0;
  private pingT = 0;
  private tip: string | null = null;
  private belly: string | null = null;
  private running = false;
  private raf = 0;
  private lastFrame = 0;
  private acc = 0;
  private tiles = new TileArt();
  private unsubs: (() => void)[] = [];
  phase: 'play' | 'clear' | 'end' | 'lose' = 'play';
  private celebrateT = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private room: Room,
    private input: Input,
    private hooks: GameHooks,
    public skins: [number, number],
    public names: [string, string],
    /** nền: 0 thường, 1 Giáng sinh */
    public theme = 0,
  ) {
    this.unsubs.push(
      room.onPartnerState((s) => {
        if (s) this.remote.push(s, this.seq);
      }),
      room.onEvent((e) => this.onEvent(e)),
    );
  }

  get slot() {
    return this.room.slot;
  }
  get mySkin() {
    return this.skins[this.slot];
  }
  get theirSkin() {
    return this.skins[this.room.partnerSlot];
  }

  load(levelIndex: number, seq: number) {
    this.levelIndex = levelIndex;
    this.seq = seq;
    this.lv = parseLevel(LEVELS[levelIndex]);
    const n = this.lv.gateChannels;
    this.chanActive = new Array(n).fill(false);
    this.chanTimer = new Array(n).fill(0);
    this.chanPressed = new Array(n).fill(false);
    this.masks = new Uint8Array(this.lv.w * this.lv.h);
    for (let y = 0; y < this.lv.h; y++) for (let x = 0; x < this.lv.w; x++) this.masks[y * this.lv.w + x] = solidMask(this.lv, x, y);
    this.cp = -1;
    this.f = new LocalFrog();
    this.respawn(true);
    this.remote.reset();
    this.particles = [];
    this.emotes = [];
    this.spitPredict = null;
    this.remoteBlend = { x: 0, y: 0 };
    this.remoteGlued = null;
    this.glueEase = { x: 0, y: 0, t: 1 };
    this.exitT = 0;
    this.exitFired = false;
    this.phase = 'play';
    this.lastSent = '';
    this.input.clearQueued();
    const c = this.centerOf(this.f);
    this.camX = c.x - this.viewW() / 2;
    this.camY = c.y - VIEW_H / 2;
    this.camAnchorY = c.y;
    this.clampCam();
    this.updateFliesHud();
    this.dirty = true;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastFrame = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.frame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    for (const u of this.unsubs) u();
    this.unsubs = [];
  }

  setPhase(p: 'play' | 'clear' | 'end' | 'lose') {
    if (p !== this.phase && p !== 'play' && p !== 'lose') {
      audio.play('win');
      this.celebrateT = 0;
    }
    this.phase = p;
    this.input.enabled = p === 'play';
  }

  emote(e: string) {
    this.emotes = this.emotes.filter((m) => m.who !== this.slot);
    this.emotes.push({ who: this.slot, e, t: 0 });
    this.room.sendEvent({ k: 'emote', s: this.seq, e });
    audio.play('pop');
  }

  /** Tự về điểm hồi sinh (khi bị kẹt) */
  selfRespawn() {
    if (this.f.holding) this.room.sendEvent({ k: 'drop', s: this.seq });
    this.respawn(false);
  }

  // ===================== Khung hình =====================
  private frame(dt: number) {
    this.time += dt;
    // đang hiện đường bay dự đoán thì hiệu ứng nhún do máy mình tự chạy, không lấy theo vị trí thật đến trễ
    this.remote.quiet = !!this.spitPredict;
    this.remote.update(dt);
    const rv = this.remote.view;

    // đứng trên đầu người ấy → di chuyển theo
    // (có va chạm: không bị đẩy xuyên vào vách/bậc, kẻo bị gạt lên mép bậc trông như lơ lửng)
    if (this.f.onPartner && rv && this.partnerSolid()) {
      const f = this.f;
      const vx = f.vx;
      f.vx = rv.x - this.remote.prevX;
      this.moveX(1, f);
      f.vx = vx;
      const dy = rv.y - this.remote.prevY;
      const x0 = f.x;
      if (!(dy < 0 && this.boxSolid(f.x, f.y + dy))) {
        f.y += dy;
        this.prevPos.y += dy;
      }
      this.prevPos.x += f.x - x0;
    }

    let jump = this.input.consumeJump();
    const fire = this.input.consumeFire();
    if (fire && this.phase === 'play') this.fire(fire);

    this.acc += dt;
    const step = 1 / 60;
    let n = 0;
    while (this.acc >= step && n < 4) {
      this.updateChannels(step);
      this.prevPos.x = this.f.x;
      this.prevPos.y = this.f.y;
      this.stepLocal(step, jump);
      const sp = this.spitPredict;
      if (sp) {
        this.spPrev.x = sp.f.x;
        this.spPrev.y = sp.f.y;
      }
      this.stepSpitPredict(step);
      jump = false;
      this.acc -= step;
      n++;
    }
    if (n === 4) this.acc = 0;
    this.alpha = Math.min(1, this.acc / step);

    this.updateMisc(dt);
    this.sendState(dt);
    // vẽ ở vị trí nội suy giữa 2 bước vật lý, xong trả lại vị trí thật
    const f = this.f;
    const rx = f.x,
      ry = f.y;
    const ip = this.lerpPos(this.prevPos, f);
    f.x = ip.x;
    f.y = ip.y;
    try {
      this.glueRemote(dt);
      this.updateCamera(dt);
      this.render();
    } finally {
      f.x = rx;
      f.y = ry;
    }
  }

  /** Nội suy từ vị trí trước bước cuối tới hiện tại (dịch chuyển tức thời thì thôi) */
  private lerpPos(p: { x: number; y: number }, c: { x: number; y: number }) {
    const a = this.alpha;
    if (Math.abs(c.x - p.x) > 40 || Math.abs(c.y - p.y) > 40) return { x: c.x, y: c.y };
    return { x: p.x + (c.x - p.x) * a, y: p.y + (c.y - p.y) * a };
  }

  // ===================== Va chạm =====================
  private solid(tx: number, ty: number): boolean {
    const lv = this.lv;
    if (tx < 0 || tx >= lv.w) return true;
    if (ty < 0 || ty >= lv.h) return false;
    const i = ty * lv.w + tx;
    const k = lv.tiles[i];
    if (k === T.Solid) return true;
    if (k === T.Gate) return !this.chanActive[lv.chan[i]];
    if (k === T.Bridge) return !!this.chanActive[lv.chan[i]];
    return false;
  }

  private boxSolid(x: number, y: number, w = W, h = H) {
    const x0 = Math.floor(x / TILE),
      x1 = Math.floor((x + w - 0.01) / TILE);
    const y0 = Math.floor(y / TILE),
      y1 = Math.floor((y + h - 0.01) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (this.solid(tx, ty)) return true;
    return false;
  }

  /** Mô phỏng ếch vừa bị nhổ bằng đúng vật lý + đúng bước thời gian cố định (1/60s) như máy người ấy,
   *  để ra cùng kết quả kể cả ở mép tường (máy 120Hz mà tính theo khung hình sẽ lệch) */
  private stepSpitPredict(dt: number) {
    const sp = this.spitPredict;
    if (!sp) return;
    sp.t += dt;
    const pf = sp.f;
    if (pf.launchT > 0) pf.launchT -= dt;
    pf.vx = approach(pf.vx, 0, (pf.grounded ? PHYS.friction : PHYS.airFriction * (pf.launchT > 0 ? 0.3 : 1)) * dt);
    pf.vy = Math.min(PHYS.maxFall, pf.vy + PHYS.gravity * dt);
    this.moveX(dt, pf);
    const wasG = pf.grounded,
      landVy = pf.vy;
    this.moveY(dt, pf, this.f.st === FS.Normal ? this.f : null, false);
    if (pf.grounded && !wasG && landVy > 220) {
      // nhún đúng 1 lần ngay khi ếch đáp xuống trên màn hình mình
      const k = Math.min(1, Math.max(0.2, (landVy - 220) / 560));
      this.remote.sx = 1 + 0.22 * k;
      this.remote.sy = 1 - 0.2 * k;
    }
  }

  /** Đoạn thẳng giữa 2 vị trí ếch không xuyên qua ô đặc */
  private clearPath(x0: number, y0: number, x1: number, y1: number) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6);
    for (let i = 1; i < n; i++) if (this.boxSolid(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) return false;
    return true;
  }

  /**
   * Người ấy đứng trên đầu mình: vị trí gửi qua mạng trễ ~0,2–0,4s nên khi mình đi, ếch trên đầu
   * bị tụt lại sau. Bên kia gửi kèm độ lệch so với ếch mình → đặt thẳng lên đầu ếch mình lúc này.
   */
  private glueRemote(dt: number) {
    const rv = this.remote.view;
    const f = this.f;
    const glued =
      !!rv && !!rv.op && rv.st === FS.Normal && f.st === FS.Normal && !f.holding && f.t.st !== TS.Reel && !this.spitPredict;
    const ge = this.glueEase;
    ge.t = Math.min(1, ge.t + dt / 0.4);
    const shift = (dx: number, dy: number) => {
      const r = this.glueResidual();
      ge.x = r.x + dx;
      ge.y = r.y + dy;
      ge.t = 0;
    };
    if (glued) {
      const nx = f.x + (rv.ox ?? 0),
        ny = f.y - H;
      // vừa đáp lên đầu: trượt mượt từ chỗ đang vẽ
      if (!this.remoteGlued) shift(rv.x - nx, rv.y - ny);
      rv.x = nx;
      rv.y = ny;
      this.remoteGlued = { x: nx, y: ny };
    } else {
      // vừa rời đầu: trượt mượt từ chỗ dính cuối cùng sang vị trí thật
      if (this.remoteGlued && rv) shift(this.remoteGlued.x - rv.x, this.remoteGlued.y - rv.y);
      this.remoteGlued = null;
    }
  }

  private glueResidual() {
    const ge = this.glueEase;
    const k = 1 - ge.t * ge.t * (3 - 2 * ge.t);
    if (Math.hypot(ge.x, ge.y) > 200) return { x: 0, y: 0 };
    return { x: ge.x * k, y: ge.y * k };
  }

  /** Chỗ vẽ ếch người ấy (ngoài lúc đang dự đoán đường bay) */
  private remoteDrawPos() {
    const rv = this.remote.view!;
    const r = this.glueResidual();
    return {
      x: rv.x + this.remoteBlend.x + r.x,
      y: rv.y + this.remoteBlend.y + r.y - (this.remoteGlued ? this.myHeadLift() : 0),
    };
  }

  /** Độ nhô của đỉnh đầu ếch mình khi vẽ (bước đi, thở, nhún) */
  private myHeadLift() {
    const f = this.f;
    const breathe = f.grounded && Math.abs(f.vx) < 5 ? Math.sin(this.time * 3) * 0.02 : 0;
    const walk = f.grounded && Math.abs(f.vx) > 20 ? Math.abs(Math.sin(this.time * 14)) * 1.5 : 0;
    const fat = f.holding ? 1 : 0;
    const sy = f.sy * (1 + fat * 0.08 + breathe);
    return walk + H * (sy - 1);
  }

  private partnerSolid() {
    const rv = this.remote.view;
    return !!rv && rv.st === FS.Normal && !this.f.holding && this.f.t.st !== TS.Reel && !this.spitPredict;
  }

  private moveX(dt: number, f: LocalFrog = this.f) {
    f.x += f.vx * dt;
    const y0 = Math.floor(f.y / TILE),
      y1 = Math.floor((f.y + H - 0.01) / TILE);
    if (f.vx === 0) return;
    const tx = f.vx > 0 ? Math.floor((f.x + W - 0.01) / TILE) : Math.floor(f.x / TILE);
    let hitRow = -1;
    for (let ty = y0; ty <= y1; ty++)
      if (this.solid(tx, ty)) {
        hitRow = ty;
        break;
      }
    if (hitRow < 0) return;
    // Bám mép: nếu chỉ vướng mép trên của ô ở dưới chân (≤ 12px) khi đang bay → nhích lên
    const lift = f.y + H - hitRow * TILE;
    if (!f.grounded && hitRow === y1 && lift > 0 && lift <= 12 && !this.boxSolid(f.x, hitRow * TILE - H)) {
      f.y = hitRow * TILE - H;
      f.vy = Math.min(f.vy, 0);
      return;
    }
    f.x = f.vx > 0 ? tx * TILE - W : (tx + 1) * TILE;
    f.vx = 0;
  }

  /** plat: đầu ếch kia (đứng lên được); fx: có hiệu ứng bụi/âm thanh (tắt khi chỉ mô phỏng) */
  private moveY(dt: number, f: LocalFrog = this.f, plat: { x: number; y: number } | null = this.partnerSolid() ? this.remote.view : null, fx = true) {
    const prevBottom = f.y + H;
    const wasGrounded = f.grounded;
    const landingVy = f.vy;
    f.y += f.vy * dt;
    f.grounded = false;
    f.onPartner = false;
    const x0 = Math.floor(f.x / TILE),
      x1 = Math.floor((f.x + W - 0.01) / TILE);
    if (f.vy >= 0) {
      const bottom = f.y + H;
      const ty = Math.floor(bottom / TILE);
      for (let tx = x0; tx <= x1; tx++) {
        const oneWay = ty >= 0 && ty < this.lv.h && tx >= 0 && tx < this.lv.w && this.lv.tiles[ty * this.lv.w + tx] === T.OneWay;
        if (this.solid(tx, ty) || (oneWay && prevBottom <= ty * TILE + 0.5)) {
          f.y = ty * TILE - H;
          f.vy = 0;
          f.grounded = true;
          break;
        }
      }
      // đứng lên đầu người ấy
      if (!f.grounded && plat) {
        const top = plat.y;
        if (prevBottom <= top + 1.5 && f.y + H >= top && f.x < plat.x + W - 5 && f.x + W > plat.x + 5) {
          f.y = top - H;
          f.vy = 0;
          f.grounded = true;
          f.onPartner = true;
        }
      }
    } else {
      const ty = Math.floor(f.y / TILE);
      for (let tx = x0; tx <= x1; tx++)
        if (this.solid(tx, ty)) {
          f.y = (ty + 1) * TILE;
          f.vy = 0;
          f.canCut = false;
          break;
        }
    }
    if (fx && f.grounded && !wasGrounded && landingVy > 220) {
      // nhún theo độ mạnh khi chạm đất: nhảy thấp chỉ nhún nhẹ, rơi cao mới bẹp nhiều
      const k = Math.min(1, Math.max(0.2, (landingVy - 220) / 560));
      f.sx = 1 + 0.22 * k;
      f.sy = 1 - 0.2 * k;
      if (landingVy > 420) this.dust(f.x + W / 2, f.y + H, k > 0.7 ? 4 : 2);
      audio.play('land');
    }
  }

  // ===================== Cổng / nút =====================
  private onPlate(x: number, y: number, ch: number) {
    for (const p of this.lv.plates) {
      if (p.ch !== ch) continue;
      const bottom = y + H;
      if (bottom >= p.y + TILE - 14 && bottom <= p.y + TILE + 2 && x < p.x + TILE - 3 && x + W > p.x + 3) return true;
    }
    return false;
  }

  private updateChannels(dt: number) {
    const rv = this.remote.view;
    for (let c = 0; c < this.chanActive.length; c++) {
      const pressed =
        (this.f.st === FS.Normal && this.onPlate(this.f.x, this.f.y, c)) || (!!rv && rv.st === FS.Normal && this.onPlate(rv.x, rv.y, c));
      if (pressed && !this.chanPressed[c]) audio.play('click');
      this.chanPressed[c] = pressed;
      const prev = this.chanActive[c];
      if (pressed) this.chanTimer[c] = GATE_DELAY;
      else this.chanTimer[c] -= dt;
      this.chanActive[c] = pressed || this.chanTimer[c] > 0;
      if (prev !== this.chanActive[c]) {
        audio.play('gate');
        this.pushOut();
      }
    }
  }

  /** Cổng vừa đóng / cầu vừa hiện đè lên ếch → đẩy ra */
  private pushOut() {
    const f = this.f;
    if (f.st !== FS.Normal) return;
    const x0 = Math.floor(f.x / TILE),
      x1 = Math.floor((f.x + W - 0.01) / TILE);
    const y0 = Math.floor(f.y / TILE),
      y1 = Math.floor((f.y + H - 0.01) / TILE);
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) {
        if (!this.solid(tx, ty)) continue;
        const k = this.lv.tiles[ty * this.lv.w + tx];
        const cx = f.x + W / 2,
          cy = f.y + H / 2;
        if (k === T.Gate) f.x = cx < tx * TILE + TILE / 2 ? tx * TILE - W : (tx + 1) * TILE;
        else if (k === T.Bridge) {
          if (cy < ty * TILE + TILE / 2) {
            f.y = ty * TILE - H;
            f.vy = Math.min(f.vy, 0);
          } else f.y = (ty + 1) * TILE;
        }
      }
  }

  // ===================== Ếch của mình =====================
  private mouth(f = this.f) {
    const m = D.mouthOffset(f.facing, this.mySkin);
    return { x: f.x + W / 2 + m.x, y: f.y + H + m.y };
  }

  private remoteMouth(rv: NetState) {
    const m = D.mouthOffset(rv.f, this.theirSkin);
    return { x: rv.x + W / 2 + m.x, y: rv.y + H + m.y };
  }

  private centerOf(o: { x: number; y: number }) {
    return { x: o.x + W / 2, y: o.y + H / 2 };
  }

  private canGrabPartner() {
    const rv = this.remote.view;
    return !!rv && rv.st === FS.Normal && !this.spitPredict && this.f.st === FS.Normal;
  }

  private stepLocal(dt: number, jump: boolean) {
    const f = this.f;
    const inp = this.input;
    f.sx += (1 - f.sx) * Math.min(1, dt * 12);
    f.sy += (1 - f.sy) * Math.min(1, dt * 12);
    if (f.mouthT > 0) f.mouthT -= dt;
    const rv = this.remote.view;

    if (f.st === FS.Dead) {
      f.deadT -= dt;
      if (f.deadT <= 0) this.respawn(false);
      return;
    }
    if (f.st === FS.Pulled) {
      if (!rv) {
        f.st = FS.Normal;
        return;
      }
      const m = this.remoteMouth(rv);
      const tx = m.x - W / 2,
        ty = m.y - H / 2;
      const dx = tx - f.x,
        dy = ty - f.y;
      const d = Math.hypot(dx, dy);
      const sp = TONGUE.reel * 1.1 * dt;
      f.pulledT += dt;
      if (d <= sp || f.pulledT > 0.7) {
        f.st = FS.Eaten;
        f.eatenNoHoldT = 0;
        this.dirty = true;
      } else {
        f.x += (dx / d) * sp;
        f.y += (dy / d) * sp;
      }
      return;
    }
    if (f.st === FS.Eaten) {
      if (!rv || rv.st === FS.Dead || this.remote.stale) {
        this.popOut(0);
        return;
      }
      f.x = rv.x;
      f.y = rv.y;
      f.vx = f.vy = 0;
      f.eatenNoHoldT = rv.h ? 0 : f.eatenNoHoldT + dt;
      if (f.eatenNoHoldT > 1.5) {
        this.popOut(-200);
        return;
      }
      if (jump) {
        this.room.sendEvent({ k: 'escape', s: this.seq });
        this.popOut(-430);
      }
      return;
    }

    const move = this.phase === 'play' ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0;
    const t = f.t;
    if (t.cd > 0) t.cd -= dt;
    if (f.launchT > 0) f.launchT -= dt;

    if (f.hangHold && t.st !== TS.Out) f.hangHold = false;
    if (f.hangHold) {
      f.vx = f.vy = 0;
      if (move) f.facing = move;
      if (jump) {
        f.hangHold = false;
        t.st = TS.Back;
        f.vy = -PHYS.jump * 0.85;
        f.vx = (move || f.facing * 0.5) * PHYS.run;
        audio.play('jump');
      }
    } else if (t.st === TS.Pull || t.st === TS.Hang) {
      this.stepGrapple(dt, move, jump);
    } else {
      const maxS = f.holding ? PHYS.runHold : PHYS.run;
      if (move !== 0) {
        f.facing = move;
        const accel = (f.grounded ? PHYS.accelGround : PHYS.accelAir) * (f.launchT > 0 ? 0.2 : 1);
        if (!f.grounded && Math.abs(f.vx) > maxS && Math.sign(f.vx) === move) f.vx = approach(f.vx, move * maxS, PHYS.airFriction * dt);
        else f.vx = approach(f.vx, move * maxS, accel * dt);
      } else {
        f.vx = approach(f.vx, 0, (f.grounded ? PHYS.friction : PHYS.airFriction * (f.launchT > 0 ? 0.3 : 1)) * dt);
      }
      f.vy = Math.min(PHYS.maxFall, f.vy + PHYS.gravity * dt);

      if (jump) f.jumpBuf = PHYS.buffer;
      else f.jumpBuf -= dt;
      if (f.grounded) f.coyote = PHYS.coyote;
      else f.coyote -= dt;
      if (f.jumpBuf > 0 && f.coyote > 0) {
        f.vy = -(f.holding ? PHYS.jumpHold : PHYS.jump);
        f.jumpBuf = 0;
        f.coyote = 0;
        f.grounded = false;
        f.onPartner = false;
        f.canCut = true;
        f.sx = 0.82;
        f.sy = 1.18;
        this.dust(f.x + W / 2, f.y + H, 3);
        audio.play('jump');
      }
      if (f.canCut && !inp.jumpHeld && f.vy < -PHYS.jumpCut) {
        f.vy = -PHYS.jumpCut;
        f.canCut = false;
      }
      if (f.vy >= 0) f.canCut = false;

      this.moveX(dt);
      this.moveY(dt);
    }

    this.stepTongue(dt);
    this.checkHazards();
    this.checkPickups();
  }

  private stepGrapple(dt: number, move: number, jump: boolean) {
    const f = this.f,
      t = f.t;
    const tx = t.hx - W / 2,
      ty = t.hy + 7;
    if (move) f.facing = move;
    if (jump) {
      this.releaseGrapple();
      f.vy = -PHYS.jump * 0.85;
      f.vx = (move || f.facing * 0.5) * PHYS.run;
      f.sx = 0.82;
      f.sy = 1.18;
      audio.play('jump');
      return;
    }
    if (t.st === TS.Hang) {
      f.x = tx;
      f.y = ty;
      f.vx = f.vy = 0;
      f.grounded = false;
      return;
    }
    const dx = tx - f.x,
      dy = ty - f.y;
    const d = Math.hypot(dx, dy);
    const sp = TONGUE.pull * dt;
    if (d <= sp + 0.5) {
      t.st = TS.Hang;
      f.x = tx;
      f.y = ty;
      f.vx = f.vy = 0;
      f.sx = 1.15;
      f.sy = 0.88;
      this.dirty = true;
      return;
    }
    const ox = f.x,
      oy = f.y;
    f.vx = (dx / d) * TONGUE.pull;
    f.vy = (dy / d) * TONGUE.pull;
    this.moveX(dt);
    this.moveY(dt);
    if (Math.hypot(f.x - ox, f.y - oy) < sp * 0.3) {
      t.stuckT += dt;
      if (t.stuckT > 0.2) {
        this.releaseGrapple();
        f.vx *= 0.3;
        f.vy = 0;
      }
    } else t.stuckT = 0;
  }

  private releaseGrapple() {
    const t = this.f.t;
    t.st = TS.Back;
    this.f.canCut = false;
    this.dirty = true;
  }

  private stepTongue(dt: number) {
    const f = this.f,
      t = f.t;
    const m = this.mouth();
    switch (t.st) {
      case TS.Out: {
        const total = TONGUE.out * dt;
        const n = Math.ceil(total / 6);
        const rv = this.remote.view;
        // lưỡi bám theo mục tiêu đã khoá
        if (f.target !== null) {
          const tg = f.target === -1 ? (rv && this.canGrabPartner() ? this.centerOf(rv) : null) : this.lv.hooks[f.target];
          if (tg) t.ang = Math.atan2(tg.y - m.y, tg.x - m.x);
        }
        const dx = Math.cos(t.ang),
          dy = Math.sin(t.ang);
        for (let i = 0; i < n; i++) {
          t.len += total / n;
          const px = m.x + dx * t.len,
            py = m.y + dy * t.len;
          if (rv && this.canGrabPartner()) {
            const c = this.centerOf(rv);
            if (Math.hypot(px - c.x, py - c.y) < TONGUE.grabRadius) {
              t.st = TS.Reel;
              this.room.sendEvent({ k: 'grab', s: this.seq });
              this.hearts(c.x, c.y - 10, 3);
              haptic('light');
              this.dirty = true;
              break;
            }
          }
          const hook = this.lv.hooks.find((h, hi) => hi !== f.skipHook && Math.hypot(px - h.x, py - h.y) < TONGUE.hookRadius);
          if (hook) {
            t.st = TS.Pull;
            t.hx = hook.x;
            t.hy = hook.y;
            t.stuckT = 0;
            f.onPartner = false;
            f.grounded = false;
            this.dirty = true;
            break;
          }
          if ((t.len > 12 && this.solid(Math.floor(px / TILE), Math.floor(py / TILE))) || t.len >= TONGUE.max) {
            t.st = TS.Back;
            this.dirty = true;
            break;
          }
        }
        break;
      }
      case TS.Back:
        t.len -= TONGUE.back * dt;
        if (t.len <= 0) {
          t.len = 0;
          t.st = TS.Idle;
          t.cd = 0.1;
          this.dirty = true;
        }
        break;
      case TS.Reel:
        t.len -= TONGUE.reel * dt;
        if (t.len <= 4) {
          t.len = 0;
          t.st = TS.Idle;
          t.cd = 0.15;
          f.holding = true;
          haptic('medium');
          f.sx = 1.35;
          f.sy = 0.8;
          audio.play('gulp');
          const c = this.centerOf(f);
          this.hearts(c.x, c.y - 16, 5);
          this.dirty = true;
        }
        break;
      case TS.Pull:
      case TS.Hang:
        t.ang = Math.atan2(t.hy - m.y, t.hx - m.x);
        t.len = Math.hypot(t.hx - m.x, t.hy - m.y);
        break;
    }
  }

  private assist(base: number, explicit: boolean): number {
    return this.assistTarget(base, explicit).a;
  }

  private assistTarget(base: number, explicit: boolean): { a: number; target: number | null } {
    const m = this.mouth();
    const cone = explicit ? 0.35 : 1.2;
    let best: { a: number; score: number; target: number } | null = null;
    const consider = (x: number, y: number, bonus: number, target: number) => {
      const d = Math.hypot(x - m.x, y - m.y);
      if (d > TONGUE.max + 6 || d < 4) return;
      const a = Math.atan2(y - m.y, x - m.x);
      const diff = angDiff(a, base);
      if (diff > cone) return;
      // kiểm tra tầm nhìn
      for (let s = 14; s < d - 8; s += 8) {
        const px = m.x + Math.cos(a) * s,
          py = m.y + Math.sin(a) * s;
        if (this.solid(Math.floor(px / TILE), Math.floor(py / TILE))) return;
      }
      const score = diff * 80 + d * 0.25 - bonus;
      if (!best || score < best.score) best = { a, score, target };
    };
    const rv = this.remote.view;
    if (rv && this.canGrabPartner()) {
      const c = this.centerOf(rv);
      consider(c.x, c.y, 10, -1);
    }
    const t = this.f.t;
    this.lv.hooks.forEach((h, i) => {
      if ((t.st === TS.Hang || t.st === TS.Pull) && h.x === t.hx && h.y === t.hy) return;
      consider(h.x, h.y, 0, i);
    });
    const b = best as { a: number; target: number } | null;
    return b ? { a: b.a, target: b.target } : { a: base, target: null };
  }

  private aimFromCmd(cmd: { angle: number | null; screen?: { x: number; y: number } }): { ang: number | null } {
    if (cmd.screen) {
      const w = this.screenToWorld(cmd.screen.x, cmd.screen.y);
      const m = this.mouth();
      return { ang: Math.atan2(w.y - m.y, w.x - m.x) };
    }
    return { ang: cmd.angle };
  }

  private defaultSpitAngle() {
    return this.f.facing > 0 ? -0.87 : Math.PI + 0.87;
  }

  private fire(cmd: FireCmd) {
    const f = this.f,
      t = f.t;
    if (f.st !== FS.Normal) return;
    const { ang } = this.aimFromCmd(cmd);
    if (f.holding) {
      this.spit(ang ?? this.defaultSpitAngle());
      return;
    }
    let fromHang = false;
    f.skipHook = -1;
    if (t.st === TS.Pull || t.st === TS.Hang) {
      fromHang = t.st === TS.Hang;
      f.skipHook = this.lv.hooks.findIndex((h) => h.x === t.hx && h.y === t.hy);
      t.st = TS.Idle;
      t.len = 0;
      f.vx = f.vy = 0;
    } else if (t.st !== TS.Idle || t.cd > 0) return;
    const base = ang ?? (f.facing > 0 ? 0 : Math.PI);
    const { a, target } = this.assistTarget(base, ang !== null);
    f.target = target;
    f.hangHold = fromHang;
    t.st = TS.Out;
    t.ang = a;
    t.len = 0;
    const c = Math.cos(a);
    if (c > 0.15) f.facing = 1;
    else if (c < -0.15) f.facing = -1;
    f.mouthT = 0.2;
    audio.play('tongue');
    this.dirty = true;
  }

  private spit(a: number) {
    const f = this.f;
    const m = this.mouth();
    let px = m.x - W / 2 + Math.cos(a) * 8,
      py = m.y - H / 2 + Math.sin(a) * 8;
    if (this.boxSolid(px, py)) {
      px = f.x;
      py = f.y - 2;
      if (this.boxSolid(px, py)) py = f.y;
    }
    const vx = Math.cos(a) * TONGUE.spit,
      vy = Math.sin(a) * TONGUE.spit;
    this.room.sendEvent({ k: 'spit', s: this.seq, x: r1(px), y: r1(py), vx: r1(vx), vy: r1(vy) });
    f.holding = false;
    f.mouthT = 0.3;
    f.sx = 0.8;
    f.sy = 1.2;
    if (Math.cos(a) > 0.15) f.facing = 1;
    else if (Math.cos(a) < -0.15) f.facing = -1;
    const pf = new LocalFrog();
    // dùng đúng số đã làm tròn gửi đi, để máy người ấy mô phỏng ra y hệt
    pf.x = r1(px);
    pf.y = r1(py);
    pf.vx = r1(vx);
    pf.vy = r1(vy);
    pf.launchT = 0.3; // giống lúc ếch kia nhận sự kiện 'spit'
    this.spitPredict = { f: pf, t: 0, rvLandT: -1 };
    this.spPrev = { x: pf.x, y: pf.y };
    audio.play('spit');
    for (let i = 0; i < 6; i++)
      this.particles.push({
        x: m.x,
        y: m.y,
        vx: Math.cos(a) * 120 + (Math.random() - 0.5) * 120,
        vy: Math.sin(a) * 120 + (Math.random() - 0.5) * 120,
        life: 0.4,
        max: 0.4,
        kind: 'drop',
        color: '#BFE6F5',
        size: 2.2,
        g: 300,
      });
    this.dirty = true;
  }

  private popOut(vy: number) {
    const f = this.f;
    const rv = this.remote.view;
    f.st = FS.Normal;
    if (rv) {
      f.x = rv.x;
      f.y = rv.y - 4;
      if (this.boxSolid(f.x, f.y)) f.y = rv.y;
    }
    f.vy = vy;
    f.vx = (rv?.f ?? 1) * 60;
    f.launchT = 0.15;
    f.canCut = false;
    f.sx = 0.8;
    f.sy = 1.2;
    f.t.st = TS.Idle;
    f.t.len = 0;
    audio.play('pop');
    this.dirty = true;
  }

  private die() {
    const f = this.f;
    if (f.st === FS.Dead) return;
    if (f.holding) {
      this.room.sendEvent({ k: 'drop', s: this.seq });
      f.holding = false;
    }
    const c = this.centerOf(f);
    f.st = FS.Dead;
    f.deadT = 0.9;
    if (this.phase === 'play') this.hooks.onDie();
    f.t.st = TS.Idle;
    f.t.len = 0;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      this.particles.push({
        x: c.x,
        y: c.y,
        vx: Math.cos(a) * 110,
        vy: Math.sin(a) * 110 - 40,
        life: 0.6,
        max: 0.6,
        kind: 'poof',
        color: SKINS[this.mySkin].color,
        size: 4,
        g: 120,
      });
    }
    audio.play('die');
    haptic('heavy');
    this.dirty = true;
  }

  private respawn(initial: boolean) {
    const f = this.f;
    const p = this.cp >= 0 ? this.lv.checkpoints[this.cp] : this.lv.spawns[this.slot];
    const off = this.cp >= 0 ? (this.slot === 0 ? -12 : 12) : 0;
    f.x = p.x - W / 2 + off;
    f.y = p.y - H;
    f.vx = f.vy = 0;
    f.st = FS.Normal;
    f.holding = false;
    f.t = { st: TS.Idle, ang: 0, len: 0, hx: 0, hy: 0, cd: 0, stuckT: 0 };
    f.grounded = false;
    f.onPartner = false;
    f.facing = 1;
    if (!initial) {
      f.sx = 0.6;
      f.sy = 1.4;
      const c = this.centerOf(f);
      this.hearts(c.x, c.y, 2);
    }
    this.dirty = true;
  }

  private checkHazards() {
    const f = this.f;
    if (f.st !== FS.Normal) return;
    const lv = this.lv;
    if (f.y > lv.h * TILE + 80) return this.die();
    const bx = f.x + 3,
      by = f.y + 3,
      bw = W - 6,
      bh = H - 4;
    const x0 = Math.floor(bx / TILE),
      x1 = Math.floor((bx + bw) / TILE);
    const y0 = Math.floor(by / TILE),
      y1 = Math.floor((by + bh) / TILE);
    const hit = (rx: number, ry: number, rw: number, rh: number) => bx < rx + rw && bx + bw > rx && by < ry + rh && by + bh > ry;
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) {
        if (tx < 0 || tx >= lv.w || ty < 0 || ty >= lv.h) continue;
        const k = lv.tiles[ty * lv.w + tx];
        const px = tx * TILE,
          py = ty * TILE;
        if (k === T.SpikeUp && hit(px + 3, py + 14, TILE - 6, TILE - 14)) return this.die();
        if (k === T.SpikeDown && hit(px + 3, py, TILE - 6, 24)) return this.die();
      }
    // nước: kiểm tra điểm gần chân
    const cx = Math.floor((f.x + W / 2) / TILE),
      cy = Math.floor((f.y + H - 8) / TILE);
    if (cx >= 0 && cx < lv.w && cy >= 0 && cy < lv.h && lv.tiles[cy * lv.w + cx] === T.Water) {
      const above = cy > 0 ? lv.tiles[(cy - 1) * lv.w + cx] : 0;
      if (above === T.Water || f.y + H - 8 > cy * TILE + 8) {
        for (let i = 0; i < 10; i++)
          this.particles.push({
            x: f.x + W / 2,
            y: cy * TILE + 8,
            vx: (Math.random() - 0.5) * 160,
            vy: -Math.random() * 220,
            life: 0.6,
            max: 0.6,
            kind: 'drop',
            color: '#BFE6F5',
            size: 2.5,
            g: 700,
          });
        return this.die();
      }
    }
  }

  private checkPickups() {
    const f = this.f;
    if (f.st !== FS.Normal) return;
    const c = this.centerOf(f);
    this.lv.flies.forEach((fl, i) => {
      if (fl.taken || Math.hypot(fl.x - c.x, fl.y - c.y) > 19) return;
      fl.taken = true;
      this.room.sendEvent({ k: 'fly', s: this.seq, i });
      audio.play('fly');
      this.sparks(fl.x, fl.y);
      this.updateFliesHud();
    });
    this.lv.checkpoints.forEach((cp, i) => {
      if (i <= this.cp) return;
      if (Math.abs(cp.x - c.x) < 22 && Math.abs(cp.y - (f.y + H)) < 44) {
        this.cp = i;
        this.room.sendEvent({ k: 'cp', s: this.seq, i });
        audio.play('cp');
        this.hearts(cp.x + 9, cp.y - 24, 4);
      }
    });
  }

  private updateFliesHud() {
    const got = this.lv.flies.filter((f) => f.taken).length;
    this.hooks.setFlies(got, this.lv.flies.length);
  }

  // ===================== Sự kiện mạng =====================
  private onEvent(e: NetEvent) {
    if (e.k === 'ping') {
      this.room.sendEvent({ k: 'pong', s: e.s, t: e.t });
      return;
    }
    if (e.k === 'pong') {
      this.hooks.setPing(Math.round(performance.now() - e.t));
      return;
    }
    if (e.s !== this.seq || !this.lv) return;
    const f = this.f;
    switch (e.k) {
      case 'grab': {
        const reeling = f.t.st === TS.Reel;
        if (f.st !== FS.Normal || f.holding || (reeling && this.slot === 0)) {
          if (f.st !== FS.Pulled && f.st !== FS.Eaten) this.room.sendEvent({ k: 'nograb', s: this.seq });
          return;
        }
        f.t.st = TS.Idle;
        f.t.len = 0;
        f.st = FS.Pulled;
        f.pulledT = 0;
        f.onPartner = false;
        f.vx = f.vy = 0;
        audio.play('tongue');
        haptic('medium');
        this.dirty = true;
        break;
      }
      case 'nograb':
        if (f.t.st === TS.Reel) f.t.st = TS.Back;
        f.holding = false;
        this.dirty = true;
        break;
      case 'spit':
        if (f.st !== FS.Pulled && f.st !== FS.Eaten) return;
        f.st = FS.Normal;
        f.x = e.x;
        f.y = e.y;
        if (this.boxSolid(f.x, f.y) && this.remote.view) {
          f.x = this.remote.view.x;
          f.y = this.remote.view.y;
        }
        f.vx = e.vx;
        f.vy = e.vy;
        f.launchT = 0.3;
        f.canCut = false;
        f.grounded = false;
        f.sx = 0.75;
        f.sy = 1.25;
        audio.play('spit');
        this.dirty = true;
        break;
      case 'escape':
        if (f.holding) {
          f.holding = false;
          f.mouthT = 0.25;
          audio.play('pop');
        }
        break;
      case 'drop':
        if (f.st === FS.Pulled || f.st === FS.Eaten) this.respawn(false);
        break;
      case 'fly':
        if (this.lv.flies[e.i] && !this.lv.flies[e.i].taken) {
          this.lv.flies[e.i].taken = true;
          this.sparks(this.lv.flies[e.i].x, this.lv.flies[e.i].y);
          this.updateFliesHud();
        }
        break;
      case 'cp':
        if (e.i > this.cp) this.cp = e.i;
        break;
      case 'emote':
        this.emotes = this.emotes.filter((m) => m.who === this.slot);
        this.emotes.push({ who: this.room.partnerSlot, e: e.e, t: 0 });
        audio.play('pop');
        break;
    }
  }

  // ===================== Linh tinh =====================
  private updateMisc(dt: number) {
    // hạt
    for (const p of this.particles) {
      p.life -= dt;
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const e of this.emotes) e.t += dt;
    this.emotes = this.emotes.filter((e) => e.t < 2.2);

    // dự đoán người ấy bay ra sau khi nhổ
    // trượt dần độ lệch về 0 (~0,25s); xa quá (vd người ấy chết, hồi sinh) thì bỏ luôn
    const bl = this.remoteBlend;
    if (Math.hypot(bl.x, bl.y) > 160) bl.x = bl.y = 0;
    const kb = Math.exp(-dt * 10);
    bl.x *= kb;
    bl.y *= kb;
    const sp = this.spitPredict;
    if (sp) {
      const pf = sp.f;
      // Vị trí thật của người ấy đến trễ (ping + độ trễ nội suy), nên giữ đường dự đoán
      // tới khi vị trí thật bắt kịp: trùng nhau, hoặc cả hai đã chạm đất.
      const rv = this.remote.view;
      const real = rv && rv.st === FS.Normal;
      // Đã đáp rồi thì chờ ếch thật cũng chạm đất VÀ trượt xong (hoặc trùng chỗ) mới chuyển.
      // Ếch thật luôn đáp trễ hơn (do mạng), chuyển sớm sẽ bị kéo lùi rồi trượt tới lại.
      const dist = rv ? Math.hypot(rv.x - pf.x, rv.y - pf.y) : 1e9;
      if (real && rv.g && sp.rvLandT < 0) sp.rvLandT = sp.t; // lúc ếch thật (đến trễ) chạm đất
      const settled =
        !!rv && !!rv.g && pf.grounded && (dist < 4 || (Math.abs(rv.vx) < 12 && Math.abs(pf.vx) < 12) || sp.t - sp.rvLandT > 0.5);
      // Không chuyển giữa không trung: ếch thật (trễ) có thể đang bay lên ngang qua chỗ dự đoán đang rơi xuống
      const caughtUp = real && sp.t > 0.15 && settled;
      const tooLong = sp.t > 2.5 || (sp.t > 1 && rv && rv.st === FS.Dead) || this.remote.stale;
      if (caughtUp || tooLong) {
        // trượt mượt phần lệch, trừ khi đường trượt cắt qua đất/tường (trông như lún) → nhảy thẳng tới chỗ thật
        this.remoteBlend = rv && (Math.hypot(pf.x - rv.x, pf.y - rv.y) < 12 || this.clearPath(pf.x, pf.y, rv.x, rv.y)) ? { x: pf.x - rv.x, y: pf.y - rv.y } : { x: 0, y: 0 };
        this.spitPredict = null;
      }
    }

    // biển gợi ý gần nhất
    const c = this.centerOf(this.f.st === FS.Eaten && this.remote.view ? this.remote.view : this.f);
    let tip: string | null = null;
    let bd = 70;
    for (const s of this.lv.signs) {
      const d = Math.hypot(s.x - c.x, s.y - 12 - c.y);
      if (d < bd) {
        bd = d;
        tip = s.text;
      }
    }
    if (tip !== this.tip) {
      this.tip = tip;
      this.hooks.setTip(tip);
    }
    const belly =
      this.f.st === FS.Eaten
        ? L('Bạn đang ở trong miệng người ấy 💚 Bấm NHẢY để thoát', "You're in your partner's mouth 💚 Press JUMP to get out")
        : this.f.holding
          ? L('Đang ngậm người ấy — bấm LƯỠI để nhổ ra', 'Holding your partner — press TONGUE to spit them out')
          : null;
    if (belly !== this.belly) {
      this.belly = belly;
      this.hooks.setInBelly(belly);
    }

    // đích (chủ phòng quyết định)
    if (this.room.isHost && this.phase === 'play') {
      const rv = this.remote.view;
      const inExit = (o: { x: number; y: number }) => {
        const e = this.lv.exit;
        const cc = this.centerOf(o);
        return cc.x > e.x - 10 && cc.x < e.x + e.w + 10 && cc.y > e.y - 10 && cc.y < e.y + e.h + 10;
      };
      const meIn = this.f.st === FS.Normal ? inExit(this.f) : this.f.st === FS.Eaten && rv ? inExit(rv) : false;
      const themIn = !!rv && (rv.st === FS.Normal ? inExit(rv) : rv.st === FS.Eaten ? meIn : false);
      if (meIn && themIn) this.exitT += dt;
      else this.exitT = 0;
      if (this.exitT > 0.5 && !this.exitFired) {
        this.exitFired = true;
        this.hooks.onExitReady();
      }
    }

    // ăn mừng
    if (this.phase === 'clear' || this.phase === 'end') {
      this.celebrateT -= dt;
      if (this.celebrateT <= 0) {
        this.celebrateT = 0.18;
        const c2 = this.centerOf(this.f);
        this.hearts(c2.x + (Math.random() - 0.5) * 40, c2.y - 10, 1);
        if (this.remote.view) {
          const c3 = this.centerOf(this.remote.view);
          this.hearts(c3.x + (Math.random() - 0.5) * 40, c3.y - 10, 1);
        }
      }
    }

    // ping
    this.pingT -= dt;
    if (this.pingT <= 0) {
      this.pingT = 2.5;
      this.room.sendEvent({ k: 'ping', s: this.seq, t: performance.now() });
    }
  }

  private sendState(dt: number) {
    this.sendT -= dt;
    if (this.sendT > 0 && !this.dirty) return;
    const f = this.f;
    const s: NetState = {
      x: r1(f.x),
      y: r1(f.y),
      vx: Math.round(f.vx),
      vy: Math.round(f.vy),
      f: f.facing,
      st: f.st,
      ts: f.t.st,
      ta: r2(f.t.ang),
      tl: Math.round(f.t.len),
      h: f.holding ? 1 : 0,
      g: f.grounded ? 1 : 0,
      ...(f.onPartner && this.remote.view ? { op: 1, ox: r1(f.x - this.remote.view.x) } : {}),
      s: this.seq,
      t: Math.round(performance.now()),
    };
    const { t: _t, ...rest } = s;
    const key = JSON.stringify(rest);
    const now = performance.now();
    if (key === this.lastSent && !this.dirty && now - this.lastSentAt < 500) {
      this.sendT = SEND_INTERVAL;
      return;
    }
    this.room.sendState(s);
    this.lastSent = key;
    this.lastSentAt = now;
    this.sendT = SEND_INTERVAL;
    this.dirty = false;
  }

  private dust(x: number, y: number, n: number) {
    // bụi toả ra hai bên chân, không đè lên bụng ếch
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      this.particles.push({
        x: x + side * (W / 2 + Math.random() * 3),
        y: y - 2,
        vx: side * (30 + Math.random() * 40),
        vy: -Math.random() * 30,
        life: 0.35,
        max: 0.35,
        kind: 'dust',
        color: '#F3E6D2',
        size: 2.5 + Math.random() * 1.5,
        g: 0,
      });
    }
  }

  private hearts(x: number, y: number, n: number) {
    for (let i = 0; i < n; i++)
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y,
        vx: (Math.random() - 0.5) * 40,
        vy: -50 - Math.random() * 40,
        life: 1,
        max: 1,
        kind: 'heart',
        color: Math.random() < 0.5 ? '#FF7FA3' : '#FFB3C7',
        size: 3.5 + Math.random() * 2,
        g: -10,
      });
  }

  private sparks(x: number, y: number) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.particles.push({ x, y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, life: 0.4, max: 0.4, kind: 'spark', color: '#FFE27A', size: 2.5, g: 0 });
    }
  }

  // ===================== Camera =====================
  private viewW() {
    return this.canvas.width / Math.max(0.01, this.canvas.height / VIEW_H);
  }

  private clampCam() {
    const lv = this.lv;
    const vw = this.viewW();
    const lw = lv.w * TILE,
      lh = lv.h * TILE;
    this.camX = lw <= vw ? (lw - vw) / 2 : Math.max(0, Math.min(lw - vw, this.camX));
    this.camY = lh <= VIEW_H ? lh - VIEW_H : Math.max(-TILE * 2, Math.min(lh - VIEW_H, this.camY));
  }

  private updateCamera(dt: number) {
    const rv = this.remote.view;
    const src = this.f.st === FS.Eaten && rv ? rv : this.f;
    const c = this.centerOf(src);
    const tx = c.x + this.f.facing * 28 - this.viewW() / 2;
    // Camera dọc kiểu game đi cảnh: chỉ đổi độ cao khi ếch đứng trên mặt mới (đất, đầu người ấy,
    // bám hoa) hoặc rơi thấp hơn mốc cũ; đang nhảy lên thì giữ yên để màn hình không nhấp nhô.
    const standing =
      src === this.f ? this.f.grounded || this.f.t.st === TS.Hang : !!(rv && rv.g);
    if (this.camAnchorY === null || standing || c.y > this.camAnchorY) this.camAnchorY = c.y;
    let ty = this.camAnchorY - VIEW_H * 0.55;
    // nhảy/bị nhổ lên quá cao thì vẫn theo để không mất hình ếch
    const top = VIEW_H * 0.22;
    if (c.y - ty < top) ty = c.y - top;
    const k = 1 - Math.exp(-dt * 6);
    this.camX += (tx - this.camX) * k;
    this.camY += (ty - this.camY) * k * 0.8;
    this.clampCam();
  }

  screenToWorld(sx: number, sy: number) {
    const dpr = this.canvas.width / this.canvas.clientWidth || 1;
    return { x: this.camX + (sx * dpr) / this.S, y: this.camY + (sy * dpr) / this.S };
  }

  // ===================== Vẽ =====================
  private render() {
    const cv = this.canvas;
    const g = cv.getContext('2d')!;
    const S = (this.S = cv.height / VIEW_H);
    const lv = this.lv;
    const time = this.time;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingQuality = 'high';
    D.drawSky(g, cv.width, cv.height, this.camX, this.camY, S, time, this.theme);
    const camX = Math.round(this.camX * S) / S,
      camY = Math.round(this.camY * S) / S;
    g.setTransform(S, 0, 0, S, -camX * S, -camY * S);

    const vw = cv.width / S;
    const x0 = Math.max(0, Math.floor(camX / TILE) - 1),
      x1 = Math.min(lv.w - 1, Math.ceil((camX + vw) / TILE) + 1);
    const y0 = Math.max(0, Math.floor(camY / TILE) - 1),
      y1 = Math.min(lv.h - 1, Math.ceil((camY + VIEW_H) / TILE) + 1);
    this.tiles.setScale(TILE * S, this.theme);

    // cột đất kéo dài xuống dưới đáy màn (nếu camera thấy dưới đáy)
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const i = y * lv.w + x;
        const k = lv.tiles[i];
        if (k === T.Solid) g.drawImage(this.tiles.solid(this.masks[i], (x * 7 + y * 13) % 3 === 0 ? 1 : 0), x * TILE - 0.3, y * TILE - 0.3, TILE + 0.6, TILE + 0.6);
        else if (k === T.SpikeUp) g.drawImage(this.tiles.spikes(false), x * TILE, y * TILE, TILE, TILE);
        else if (k === T.SpikeDown) g.drawImage(this.tiles.spikes(true), x * TILE, y * TILE, TILE, TILE);
        else if (k === T.Gate) D.drawGate(g, x, y, lv.chan[i], !this.chanActive[lv.chan[i]]);
        else if (k === T.Bridge) D.drawBridge(g, x, y, lv.chan[i], !!this.chanActive[lv.chan[i]]);
      }

    for (const p of lv.pads) if (p.x1 > camX - 40 && p.x0 < camX + vw + 40) D.drawPad(g, p, time);
    for (const p of lv.plates) D.drawPlate(g, p, this.chanPressed[p.ch]);
    lv.checkpoints.forEach((c, i) => D.drawCheckpoint(g, c, i <= this.cp, time));
    for (const s of lv.signs) D.drawSign(g, s.x, s.y, this.tip === s.text, time);
    D.drawExit(g, lv.exit, time, this.exitT > 0 ? 1 : 0);

    const m = this.mouth();
    const canHook = this.f.st === FS.Normal && !this.f.holding && (this.f.t.st === TS.Idle || this.f.t.st === TS.Hang);
    for (const h of lv.hooks) D.drawHook(g, h, time, canHook && Math.hypot(h.x - m.x, h.y - m.y) < TONGUE.max);
    for (const fl of lv.flies) if (!fl.taken) D.drawFly(g, fl, time);

    this.renderParticles(g, true); // bụi nằm sau ếch
    this.renderRemote(g);
    this.renderLocal(g);
    D.drawWater(g, lv, x0, x1, y0, y1, time);
    this.renderParticles(g, false);
    this.renderEmotes(g);
    this.renderAim(g);

    g.setTransform(1, 0, 0, 1, 0, 0);
    if (this.theme === 1) D.drawSnow(g, cv.width, cv.height, camX, camY, S, time);
    this.renderOffscreen(g, S, camX, camY);
  }

  private renderLocal(g: CanvasRenderingContext2D) {
    const f = this.f;
    if (f.st === FS.Dead || f.st === FS.Eaten) return;
    const t = f.t;
    const breathe = f.grounded && Math.abs(f.vx) < 5 ? Math.sin(this.time * 3) * 0.02 : 0;
    const walk = f.grounded && Math.abs(f.vx) > 20 ? Math.abs(Math.sin(this.time * 14)) * 1.5 : 0;
    const fat = f.holding ? 1 : 0;
    const view: D.FrogView = {
      x: f.x + W / 2,
      y: f.y + H - walk,
      facing: f.facing,
      skin: this.mySkin, hat: this.theme === 1,
      open: t.st !== TS.Idle || f.mouthT > 0,
      sx: f.sx * (1 + fat * 0.2 - breathe),
      sy: f.sy * (1 + fat * 0.08 + breathe),
    };
    D.drawFrog(g, view);
    if (t.st !== TS.Idle && t.len > 0) {
      const m = this.mouth();
      D.drawTongue(g, m.x, m.y - walk, t.ang, t.len);
      if (t.st === TS.Reel && this.remote.view) {
        const tx = m.x + Math.cos(t.ang) * t.len,
          ty = m.y + Math.sin(t.ang) * t.len;
        D.drawFrog(g, { x: tx, y: ty + H / 2, facing: -f.facing, skin: this.theirSkin, hat: this.theme === 1, open: false, sx: 0.9, sy: 0.9 });
      }
    }
    if (f.holding) {
      g.fillStyle = '#FF7FA3';
      D.heartPath(g, f.x + W / 2, f.y - 14 + Math.sin(this.time * 4) * 1.5, 4.5);
      g.fill();
    }
  }

  private renderRemote(g: CanvasRenderingContext2D) {
    const rv = this.remote.view;
    if (!rv) return;
    const f = this.f;
    const hiddenByMe = f.holding || f.t.st === TS.Reel;
    const sp = this.spitPredict;
    const iAmEaten = f.st === FS.Eaten || f.st === FS.Pulled;
    let { x, y } = this.remoteDrawPos();
    let visible = rv.st === FS.Normal || rv.st === FS.Pulled;
    if (hiddenByMe) visible = false;
    if (sp) {
      const ip = this.lerpPos(this.spPrev, sp.f);
      x = ip.x;
      y = ip.y;
      visible = true;
    }
    if (visible) {
      const fat = rv.h || f.st === FS.Eaten ? 1 : 0;
      D.drawFrog(g, {
        x: x + W / 2,
        y: y + H,
        facing: rv.f,
        skin: this.theirSkin, hat: this.theme === 1,
        open: rv.ts !== TS.Idle,
        sx: this.remote.sx * (1 + fat * 0.2),
        sy: this.remote.sy * (1 + fat * 0.08),
      });
      if (rv.ts !== TS.Idle && rv.tl > 0 && !sp) {
        const m = this.remoteMouth(rv);
        D.drawTongue(g, m.x, m.y, rv.ta, rv.tl);
      }
      if (fat) {
        g.fillStyle = '#FF7FA3';
        D.heartPath(g, x + W / 2, y - 14 + Math.sin(this.time * 4) * 1.5, 4.5);
        g.fill();
      }
      if (!iAmEaten) D.drawNameTag(g, x + W / 2, y - (fat ? 26 : 16), this.names[this.room.partnerSlot] || L('Người ấy', 'Partner'), this.theirSkin);
    }
  }

  private renderParticles(g: CanvasRenderingContext2D, behind: boolean) {
    for (const p of this.particles) {
      if ((p.kind === 'dust') !== behind) continue;
      const a = Math.max(0, p.life / p.max);
      g.globalAlpha = a;
      g.fillStyle = p.color;
      if (p.kind === 'heart') {
        D.heartPath(g, p.x, p.y, p.size);
        g.fill();
      } else {
        g.beginPath();
        g.arc(p.x, p.y, p.size * (p.kind === 'dust' ? 1.5 - a * 0.5 : a), 0, Math.PI * 2);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  private renderEmotes(g: CanvasRenderingContext2D) {
    for (const e of this.emotes) {
      let o: { x: number; y: number } | null = null;
      if (e.who === this.slot) o = this.f.st === FS.Dead ? null : this.f.st === FS.Eaten ? this.remote.view : this.f;
      else o = this.remote.view;
      if (!o) continue;
      D.drawEmote(g, o.x + W / 2, o.y - 6, e.e, e.t);
    }
  }

  private renderAim(g: CanvasRenderingContext2D) {
    const f = this.f;
    if (!this.input.aiming || f.st !== FS.Normal || this.phase !== 'play') return;
    const m = this.mouth();
    let ang: number | null = this.input.aimAngle;
    if (this.input.mouseAim) {
      const w = this.screenToWorld(this.input.mouseAim.x, this.input.mouseAim.y);
      ang = Math.atan2(w.y - m.y, w.x - m.x);
    }
    if (f.holding) {
      D.drawAim(g, m.x, m.y, ang ?? this.defaultSpitAngle(), true, PHYS.gravity);
    } else {
      const base = ang ?? (f.facing > 0 ? 0 : Math.PI);
      D.drawAim(g, m.x, m.y, this.assist(base, ang !== null), false, 0);
    }
  }

  private renderOffscreen(g: CanvasRenderingContext2D, S: number, camX: number, camY: number) {
    const rv = this.remote.view;
    if (!rv || rv.st === FS.Eaten || rv.st === FS.Dead || this.f.holding) return;
    const c = this.centerOf(rv);
    const sx = (c.x - camX) * S,
      sy = (c.y - camY) * S;
    const cw = this.canvas.width,
      ch = this.canvas.height;
    if (sx > 0 && sx < cw && sy > 0 && sy < ch) return;
    const dpr = cw / this.canvas.clientWidth || 1;
    const mg = 34 * dpr;
    const px = Math.max(mg, Math.min(cw - mg, sx)),
      py = Math.max(mg + 40 * dpr, Math.min(ch - 140 * dpr, sy));
    const a = Math.atan2(sy - py, sx - px);
    const r = 15 * dpr;
    g.save();
    g.translate(px, py);
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.strokeStyle = '#3A2618';
    g.lineWidth = 2 * dpr;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = SKINS[this.theirSkin].dark;
    g.beginPath();
    g.moveTo(Math.cos(a) * (r + 9 * dpr), Math.sin(a) * (r + 9 * dpr));
    g.lineTo(Math.cos(a + 0.5) * r, Math.sin(a + 0.5) * r);
    g.lineTo(Math.cos(a - 0.5) * r, Math.sin(a - 0.5) * r);
    g.closePath();
    g.fill();
    g.fillStyle = SKINS[this.theirSkin].color;
    g.beginPath();
    g.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#3A2618';
    g.beginPath();
    g.arc(-r * 0.22, -r * 0.1, r * 0.11, 0, Math.PI * 2);
    g.arc(r * 0.22, -r * 0.1, r * 0.11, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}
```

## src/game/input.ts

```ts
/**
 * Điều khiển: cảm ứng (nút ◀ ▶, NHẢY, LƯỠI kéo để ngắm) + bàn phím/chuột trên máy tính.
 */
export interface FireCmd {
  /** Góc ngắm (radian, hệ toạ độ màn hình) hoặc null = bắn mặc định */
  angle: number | null;
  /** Toạ độ màn hình (chuột) — game tự đổi ra góc */
  screen?: { x: number; y: number };
}

export class Input {
  left = false;
  right = false;
  jumpHeld = false;
  private jumpQueued = false;
  private fireQueue: FireCmd[] = [];
  private keys = new Set<string>();
  private padLeft = false;
  private padRight = false;

  /** Đang giữ nút lưỡi để ngắm */
  aiming = false;
  aimAngle: number | null = null;
  /** Ngắm bằng chuột: toạ độ màn hình */
  mouseAim: { x: number; y: number } | null = null;
  enabled = true;

  private cleanup: (() => void)[] = [];

  attach(root: HTMLElement, canvas: HTMLCanvasElement) {
    const on = <K extends keyof HTMLElementEventMap>(
      el: HTMLElement | Window,
      ev: K,
      fn: (e: HTMLElementEventMap[K]) => void,
      opts?: AddEventListenerOptions,
    ) => {
      el.addEventListener(ev, fn as EventListener, opts);
      this.cleanup.push(() => el.removeEventListener(ev, fn as EventListener, opts));
    };

    // ---- Bàn phím ----
    on(window, 'keydown', (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'z') {
        this.jumpQueued = true;
        e.preventDefault();
      }
      if (k === 'j' || k === 'x' || k === 'k') this.fireQueue.push({ angle: null });
      this.syncKeys();
    });
    on(window, 'keyup', (e: KeyboardEvent) => {
      this.keys.delete(e.key.toLowerCase());
      this.syncKeys();
    });
    on(window, 'blur', () => {
      this.keys.clear();
      this.padLeft = this.padRight = false;
      this.syncKeys();
    });

    // ---- Chuột trên canvas: giữ chuột để ngắm, thả ra để bắn ----
    on(canvas, 'pointerdown', (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      this.mouseAim = { x: e.clientX, y: e.clientY };
      this.aiming = true;
    });
    on(window, 'pointermove', (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && this.mouseAim) this.mouseAim = { x: e.clientX, y: e.clientY };
    });
    on(window, 'pointerup', (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !this.mouseAim) return;
      this.fireQueue.push({ angle: null, screen: { x: e.clientX, y: e.clientY } });
      this.mouseAim = null;
      this.aiming = false;
    });

    // ---- Nút cảm ứng ----
    const pad = root.querySelector<HTMLElement>('#pad-move');
    const jump = root.querySelector<HTMLElement>('#btn-jump');
    const tongue = root.querySelector<HTMLElement>('#btn-tongue');
    const knob = root.querySelector<HTMLElement>('#tongue-knob');

    if (pad) {
      const pointers = new Map<number, number>();
      const update = () => {
        this.padLeft = [...pointers.values()].some((v) => v < 0);
        this.padRight = [...pointers.values()].some((v) => v > 0);
        pad.dataset.dir = this.padLeft && !this.padRight ? 'l' : this.padRight && !this.padLeft ? 'r' : '';
        this.syncKeys();
      };
      const dirOf = (e: PointerEvent) => {
        const r = pad.getBoundingClientRect();
        return e.clientX < r.left + r.width / 2 ? -1 : 1;
      };
      on(pad, 'pointerdown', (e: PointerEvent) => {
        e.preventDefault();
        pad.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, dirOf(e));
        update();
      });
      on(pad, 'pointermove', (e: PointerEvent) => {
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, dirOf(e));
        update();
      });
      const end = (e: PointerEvent) => {
        pointers.delete(e.pointerId);
        update();
      };
      on(pad, 'pointerup', end);
      on(pad, 'pointercancel', end);
      on(pad, 'lostpointercapture', end);
    }

    if (jump) {
      const ids = new Set<number>();
      on(jump, 'pointerdown', (e: PointerEvent) => {
        e.preventDefault();
        jump.setPointerCapture(e.pointerId);
        ids.add(e.pointerId);
        this.jumpQueued = true;
        this.jumpHeldTouch = true;
        jump.classList.add('down');
        this.syncKeys();
      });
      const end = (e: PointerEvent) => {
        ids.delete(e.pointerId);
        if (ids.size === 0) {
          this.jumpHeldTouch = false;
          jump.classList.remove('down');
          this.syncKeys();
        }
      };
      on(jump, 'pointerup', end);
      on(jump, 'pointercancel', end);
    }

    if (tongue) {
      let id = -1;
      let sx = 0,
        sy = 0,
        dragged = false;
      const setKnob = (dx: number, dy: number) => {
        if (!knob) return;
        const d = Math.hypot(dx, dy);
        const max = 34;
        const k = d > max ? max / d : 1;
        knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      };
      on(tongue, 'pointerdown', (e: PointerEvent) => {
        e.preventDefault();
        if (id !== -1) return;
        id = e.pointerId;
        tongue.setPointerCapture(id);
        sx = e.clientX;
        sy = e.clientY;
        dragged = false;
        this.aiming = true;
        this.aimAngle = null;
        tongue.classList.add('down');
      });
      on(tongue, 'pointermove', (e: PointerEvent) => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - sx,
          dy = e.clientY - sy;
        if (Math.hypot(dx, dy) > 14) dragged = true;
        if (dragged) this.aimAngle = Math.atan2(dy, dx);
        setKnob(dx, dy);
      });
      const end = (e: PointerEvent, cancel: boolean) => {
        if (e.pointerId !== id) return;
        id = -1;
        if (!cancel) this.fireQueue.push({ angle: dragged ? this.aimAngle : null });
        this.aiming = false;
        this.aimAngle = null;
        setKnob(0, 0);
        tongue.classList.remove('down');
      };
      on(tongue, 'pointerup', (e: PointerEvent) => end(e, false));
      on(tongue, 'pointercancel', (e: PointerEvent) => end(e, true));
    }
  }

  private jumpHeldTouch = false;

  private syncKeys() {
    const k = this.keys;
    this.left = this.padLeft || k.has('arrowleft') || k.has('a');
    this.right = this.padRight || k.has('arrowright') || k.has('d');
    this.jumpHeld = this.jumpHeldTouch || k.has(' ') || k.has('arrowup') || k.has('w') || k.has('z');
  }

  consumeJump() {
    const j = this.jumpQueued && this.enabled;
    this.jumpQueued = false;
    return j;
  }

  consumeFire(): FireCmd | null {
    const f = this.fireQueue.shift() ?? null;
    return this.enabled ? f : null;
  }

  clearQueued() {
    this.jumpQueued = false;
    this.fireQueue = [];
  }

  detach() {
    for (const c of this.cleanup) c();
    this.cleanup = [];
  }
}
```

## src/game/level.ts

```ts
import { TILE } from './constants';
import type { LevelDef } from './levels';

export enum T {
  Empty = 0,
  Solid = 1,
  OneWay = 2,
  SpikeUp = 3,
  SpikeDown = 4,
  Water = 5,
  Gate = 6,
  Bridge = 7,
}

export interface Pt {
  x: number;
  y: number;
}
export interface Plate extends Pt {
  ch: number;
}
export interface Fly extends Pt {
  taken: boolean;
}
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Sign {
  x: number;
  y: number;
  text: string;
}
export interface PadSeg {
  x0: number;
  x1: number;
  y: number;
}

export interface Level {
  name: string;
  w: number;
  h: number;
  tiles: Uint8Array;
  chan: Int8Array;
  plates: Plate[];
  hooks: Pt[];
  flies: Fly[];
  checkpoints: Pt[];
  spawns: [Pt, Pt];
  exit: Rect;
  signs: Sign[];
  pads: PadSeg[];
  gateChannels: number;
}

export function parseLevel(def: LevelDef): Level {
  const rows = def.rows;
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const tiles = new Uint8Array(w * h);
  const chan = new Int8Array(w * h).fill(-1);
  const plates: Plate[] = [];
  const hooks: Pt[] = [];
  const flies: Fly[] = [];
  const checkpoints: Pt[] = [];
  const spawns: Pt[] = [];
  let ex0 = Infinity,
    ey0 = Infinity,
    ex1 = -Infinity,
    ey1 = -Infinity;
  let maxCh = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = rows[y][x] ?? ' ';
      const i = y * w + x;
      const cx = x * TILE + TILE / 2;
      const cy = y * TILE + TILE / 2;
      switch (c) {
        case '#':
          tiles[i] = T.Solid;
          break;
        case '=':
          tiles[i] = T.OneWay;
          break;
        case '^':
          tiles[i] = T.SpikeUp;
          break;
        case 'v':
          tiles[i] = T.SpikeDown;
          break;
        case '~':
          tiles[i] = T.Water;
          break;
        case 'G':
        case 'J':
          tiles[i] = T.Gate;
          chan[i] = c === 'G' ? 0 : 1;
          maxCh = Math.max(maxCh, chan[i] + 1);
          break;
        case 'H':
        case 'K':
          tiles[i] = T.Bridge;
          chan[i] = c === 'H' ? 0 : 1;
          maxCh = Math.max(maxCh, chan[i] + 1);
          break;
        case 'p':
        case 'q':
          plates.push({ x: x * TILE, y: y * TILE, ch: c === 'p' ? 0 : 1 });
          break;
        case 'o':
          hooks.push({ x: cx, y: cy });
          break;
        case '*':
          flies.push({ x: cx, y: cy, taken: false });
          break;
        case 'C':
          checkpoints.push({ x: cx, y: (y + 1) * TILE });
          break;
        case 'A':
          spawns[0] = { x: cx, y: (y + 1) * TILE };
          break;
        case 'B':
          spawns[1] = { x: cx, y: (y + 1) * TILE };
          break;
        case 'E':
          ex0 = Math.min(ex0, x);
          ey0 = Math.min(ey0, y);
          ex1 = Math.max(ex1, x);
          ey1 = Math.max(ey1, y);
          break;
      }
    }
  }
  checkpoints.sort((a, b) => a.x - b.x);

  const pads: PadSeg[] = [];
  for (let y = 0; y < h; y++) {
    let start = -1;
    for (let x = 0; x <= w; x++) {
      const on = x < w && tiles[y * w + x] === T.OneWay;
      if (on && start < 0) start = x;
      if (!on && start >= 0) {
        pads.push({ x0: start * TILE, x1: x * TILE, y: y * TILE });
        start = -1;
      }
    }
  }

  return {
    name: def.name,
    w,
    h,
    tiles,
    chan,
    plates,
    hooks,
    flies,
    checkpoints,
    spawns: [spawns[0] ?? { x: 64, y: 64 }, spawns[1] ?? spawns[0] ?? { x: 96, y: 64 }],
    exit: {
      x: ex0 * TILE,
      y: ey0 * TILE,
      w: (ex1 - ex0 + 1) * TILE,
      h: (ey1 - ey0 + 1) * TILE,
    },
    signs: def.signs.map((s) => ({ x: s.x * TILE + TILE / 2, y: (s.y + 1) * TILE, text: s.t })),
    pads,
    gateChannels: Math.max(maxCh, plates.reduce((m, p) => Math.max(m, p.ch + 1), 0)),
  };
}
```

## src/game/levels.ts

```ts
// Sinh từ bản vẽ màn chơi. Ký hiệu: # đất, = lá sen (đứng được từ trên), ^ gai dưới, v gai trần, ~ nước,
// o bông hoa (đu lưỡi), * ruồi, C điểm hồi sinh, A/B chỗ xuất phát, E đích,
// p/q nút (kênh 0/1), G/J cổng (đóng khi kênh tắt), H/K cầu (hiện khi kênh bật)
export interface LevelDef { name: string; rows: string[]; signs: { x: number; y: number; t: string }[] }

export const LEVELS: LevelDef[] = [
  {
    name: "Làm quen",
    rows: [
      "",
      "",
      "",
      "                                                 o   o",
      "                                      *                    *  EE",
      "                                        C                     EE",
      "                                  ############     *    ############",
      "                  *    *     *    ############          ############",
      "            *                     ############          ############",
      "       *       #######   #####################          ############",
      "  A B     ############   #####################          ############",
      "######################   #####################          ############",
      "######################~~~#####################~~~~~~~~~~############",
      "######################~~~#####################~~~~~~~~~~############",
    ],
    signs: [
      { x: 6, y: 10, t: "Nút ◀ ▶ để đi, nút NHẢY để nhảy" },
      { x: 19, y: 8, t: "Nhảy qua nước nhé, ếch không biết bơi" },
      { x: 28, y: 8, t: "Cao quá? Một bạn đứng yên, bạn kia nhảy lên ĐẦU rồi nhảy tiếp" },
      { x: 36, y: 5, t: "Giữ nút LƯỠI, kéo để ngắm vào người ấy, thả ra để nuốt" },
      { x: 43, y: 5, t: "Bấm LƯỠI lần nữa để nhổ ra. Lè lưỡi vào bông hoa để đu qua sông" },
      { x: 59, y: 5, t: "Cả hai cùng vào bông sen để qua màn" },
    ],
  },
  {
    name: "Nhổ qua sông",
    rows: [
      "",
      "",
      "",
      "",
      "                                        *",
      "                                              *    *",
      "                                                      EE",
      "                                     C                EE",
      "               *                  ###########^^^############",
      "       *                   *      ##########################",
      "                 *             *  ##########################",
      "  A B                   p         ##########################",
      "############HHHHHHHH########################################",
      "############~~~~~~~~########################################",
      "############~~~~~~~~########################################",
    ],
    signs: [
      { x: 6, y: 11, t: "Sông rộng quá, nhảy không tới" },
      { x: 9, y: 11, t: "Nuốt người ấy, ngắm chéo lên rồi nhổ sang bờ bên kia" },
      { x: 22, y: 11, t: "Đứng lên nút gỗ để bắc cầu" },
      { x: 30, y: 11, t: "Tường 4 ô: nhổ người ấy lên trước, rồi người ấy kéo bạn lên" },
    ],
  },
  {
    name: "Đu hoa",
    rows: [
      "                                      #",
      "                                      #",
      "                                      #",
      "                                      #",
      "                                      #             *",
      "                                      #     o",
      "                                      #                     *   *          *",
      "            o  o      o  o            #     * ##########                      EE",
      "                   *                * G       ##########                C     EE",
      "     *       *          *             G       ##########  ==  ==  ==  ##############",
      "                                      G       ##########              ##############",
      "                  ==          C   p   G  p    ##########              ##############",
      "##########                  ############################              ##############",
      "##########                  ############################~~~~~~~~~~~~~~##############",
      "##########^^^^^^^^^^^^^^^^^^############################~~~~~~~~~~~~~~##############",
      "########################################################~~~~~~~~~~~~~~##############",
    ],
    signs: [
      { x: 7, y: 11, t: "Lè lưỡi vào bông hoa để đu qua bãi gai" },
      { x: 32, y: 11, t: "Một bạn giữ nút, bạn kia qua cổng" },
      { x: 40, y: 11, t: "Rồi giữ nút bên này cho người ấy qua" },
      { x: 45, y: 11, t: "Nhảy lên rồi lè lưỡi vào hoa, treo xong bấm NHẢY" },
    ],
  },
  {
    name: "Hang gai",
    rows: [
      "################################################################################",
      "################################################################################",
      "################################################################################",
      "################################################################################",
      "         ######################                     #########   J",
      "         ######################                     #########   J",
      "         vvvvvvvvvvvvvvvvvvvvvv     *               #########   J",
      "                                    p               #########   J",
      "             *   *   *   *        #####       *     #########   J",
      "                                                                J        *",
      "           ==  ==  ==  ==  ==                           *       J           EE",
      "  A B                            C       HHHHHHHHHHH  p      q  J     C     EE",
      "#########                      ##########^^^^^^^^^^^############################",
      "#########~~~~~~~~~~~~~~~~~~~~~~#################################################",
      "#########~~~~~~~~~~~~~~~~~~~~~~#################################################",
    ],
    signs: [
      { x: 6, y: 11, t: "Trần có gai! Chạm nhanh nút NHẢY để nhảy thấp" },
      { x: 32, y: 11, t: "Nhổ người ấy lên bục, đứng lên nút để bắc cầu" },
      { x: 57, y: 11, t: "Đứng lên nút này để bắc cầu cho người ấy" },
      { x: 60, y: 11, t: "Một bạn giữ nút, bạn kia qua cổng rồi lè lưỡi kéo người ấy qua thật nhanh" },
    ],
  },
  {
    name: "Về nhà",
    rows: [
      "                                                                 #",
      "                                                                 #",
      "                                                                 #",
      "                                                                 #      *",
      "                                                                 #",
      "                                                                 #        C         *       *       *  EE",
      "                                           o   o   o   o       * G   ###########                       EE",
      "               *         *           *                           G   ###########                       EE",
      "                                                                 G   ###########  ==  ==  ==  ==##############",
      "                                 C q         *       *       C p G p ###########                ##############",
      "      *    ##########KKKKKKKK############                  #####################                ##############",
      "           ##########        ############       ==         #####################                ##############",
      "  A B      ##########        ############                  #####################                ##############",
      "#####################        ############                  #####################                ##############",
      "#####################        ############                  #####################~~~~~~~~~~~~~~~~##############",
      "#####################~~~~~~~~############^^^^^^^^^^^^^^^^^^#####################~~~~~~~~~~~~~~~~##############",
      "#####################~~~~~~~~###################################################~~~~~~~~~~~~~~~~##############",
    ],
    signs: [
      { x: 9, y: 12, t: "Tường cao: đứng lên đầu nhau nhé" },
      { x: 5, y: 12, t: "Chặng cuối rồi, cố lên hai bạn ơi" },
      { x: 18, y: 9, t: "Nhổ người ấy qua sông, đứng lên nút để bắc cầu" },
      { x: 39, y: 9, t: "Đu hoa qua bãi gai" },
      { x: 62, y: 9, t: "Giữ nút cho nhau qua cổng" },
      { x: 101, y: 7, t: "Nhà của hai bạn đây rồi" },
    ],
  },
];
```

## src/game/remote.ts

```ts
import { INTERP_DELAY } from './constants';
import type { NetState } from '../net/room';

/** Ếch của người ấy: nội suy giữa các gói trạng thái nhận được. */
export class RemoteFrog {
  private buf: { t: number; s: NetState }[] = [];
  private offset = Infinity;
  private lastRecv = 0;
  view: NetState | null = null;
  prevX = 0;
  prevY = 0;
  // hiệu ứng nhún do máy mình tự suy ra
  sx = 1;
  sy = 1;
  private wasGrounded = true;
  /** tắt nhún tự động (lúc máy mình đang tự vẽ đường bay dự đoán) */
  quiet = false;
  private lastVy = 0;

  push(s: NetState, seq: number) {
    if (s.s !== seq) return;
    const now = performance.now();
    const off = now - s.t;
    // ước lượng chênh lệch đồng hồ: lấy giá trị nhỏ nhất, cho trôi dần lên
    this.offset = Math.min(this.offset, off);
    this.lastRecv = now;
    const t = s.t + this.offset;
    if (this.buf.length && t <= this.buf[this.buf.length - 1].t) return;
    this.buf.push({ t, s });
    if (this.buf.length > 40) this.buf.shift();
  }

  reset() {
    this.buf = [];
    this.view = null;
    this.offset = Infinity;
  }

  /** Lâu rồi không nhận gói nào */
  get stale() {
    return performance.now() - this.lastRecv > 4000;
  }

  update(dt: number) {
    const now = performance.now();
    this.offset += dt * 1000 * 0.002; // trôi chậm để bám theo jitter mới
    const rt = now - INTERP_DELAY;
    const b = this.buf;
    if (!b.length) return;
    while (b.length > 2 && b[1].t <= rt) b.shift();
    let s: NetState;
    if (b.length === 1 || rt <= b[0].t) {
      s = { ...b[0].s };
    } else {
      const a = b[0],
        c = b[1];
      const k = Math.min(1, (rt - a.t) / Math.max(1, c.t - a.t));
      const jump = Math.hypot(c.s.x - a.s.x, c.s.y - a.s.y) > 160; // dịch chuyển tức thời (hồi sinh)
      s = { ...c.s };
      if (!jump) {
        s.x = a.s.x + (c.s.x - a.s.x) * k;
        s.y = a.s.y + (c.s.y - a.s.y) * k;
        s.tl = a.s.ts === c.s.ts ? a.s.tl + (c.s.tl - a.s.tl) * k : c.s.tl;
        let da = c.s.ta - a.s.ta;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        s.ta = a.s.ta + da * k;
        // đang nội suy từ trên không xuống đất: chỉ tính là chạm đất khi hình đã tới mặt đất thật
        if (k < 1 && !a.s.g) s.g = 0;
        if (a.s.op && c.s.op) s.ox = (a.s.ox ?? 0) + ((c.s.ox ?? 0) - (a.s.ox ?? 0)) * k;
        else if (k < 1 && !a.s.op) s.op = 0;
      }
    }
    if (this.view) {
      this.prevX = this.view.x;
      this.prevY = this.view.y;
    } else {
      this.prevX = s.x;
      this.prevY = s.y;
    }
    // nhún nhảy (theo tốc độ rơi trước khi chạm đất, giống ếch của mình)
    if (this.quiet) {
      // không nhún theo vị trí thật lúc này
    } else if (s.g && !this.wasGrounded) {
      if (this.lastVy > 220) {
        const k = Math.min(1, Math.max(0.2, (this.lastVy - 220) / 560));
        this.sx = 1 + 0.22 * k;
        this.sy = 1 - 0.2 * k;
      }
    } else if (!s.g && this.wasGrounded && s.vy < -200) {
      this.sx = 0.85;
      this.sy = 1.15;
    }
    this.wasGrounded = !!s.g;
    if (!s.g) this.lastVy = s.vy;
    this.sx += (1 - this.sx) * Math.min(1, dt * 12);
    this.sy += (1 - this.sy) * Math.min(1, dt * 12);
    this.view = s;
  }
}
```

## src/game/sprites.ts

```ts
import greenUrl from '../assets/frog-green.svg';
import beigeUrl from '../assets/frog-beige.svg';
import greenOpenUrl from '../assets/frog-green-open.svg';
import beigeOpenUrl from '../assets/frog-beige-open.svg';
import boyUrl from '../assets/round-boy.svg';
import boyOpenUrl from '../assets/round-boy-open.svg';
import girlUrl from '../assets/round-girl.svg';
import girlOpenUrl from '../assets/round-girl-open.svg';
import snowmanUrl from '../assets/xmas/snowman.svg';
import treeUrl from '../assets/xmas/tree.svg';
import caneUrl from '../assets/xmas/cane.svg';
import gingerUrl from '../assets/xmas/ginger.svg';
import mugUrl from '../assets/xmas/mug.svg';
import penguinUrl from '../assets/xmas/penguin.svg';

/** Sprite ếch vẽ từ Figma. Đơn vị: 1 đơn vị SVG = 0.667 px thế giới. */
export interface FrogSprite {
  img: HTMLCanvasElement;
  w: number; // kích thước trong thế giới
  h: number;
  /** Hướng mặt tự nhiên của hình: 1 = phải, -1 = trái */
  natural: 1 | -1;
}

export interface SkinSprites {
  idle: FrogSprite;
  open: FrogSprite;
}

const UNIT = 0.667;
const RASTER = 4; // độ phân giải raster so với kích thước thế giới (đủ nét cho màn hình 3x)

function load(url: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = url;
  });
}

async function make(url: string, vbW: number, vbH: number, natural: 1 | -1): Promise<FrogSprite> {
  const img = await load(url);
  const w = vbW * UNIT;
  const h = vbH * UNIT;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * RASTER);
  c.height = Math.ceil(h * RASTER);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return { img: c, w, h, natural };
}

export let SPRITES: SkinSprites[] = [];
/** đồ trang trí nền Giáng sinh (kích thước theo thế giới) */
export let XMAS: FrogSprite[] = [];

export async function loadSprites() {
  const [g, b, go, bo, rb, rbo, rg, rgo] = await Promise.all([
    make(greenUrl, 54, 51, 1),
    make(beigeUrl, 55, 53, 1),
    make(greenOpenUrl, 57, 55, -1),
    make(beigeOpenUrl, 57, 55, -1),
    make(boyUrl, 54, 52, 1),
    make(boyOpenUrl, 54, 52, 1),
    make(girlUrl, 54, 52, 1),
    make(girlOpenUrl, 54, 52, 1),
  ]);
  SPRITES = [
    { idle: g, open: go },
    { idle: b, open: bo },
    { idle: rb, open: rbo },
    { idle: rg, open: rgo },
  ];
  XMAS = await Promise.all([
    make(snowmanUrl, 44, 50, 1),
    make(treeUrl, 36, 50, 1),
    make(caneUrl, 44, 30, 1),
    make(gingerUrl, 40, 40, 1),
    make(mugUrl, 42, 40, 1),
    make(penguinUrl, 40, 44, 1),
  ]);
}

export const SKIN_URLS = [greenUrl, beigeUrl, boyUrl, girlUrl];
export const SKIN_OPEN_URLS = [greenOpenUrl, beigeOpenUrl, boyOpenUrl, girlOpenUrl];
```

## src/game/tiles.ts

```ts
import { TILE } from './constants';
import { T, type Level } from './level';

export const PAL = {
  soil: '#E8B985',
  soilDark: '#D49A62',
  grass: '#A6D47F',
  grassDark: '#78B158',
  outline: '#3A2618',
  thorn: '#B07CC6',
  thornLight: '#D9B3E6',
  water: 'rgba(120, 196, 232, 0.82)',
  waterTop: '#D8F2FB',
  pad: '#86C46B',
  padDark: '#5E9C4A',
};

/** Bộ sprite ô đất theo hàng xóm (16 biến thể x 2 kiểu đá) — vẽ lại khi đổi tỉ lệ. */
export class TileArt {
  private cache = new Map<string, HTMLCanvasElement>();
  private px = 0;
  /** 1 = Giáng sinh: mặt đất phủ tuyết */
  private theme = 0;

  setScale(pxPerTile: number, theme = 0) {
    const px = Math.max(8, Math.ceil(pxPerTile));
    if (px !== this.px || theme !== this.theme) {
      this.px = px;
      this.theme = theme;
      this.cache.clear();
    }
  }

  private canvas() {
    const c = document.createElement('canvas');
    c.width = c.height = this.px;
    const g = c.getContext('2d')!;
    g.scale(this.px / TILE, this.px / TILE);
    return { c, g };
  }

  /** mask: 1 trên, 2 phải, 4 dưới, 8 trái — bit bật = có ô đất bên cạnh */
  solid(mask: number, variant: number): HTMLCanvasElement {
    const key = `s${mask}_${variant}`;
    let c = this.cache.get(key);
    if (c) return c;
    const o = this.canvas();
    c = o.c;
    const g = o.g;
    const up = !(mask & 1),
      right = !(mask & 2),
      down = !(mask & 4),
      left = !(mask & 8);
    const R = 9;
    const r = {
      tl: up && left ? R : 0,
      tr: up && right ? R : 0,
      br: down && right ? R : 0,
      bl: down && left ? R : 0,
    };
    const pad = 0.6; // tràn mép để tránh khe hở
    const x0 = left ? 1.5 : -pad,
      y0 = up ? 1.5 : -pad,
      x1 = right ? TILE - 1.5 : TILE + pad,
      y1 = down ? TILE - 1.5 : TILE + pad;
    const shape = new Path2D();
    shape.moveTo(x0 + r.tl, y0);
    shape.lineTo(x1 - r.tr, y0);
    if (r.tr) shape.arcTo(x1, y0, x1, y0 + r.tr, r.tr);
    shape.lineTo(x1, y1 - r.br);
    if (r.br) shape.arcTo(x1, y1, x1 - r.br, y1, r.br);
    shape.lineTo(x0 + r.bl, y1);
    if (r.bl) shape.arcTo(x0, y1, x0, y1 - r.bl, r.bl);
    shape.lineTo(x0, y0 + r.tl);
    if (r.tl) shape.arcTo(x0, y0, x0 + r.tl, y0, r.tl);
    shape.closePath();

    g.fillStyle = PAL.soil;
    g.fill(shape);
    g.save();
    g.clip(shape);
    // đốm đá
    g.fillStyle = PAL.soilDark;
    const dots = variant === 0 ? [[8, 20, 2.2], [22, 26, 1.6], [25, 13, 1.4]] : [[14, 24, 2], [5, 11, 1.3], [26, 21, 1.8]];
    for (const [x, y, rr] of dots) {
      g.beginPath();
      g.ellipse(x, y, rr * 1.4, rr, 0, 0, Math.PI * 2);
      g.fill();
    }
    if (up && this.theme === 1) {
      // lớp tuyết dày, mép dưới gợn tròn
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.moveTo(-2, -2);
      g.lineTo(TILE + 2, -2);
      g.lineTo(TILE + 2, 9);
      for (let x = TILE; x >= 0; x -= 8) g.quadraticCurveTo(x - 4, (x + variant * 8) % 16 === 0 ? 15 : 12, x - 8, 9.5);
      g.closePath();
      g.fill();
      g.strokeStyle = '#C9D9E6';
      g.lineWidth = 1.4;
      g.beginPath();
      for (let x = TILE; x >= 0; x -= 8) {
        g.moveTo(x, 9.5);
        g.quadraticCurveTo(x - 4, (x + variant * 8) % 16 === 0 ? 15 : 12, x - 8, 9.5);
      }
      g.stroke();
      g.fillStyle = '#E4EEF6';
      g.fillRect(-2, 5, TILE + 4, 2);
    } else if (up) {
      // thảm cỏ
      g.fillStyle = PAL.grass;
      g.beginPath();
      g.moveTo(-2, -2);
      g.lineTo(TILE + 2, -2);
      g.lineTo(TILE + 2, 9);
      for (let x = TILE; x >= 0; x -= 4) g.quadraticCurveTo(x - 2, x % 8 === 0 ? 13 : 10, x - 4, 9.5);
      g.closePath();
      g.fill();
      g.strokeStyle = PAL.grassDark;
      g.lineWidth = 1.4;
      g.beginPath();
      for (let x = TILE; x >= 0; x -= 4) {
        g.moveTo(x, 9.5);
        g.quadraticCurveTo(x - 2, x % 8 === 0 ? 13 : 10, x - 4, 9.5);
      }
      g.stroke();
    }
    g.restore();

    // viền chỉ ở mép lộ ra
    g.strokeStyle = PAL.outline;
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    if (up) {
      g.moveTo(x0 + r.tl, y0);
      g.lineTo(x1 - r.tr, y0);
    }
    if (right) {
      g.moveTo(x1, y0 + r.tr);
      g.lineTo(x1, y1 - r.br);
    }
    if (down) {
      g.moveTo(x1 - r.br, y1);
      g.lineTo(x0 + r.bl, y1);
    }
    if (left) {
      g.moveTo(x0, y1 - r.bl);
      g.lineTo(x0, y0 + r.tl);
    }
    g.stroke();
    const corner = (cx: number, cy: number, a0: number) => {
      g.beginPath();
      g.arc(cx, cy, R, a0, a0 + Math.PI / 2);
      g.stroke();
    };
    if (r.tl) corner(x0 + R, y0 + R, Math.PI);
    if (r.tr) corner(x1 - R, y0 + R, -Math.PI / 2);
    if (r.br) corner(x1 - R, y1 - R, 0);
    if (r.bl) corner(x0 + R, y1 - R, Math.PI / 2);
    this.cache.set(key, c);
    return c;
  }

  spikes(down: boolean): HTMLCanvasElement {
    const key = down ? 'sd' : 'su';
    let c = this.cache.get(key);
    if (c) return c;
    const o = this.canvas();
    c = o.c;
    const g = o.g;
    if (down) {
      g.translate(0, TILE);
      g.scale(1, -1);
    }
    g.lineJoin = 'round';
    for (let i = 0; i < 3; i++) {
      const bx = 2 + i * 9.5;
      g.beginPath();
      g.moveTo(bx, TILE + 1);
      g.lineTo(bx + 4.8, 11);
      g.lineTo(bx + 9.6, TILE + 1);
      g.closePath();
      g.fillStyle = PAL.thorn;
      g.fill();
      g.beginPath();
      g.moveTo(bx + 4.8, 13);
      g.lineTo(bx + 6.8, TILE);
      g.lineTo(bx + 4.2, TILE);
      g.closePath();
      g.fillStyle = PAL.thornLight;
      g.fill();
      g.beginPath();
      g.moveTo(bx, TILE + 1);
      g.lineTo(bx + 4.8, 11);
      g.lineTo(bx + 9.6, TILE + 1);
      g.strokeStyle = PAL.outline;
      g.lineWidth = 2.2;
      g.stroke();
    }
    this.cache.set(key, c);
    return c;
  }
}

export function solidMask(lv: Level, x: number, y: number) {
  const s = (xx: number, yy: number) => {
    if (xx < 0 || xx >= lv.w) return true;
    if (yy < 0) return false;
    if (yy >= lv.h) return true;
    return lv.tiles[yy * lv.w + xx] === T.Solid;
  };
  return (s(x, y - 1) ? 1 : 0) | (s(x + 1, y) ? 2 : 0) | (s(x, y + 1) ? 4 : 0) | (s(x - 1, y) ? 8 : 0);
}
```

## src/i18n.ts

```ts
/** Hai ngôn ngữ: tiếng Việt và tiếng Anh. Mặc định theo ngôn ngữ của máy, đổi được ở trang chủ. */
export type Lang = 'vi' | 'en';

const KEY = 'echiu-lang';
const detect = (): Lang => {
  const saved = localStorage.getItem(KEY);
  if (saved === 'vi' || saved === 'en') return saved;
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language || ''];
  return langs.some((l) => l.toLowerCase().startsWith('vi')) ? 'vi' : 'en';
};

let lang: Lang = detect();

export const getLang = () => lang;

export function setLang(l: Lang) {
  lang = l;
  localStorage.setItem(KEY, l);
  applyDocLang();
}

/** Chọn câu theo ngôn ngữ đang dùng */
export const L = (vi: string, en: string) => (lang === 'vi' ? vi : en);

export const appName = () => L('Chiếc Lưỡi Thần Kỳ', 'Magic Tongue');

export function applyDocLang() {
  document.documentElement.lang = lang;
  document.title = appName();
  const rotate = document.querySelector('#rotate p');
  if (rotate) rotate.textContent = L('Xoay ngang điện thoại để chơi nhé', 'Turn your phone sideways to play');
}

/** Chữ trong màn chơi (tên màn, biển gợi ý) viết bằng tiếng Việt → bản tiếng Anh */
const EN: Record<string, string> = {
  // tên màn
  'Làm quen': 'Getting Started',
  'Nhổ qua sông': 'Spit Across the River',
  'Đu hoa': 'Flower Swing',
  'Hang gai': 'Thorn Cave',
  'Về nhà': 'Home Sweet Home',
  // biển gợi ý
  'Nút ◀ ▶ để đi, nút NHẢY để nhảy': 'Use ◀ ▶ to move and JUMP to jump',
  'Nhảy qua nước nhé, ếch không biết bơi': "Jump over the water — these frogs can't swim!",
  'Cao quá? Một bạn đứng yên, bạn kia nhảy lên ĐẦU rồi nhảy tiếp':
    'Too high? One of you stands still, the other jumps onto their HEAD and jumps again',
  'Giữ nút LƯỠI, kéo để ngắm vào người ấy, thả ra để nuốt': 'Hold TONGUE, drag to aim at your partner, release to swallow',
  'Bấm LƯỠI lần nữa để nhổ ra. Lè lưỡi vào bông hoa để đu qua sông':
    'Tap TONGUE again to spit them out. Stick your tongue on a flower to swing across',
  'Cả hai cùng vào bông sen để qua màn': 'Both of you reach the lotus to clear the level',
  'Sông rộng quá, nhảy không tới': 'The river is too wide to jump',
  'Nuốt người ấy, ngắm chéo lên rồi nhổ sang bờ bên kia': 'Swallow your partner, aim up diagonally and spit them to the other bank',
  'Đứng lên nút gỗ để bắc cầu': 'Stand on the wooden button to raise a bridge',
  'Tường 4 ô: nhổ người ấy lên trước, rồi người ấy kéo bạn lên': 'Tall wall: spit your partner up first, then they pull you up',
  'Lè lưỡi vào bông hoa để đu qua bãi gai': 'Stick your tongue on the flower to swing over the thorns',
  'Một bạn giữ nút, bạn kia qua cổng': 'One holds the button, the other goes through the gate',
  'Rồi giữ nút bên này cho người ấy qua': 'Then hold this button so your partner can pass',
  'Nhảy lên rồi lè lưỡi vào hoa, treo xong bấm NHẢY': 'Jump, tongue the flower, then press JUMP to let go',
  'Trần có gai! Chạm nhanh nút NHẢY để nhảy thấp': 'Spiky ceiling! Tap JUMP quickly for a small hop',
  'Nhổ người ấy lên bục, đứng lên nút để bắc cầu': 'Spit your partner onto the ledge, then stand on the button to raise the bridge',
  'Đứng lên nút này để bắc cầu cho người ấy': 'Stand on this button to raise a bridge for your partner',
  'Một bạn giữ nút, bạn kia qua cổng rồi lè lưỡi kéo người ấy qua thật nhanh':
    'One holds the button, the other goes through, then quickly pulls the partner across with the tongue',
  'Tường cao: đứng lên đầu nhau nhé': "High wall: stand on each other's heads",
  'Chặng cuối rồi, cố lên hai bạn ơi': 'Final stretch — you two can do it!',
  'Nhổ người ấy qua sông, đứng lên nút để bắc cầu': 'Spit your partner across the river, then stand on the button to raise the bridge',
  'Đu hoa qua bãi gai': 'Swing on the flowers over the thorns',
  'Giữ nút cho nhau qua cổng': 'Hold the button for each other to get through the gate',
  'Nhà của hai bạn đây rồi': "Here's your home!",
};

/** Dịch chữ viết sẵn bằng tiếng Việt (tên màn, biển) */
export const tr = (vi: string) => (lang === 'vi' ? vi : EN[vi] ?? vi);

export const hasTranslation = (vi: string) => vi in EN;
```

## src/main.ts

```ts
import './style.css';
import { firebaseConfigFromEnv, type Store } from './net/store';
import { createLocalStore } from './net/localStore';
import { Room, RoomError, type Meta } from './net/room';
import { Game } from './game/game';
import { Input } from './game/input';
import { audio } from './game/audio';
import { loadSprites, SKIN_URLS } from './game/sprites';
import { LEVELS } from './game/levels';
import { SKINS, THEMES, MAX_LIVES } from './game/constants';
import { initNative, isNative, platform, shareRoom, onBackButton, exitApp } from './native';
import { L, tr, appName, getLang, setLang, applyDocLang } from './i18n';

/** Chỉ Android cho app tự thoát (iOS: Apple không cho, người dùng vuốt lên để đóng) */
const canQuit = isNative && platform === 'android';

const ui = document.getElementById('ui')!;
const canvas = document.getElementById('game') as HTMLCanvasElement;
let store: Store;
let room: Room | null = null;
let game: Game | null = null;
let input: Input | null = null;
let unsubRoom: (() => void) | null = null;
let selectedLevel = 0;
let clearTimer = 0;
let lastPhaseKey = '';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => ui.querySelector<T>(sel)!;

const getName = () => localStorage.getItem('echiu-name') || '';
const unlocked = () => Math.min(LEVELS.length - 1, Number(localStorage.getItem('echiu-unlocked') || 0));
const unlock = (lvl: number) => {
  if (lvl > unlocked()) localStorage.setItem('echiu-unlocked', String(Math.min(LEVELS.length - 1, lvl)));
};

const skinName = (i: number) => {
  const s = SKINS[i] ?? SKINS[0];
  return L(s.name, s.en);
};

function toast(msg: string) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  ui.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

// ======================= Khởi động =======================
async function boot() {
  ui.innerHTML = `<div class="screen"><div class="card"><div class="logo"><div class="heart">💚</div></div><p>${L('Đang tải...', 'Loading...')}</p></div></div>`;
  applyDocLang();
  initNative();
  onBackButton(handleBack);
  window.addEventListener('pointerdown', () => audio.unlock(), { capture: true });
  window.addEventListener('keydown', () => audio.unlock(), { capture: true });
  await loadSprites();
  // bản dev: thêm ?local để thử 2 tab không cần Firebase
  const forceLocal = import.meta.env.DEV && new URLSearchParams(location.search).has('local');
  const cfg = forceLocal ? null : firebaseConfigFromEnv();
  if (cfg) {
    try {
      const { createFirebaseStore } = await import('./net/firebaseStore');
      store = await createFirebaseStore(cfg);
    } catch (e) {
      console.error(e);
      ui.innerHTML = `<div class="screen"><div class="card"><h2>${L('Không kết nối được máy chủ 😢', 'Could not connect to the server 😢')}</h2>
        <p class="note">${esc(String((e as Error)?.message || e))}</p>
        <button class="btn" onclick="location.reload()">${L('Thử lại', 'Try again')}</button></div></div>`;
      return;
    }
  } else {
    store = createLocalStore();
  }
  window.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize);
  resize();

  // Tự vào lại phòng khi tải lại trang
  const params = new URLSearchParams(location.search);
  const urlRoom = params.get('room');
  const last = sessionStorage.getItem('echiu-room');
  if (last && getName() && (!urlRoom || urlRoom.toUpperCase() === last)) {
    try {
      await enterRoom(await Room.join(store, last, getName()));
      return;
    } catch {
      sessionStorage.removeItem('echiu-room');
    }
  }
  showHome(urlRoom || '');
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const w = window.innerWidth,
    h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
}

// ======================= Trang chủ =======================
function showHome(prefillCode = '', error = '') {
  document.body.classList.remove('in-game');
  const local = store.kind === 'local';
  ui.innerHTML = `
  <div class="screen"><div class="card lobby">
    <div class="col">
    <div class="logo"><img src="${SKIN_URLS[0]}" alt=""><div class="heart">💗</div><img src="${SKIN_URLS[1]}" alt="" style="transform:scaleX(-1)"></div>
    <h1>${appName()}</h1>
    <p class="sub">${L('Lè lưỡi, nuốt nhau, nhổ nhau về tới đích 💕', 'Stick out your tongue, swallow and spit each other to the finish 💕')}</p>
    ${isNative ? '' : `<p class="note">${L('Chơi tốt nhất trên điện thoại xoay ngang. Máy tính: ← → / A D để đi, Space để nhảy, giữ chuột để ngắm lưỡi.', 'Best on a phone held sideways. Computer: ← → / A D to move, Space to jump, hold the mouse to aim the tongue.')}</p>`}
    </div>
    <div class="col">
    ${
      local
        ? `<div class="banner">${L('⚠️ Chưa cấu hình Firebase — đang ở <b>chế độ thử</b>: mở 2 tab trên cùng trình duyệt để chơi với nhau.', '⚠️ Firebase is not set up — <b>test mode</b>: open 2 tabs in the same browser to play together.')}</div>`
        : ''
    }
    <label class="field" for="name">${L('Tên của bạn', 'Your name')}</label>
    <input id="name" class="text" maxlength="16" placeholder="${L('VD: Bé Ếch', 'e.g. Froggy')}" value="${esc(getName())}" autocomplete="nickname">
    <button class="btn" id="create">🏠 ${L('Tạo phòng mới', 'Create a room')}</button>
    <div class="row" style="margin-top:4px">
      <input id="code" class="text code" maxlength="4" placeholder="${L('MÃ', 'CODE')}" value="${esc(prefillCode.toUpperCase())}" autocomplete="off" style="margin-top:12px">
      <button class="btn green" id="join">${L('Vào phòng', 'Join')}</button>
    </div>
    <p class="error" id="err">${esc(error)}</p>
    </div>
  </div>${canQuit ? `<button class="corner-quit" id="quit">✖️ ${L('Thoát', 'Quit')}</button>` : ''}
  <div class="lang-pick">${(['vi', 'en'] as const)
    .map((l) => `<button data-lang="${l}" class="${getLang() === l ? 'sel' : ''}">${l === 'vi' ? '🇻🇳 VI' : '🇬🇧 EN'}</button>`)
    .join('')}</div></div>`;
  ui.querySelector<HTMLButtonElement>('#quit')?.addEventListener('click', confirmQuit);
  ui.querySelectorAll<HTMLButtonElement>('.lang-pick button').forEach((b) => {
    b.onclick = () => {
      const keepName = ui.querySelector<HTMLInputElement>('#name')?.value ?? '';
      const keepCode = ui.querySelector<HTMLInputElement>('#code')?.value ?? prefillCode;
      setLang(b.dataset.lang as 'vi' | 'en');
      if (keepName.trim()) localStorage.setItem('echiu-name', keepName.trim());
      showHome(keepCode);
    };
  });
  const nameEl = $<HTMLInputElement>('#name');
  const codeEl = $<HTMLInputElement>('#code');
  const err = $('#err');
  const needName = () => {
    const n = nameEl.value.trim();
    if (!n) {
      err.textContent = L('Nhập tên trước nhé', 'Enter your name first');
      nameEl.focus();
      return null;
    }
    localStorage.setItem('echiu-name', n);
    return n;
  };
  const busy = (b: boolean) => ui.querySelectorAll<HTMLButtonElement>('button').forEach((x) => (x.disabled = b));
  $('#create').onclick = async () => {
    const n = needName();
    if (!n) return;
    busy(true);
    try {
      await enterRoom(await Room.create(store, n));
    } catch (e) {
      err.textContent = e instanceof RoomError ? e.message : L('Lỗi kết nối, thử lại nhé', 'Connection error, please try again');
      console.error(e);
      busy(false);
    }
  };
  const join = async () => {
    const n = needName();
    if (!n) return;
    busy(true);
    try {
      await enterRoom(await Room.join(store, codeEl.value, n));
    } catch (e) {
      err.textContent = e instanceof RoomError ? e.message : L('Lỗi kết nối, thử lại nhé', 'Connection error, please try again');
      console.error(e);
      busy(false);
    }
  };
  $('#join').onclick = join;
  codeEl.onkeydown = (e) => {
    if (e.key === 'Enter') join();
  };
  codeEl.oninput = () => (codeEl.value = codeEl.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
}

// ======================= Phòng =======================
async function enterRoom(r: Room) {
  room = r;
  sessionStorage.setItem('echiu-room', r.code);
  if (!isNative) {
    const url = new URL(location.href);
    url.searchParams.set('room', r.code);
    history.replaceState(null, '', url);
  }
  selectedLevel = Math.min(unlocked(), LEVELS.length - 1);
  lastPhaseKey = '';
  unsubRoom = r.onChange(onRoomChange);
  onRoomChange();
}

async function leaveRoom() {
  stopGame();
  unsubRoom?.();
  unsubRoom = null;
  const r = room;
  room = null;
  sessionStorage.removeItem('echiu-room');
  const url = new URL(location.href);
  url.searchParams.delete('room');
  history.replaceState(null, '', url);
  await r?.leave();
  showHome();
}

function onRoomChange() {
  const r = room;
  if (!r) return;
  const m = r.meta;
  if (!m) return;
  if (m.phase === 'lobby') {
    stopGame();
    showLobby(r, m);
    return;
  }
  // đang chơi
  const names: [string, string] = [r.players[0]?.name || L('Ếch 1', 'Frog 1'), r.players[1]?.name || L('Ếch 2', 'Frog 2')];
  if (!game) startGame(r, m, names);
  const g = game!;
  g.skins = m.skins;
  g.theme = m.theme ?? 0;
  g.names = names;
  if (g.seq !== m.seq) g.load(m.level, m.seq);
  g.setPhase(m.phase === 'play' ? 'play' : m.phase === 'clear' ? 'clear' : m.phase === 'lose' ? 'lose' : 'end');
  renderLives(m.lives ?? MAX_LIVES);
  $('#lvl-name').textContent = `${m.level + 1}. ${tr(LEVELS[m.level].name)}`;

  const key = `${m.phase}:${m.seq}`;
  if (key !== lastPhaseKey) {
    lastPhaseKey = key;
    renderPhaseOverlay(r, m);
  }
  const partner = r.partner;
  const off = $('#offline');
  if (off) off.style.display = !partner || !partner.online ? 'flex' : 'none';
}

// ======================= Sảnh chờ =======================
function showLobby(r: Room, m: Meta) {
  document.body.classList.remove('in-game');
  const me = r.slot;
  const both = r.players[0]?.online && r.players[1]?.online;
  const slotCard = (s: 0 | 1) => {
    const p = r.players[s];
    const on = !!p?.online;
    const skin = m.skins[s];
    return `<div class="player ${on ? '' : 'empty'}">
      <div class="dot ${on ? 'on' : ''}"></div>
      <img src="${SKIN_URLS[skin]}" alt="" ${s === 1 ? 'style="transform:scaleX(-1)"' : ''}>
      <div class="pname">${on ? esc(p!.name) : L('Đang chờ...', 'Waiting...')}</div>
      <div class="ptag">${s === me ? L('Bạn', 'You') : L('Người ấy', 'Partner')} · ${skinName(skin)}</div>
    </div>`;
  };
  const maxLv = Math.max(unlocked(), m.level);
  const levelBtns = LEVELS.map(
    (_, i) => `<button data-lv="${i}" class="${i === selectedLevel ? 'sel' : ''}" ${i > maxLv || !r.isHost ? 'disabled' : ''}>${i + 1}</button>`,
  ).join('');
  ui.innerHTML = `
  <div class="screen"><div class="card lobby">
    <div class="col">
      <p style="margin:0;font-weight:700">${L('Mã phòng', 'Room code')}</p>
      <div class="room-code">${r.code}</div>
      <button class="btn small light" id="share">📨 ${L('Gửi link cho người ấy', 'Send link to your partner')}</button>
      <div class="players">${slotCard(0)}${slotCard(1)}</div>
      <div class="skin-pick" aria-label="${L('Chọn nhân vật', 'Choose character')}">${SKINS.map(
        (_, i) => {
          const taken = m.skins[1 - me] === i;
          return `<button data-skin="${i}" class="${m.skins[me] === i ? 'sel' : taken ? 'taken' : ''}" ${taken ? 'disabled' : ''} title="${skinName(i)}${taken ? ' · ' + L('Người ấy đã chọn', 'Taken by partner') : ''}"><img src="${SKIN_URLS[i]}" alt="${skinName(i)}">${taken ? '<span class="lock">🔒</span>' : ''}</button>`;
        },
      ).join('')}</div>
    </div>
    <div class="col">
      <p style="margin:0;font-weight:700">${L('Chọn màn', 'Choose level')}</p>
      <div class="levels">${levelBtns}</div>
      <div class="level-name">${L('Màn', 'Level')} ${selectedLevel + 1}: ${esc(tr(LEVELS[selectedLevel].name))}</div>
      <div class="theme-pick">${THEMES.map(
        (t, i) => `<button data-theme="${i}" class="${(m.theme ?? 0) === i ? 'sel' : ''}" ${r.isHost ? '' : 'disabled'}>${t.icon} ${L(t.name, t.en)}</button>`,
      ).join('')}</div>
      ${
        r.isHost
          ? `<button class="btn green" id="start" ${both ? '' : 'disabled'}>${both ? L('▶ Bắt đầu chơi', '▶ Start') : L('Chờ người ấy vào phòng...', 'Waiting for your partner...')}</button>`
          : `<p class="note" style="font-weight:700">${L('Chờ chủ phòng bấm bắt đầu...', 'Waiting for the host to start...')}</p>`
      }
      <button class="btn small light" id="leave">${L('Rời phòng', 'Leave room')}</button>
    </div>
  </div></div>`;
  $('#share').onclick = async () => {
    if ((await shareRoom(r.code)) === 'copied') toast(L('Đã sao chép link!', 'Link copied!'));
  };
  ui.querySelectorAll<HTMLButtonElement>('.skin-pick button').forEach((b) => {
    b.onclick = async () => {
      if (b.disabled || b.classList.contains('sel')) return;
      if (!(await r.setSkin(Number(b.dataset.skin)))) toast(L('Người ấy đã chọn nhân vật này rồi', 'Your partner already picked this one'));
    };
  });
  ui.querySelectorAll<HTMLButtonElement>('.theme-pick button').forEach((b) => {
    b.onclick = () => r.setMeta({ theme: Number(b.dataset.theme) });
  });
  ui.querySelectorAll<HTMLButtonElement>('.levels button').forEach((b) => {
    b.onclick = () => {
      selectedLevel = Number(b.dataset.lv);
      showLobby(r, m);
    };
  });
  const start = ui.querySelector<HTMLButtonElement>('#start');
  if (start)
    start.onclick = () => {
      goFullscreen();
      r.goLevel(selectedLevel, 'play');
    };
  $('#leave').onclick = leaveRoom;
}

function goFullscreen() {
  const el = document.documentElement as any;
  if (isNative || !matchMedia('(pointer: coarse)').matches) return;
  const p = el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.();
  Promise.resolve(p)
    .then(() => (screen.orientation as any)?.lock?.('landscape'))
    .catch(() => {});
}

// ======================= Trong game =======================
function startGame(r: Room, m: Meta, names: [string, string]) {
  document.body.classList.add('in-game');
  if (new URLSearchParams(location.search).has('touch')) document.body.classList.add('show-touch');
  ui.innerHTML = `
  <div class="hud">
    <div class="pill" id="lvl-name"></div>
    <div class="pill">🪰 <span id="flies">0/0</span></div>
    <div class="pill lives" id="lives" aria-label="${L('Số mạng', 'Lives')}"></div>
    <div class="spacer"></div>
    <div class="ping" id="ping"></div>
    <button class="icon-btn" id="emote-btn" aria-label="${L('Biểu cảm', 'Emotes')}">💕</button>
    <button class="icon-btn" id="pause-btn" aria-label="${L('Tạm dừng', 'Pause')}">⏸</button>
  </div>
  <div class="tip hide" id="tip"></div>
  <div class="emote-bar hide" id="emotes">
    ${['❤️', '😘', '😆', '😤', '🆘'].map((e) => `<button class="icon-btn" data-e="${e}">${e}</button>`).join('')}
  </div>
  <div class="controls">
    <div id="pad-move"><div class="arrow l">◀</div><div class="arrow r">▶</div></div>
    <div class="act" id="btn-tongue"><div id="tongue-knob">👅<span>${L('LƯỠI', 'TONGUE')}</span></div></div>
    <div class="act" id="btn-jump">⤒<span>${L('NHẢY', 'JUMP')}</span></div>
  </div>
  <div id="phase-overlay"></div>
  <div class="overlay" id="offline" style="display:none"><div class="card">
    <div class="big-emoji">📡</div><h2>${L('Người ấy mất kết nối', 'Your partner disconnected')}</h2>
    <p class="note">${L('Đang chờ người ấy quay lại phòng', 'Waiting for your partner to return to room')} <b>${r.code}</b>...</p>
    <button class="btn small light" id="off-leave">${L('Rời phòng', 'Leave room')}</button>
  </div></div>
  <div id="pause-overlay"></div>`;

  input = new Input();
  input.attach(ui, canvas);
  let tipText: string | null = null;
  let bellyText: string | null = null;
  const tipEl = $('#tip');
  const showTip = () => {
    const t = bellyText || tipText;
    tipEl.classList.toggle('hide', !t);
    tipEl.classList.toggle('belly', !!bellyText);
    if (t) tipEl.textContent = t;
  };
  game = new Game(
    canvas,
    r,
    input,
    {
      setTip: (t) => {
        tipText = t ? tr(t) : null;
        showTip();
      },
      setInBelly: (t) => {
        bellyText = t;
        showTip();
      },
      setFlies: (a, b) => ($('#flies').textContent = `${a}/${b}`),
      setPing: (ms) => ($('#ping').textContent = ms === null ? '' : `${ms}ms`),
      onExitReady: () => onExitReady(),
      onDie: () => {
        const rr = room;
        if (rr?.meta) rr.loseLife(rr.meta.seq);
      },
    },
    m.skins,
    names,
    m.theme ?? 0,
  );
  game.start();
  if (import.meta.env.DEV) (window as any).__game = game;

  const emotes = $('#emotes');
  $('#emote-btn').onclick = () => emotes.classList.toggle('hide');
  emotes.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
    b.onclick = () => {
      game?.emote(b.dataset.e!);
      emotes.classList.add('hide');
    };
  });
  $('#pause-btn').onclick = showPause;
  $('#off-leave').onclick = leaveRoom;
}

function stopGame() {
  clearTimeout(clearTimer);
  game?.destroy();
  game = null;
  input?.detach();
  input = null;
  shownLives = -1;
  document.body.classList.remove('in-game');
}

/** Chủ phòng: cả hai đã vào đích */
async function onExitReady() {
  const r = room;
  if (!r || !r.meta || !r.isHost) return;
  const m = r.meta;
  await r.store.transaction(`rooms/${r.code}/meta`, (cur: Meta | null) => {
    if (!cur || cur.seq !== m.seq || cur.phase !== 'play') return undefined;
    return { ...cur, phase: 'clear' };
  });
  clearTimeout(clearTimer);
  clearTimer = window.setTimeout(() => {
    if (!room || !room.meta || room.meta.seq !== m.seq) return;
    if (m.level + 1 < LEVELS.length) room.goLevel(m.level + 1, 'play', m.seq);
    else room.setMeta({ phase: 'end' });
  }, 3000);
}

/** Thanh mạng: tim đỏ = còn, tim trắng = đã mất; rung lên khi vừa mất mạng */
let shownLives = -1;
function renderLives(n: number) {
  const el = ui.querySelector<HTMLElement>('#lives');
  if (!el) return;
  if (n === shownLives && el.childElementCount) return;
  const lost = shownLives > n && shownLives !== -1;
  shownLives = n;
  el.innerHTML = Array.from({ length: MAX_LIVES }, (_, i) => `<span class="${i < n ? '' : 'gone'}">${i < n ? '❤️' : '🤍'}</span>`).join('');
  if (lost) {
    el.classList.remove('hit');
    void el.offsetWidth;
    el.classList.add('hit');
  }
}

function renderPhaseOverlay(r: Room, m: Meta) {
  const el = $('#phase-overlay');
  if (!el) return;
  if (m.phase === 'play') {
    el.innerHTML = '';
    return;
  }
  const flies = $('#flies').textContent;
  if (m.phase === 'clear') {
    unlock(m.level + 1);
    el.innerHTML = `<div class="overlay clear"><div class="card">
      <div class="big-emoji">🎉</div><h2>${L(`Qua màn ${m.level + 1}!`, `Level ${m.level + 1} cleared!`)}</h2>
      <p style="margin:0;font-weight:700">🪰 ${L('Ruồi', 'Flies')}: ${flies}</p>
      <p class="note">${m.level + 1 < LEVELS.length ? L('Chuẩn bị sang màn tiếp theo...', 'Get ready for the next level...') : L('Sắp về tới nhà rồi...', 'Almost home...')}</p>
      <div class="progress"><div></div></div>
    </div></div>`;
    return;
  }
  if (m.phase === 'lose') {
    el.innerHTML = `<div class="overlay"><div class="card">
      <div class="big-emoji">💔</div><h2>${L('Hết mạng rồi!', 'Out of lives!')}</h2>
      <p class="sub" style="margin-top:0">${L(`Hai bạn đã dùng hết ${MAX_LIVES} mạng ở màn ${m.level + 1}. Thử lại nhé!`, `You two used all ${MAX_LIVES} lives on level ${m.level + 1}. Try again!`)}</p>
      ${
        r.isHost
          ? `<button class="btn green" id="lose-retry">🔁 ${L('Chơi lại màn này', 'Retry this level')}</button><button class="btn small light" id="lose-lobby">🏠 ${L('Về sảnh chọn màn', 'Back to lobby')}</button>`
          : `<p class="note">${L('Chờ chủ phòng chọn chơi lại...', 'Waiting for the host...')}</p>`
      }
      <button class="btn small light" id="lose-leave">🚪 ${L('Rời phòng', 'Leave room')}</button>
    </div></div>`;
    const retry = el.querySelector<HTMLButtonElement>('#lose-retry');
    if (retry) retry.onclick = () => r.goLevel(m.level, 'play');
    const lobby = el.querySelector<HTMLButtonElement>('#lose-lobby');
    if (lobby) lobby.onclick = () => r.setMeta({ phase: 'lobby' });
    el.querySelector<HTMLButtonElement>('#lose-leave')!.onclick = leaveRoom;
    audio.play('die');
    return;
  }
  if (m.phase === 'end') {
    unlock(LEVELS.length - 1);
    el.innerHTML = `<div class="overlay clear"><div class="card">
      <div class="logo"><img src="${SKIN_URLS[m.skins[0]]}" alt=""><div class="heart">💗</div><img src="${SKIN_URLS[m.skins[1]]}" alt="" style="transform:scaleX(-1)"></div>
      <h2>${L('Hai bạn đã về tới nhà!', 'You made it home together!')}</h2>
      <p class="sub">${L('Cảm ơn vì đã lè lưỡi kéo nhau đi hết chặng đường 💕', 'Thanks for tongue-pulling each other all the way 💕')}</p>
      ${
        r.isHost
          ? `<button class="btn green" id="again">${L('Chơi lại từ đầu', 'Play again from the start')}</button><button class="btn small light" id="lobby">${L('Về sảnh chọn màn', 'Back to lobby')}</button>`
          : `<p class="note">${L('Chờ chủ phòng chọn chơi tiếp...', 'Waiting for the host...')}</p>`
      }
      <button class="btn small light" id="end-leave">${L('Rời phòng', 'Leave room')}</button>
    </div></div>`;
    const again = el.querySelector<HTMLButtonElement>('#again');
    if (again) again.onclick = () => r.goLevel(0, 'play');
    const lobby = el.querySelector<HTMLButtonElement>('#lobby');
    if (lobby) lobby.onclick = () => r.setMeta({ phase: 'lobby' });
    el.querySelector<HTMLButtonElement>('#end-leave')!.onclick = leaveRoom;
  }
}

function showPause() {
  const r = room;
  if (!r || !r.meta) return;
  const el = $('#pause-overlay');
  el.innerHTML = `<div class="overlay"><div class="card pause-card">
    <h2>${L('Tạm nghỉ', 'Paused')}</h2>
    <p class="note" style="margin-top:0">${L('Phòng', 'Room')} <b>${r.code}</b> · ${L('Game vẫn chạy bên người ấy', 'The game keeps running for your partner')}</p>
    <button class="btn green" id="p-resume">▶ ${L('Chơi tiếp', 'Resume')}</button>
    <div class="pause-grid">
    <button class="btn small light" id="p-respawn">📍 ${L('Về điểm hồi sinh', 'Back to checkpoint')}</button>
    <button class="btn small light" id="p-restart">🔁 ${L('Chơi lại màn (cả hai)', 'Restart level (both)')}</button>
    <button class="btn small light" id="p-lobby">🏠 ${L('Về sảnh chọn màn', 'Back to lobby')}</button>
    <button class="btn small light" id="p-sound">${audio.muted ? L('🔇 Bật âm thanh', '🔇 Sound on') : L('🔊 Tắt âm thanh', '🔊 Sound off')}</button>
    <button class="btn small light" id="p-leave">🚪 ${L('Rời phòng', 'Leave room')}</button>
    ${canQuit ? `<button class="btn small light" id="p-quit">✖️ ${L('Thoát game', 'Quit game')}</button>` : ''}
    </div>
  </div></div>`;
  el.querySelector<HTMLButtonElement>('#p-quit')?.addEventListener('click', () => {
    el.innerHTML = '';
    confirmQuit();
  });
  const close = () => (el.innerHTML = '');
  el.querySelector<HTMLButtonElement>('#p-resume')!.onclick = close;
  el.querySelector<HTMLButtonElement>('#p-respawn')!.onclick = () => {
    game?.selfRespawn();
    close();
  };
  el.querySelector<HTMLButtonElement>('#p-restart')!.onclick = () => {
    if (r.meta) r.goLevel(r.meta.level, 'play');
    close();
  };
  el.querySelector<HTMLButtonElement>('#p-lobby')!.onclick = () => {
    r.setMeta({ phase: 'lobby' });
    close();
  };
  el.querySelector<HTMLButtonElement>('#p-sound')!.onclick = () => {
    audio.setMuted(!audio.muted);
    showPause();
  };
  el.querySelector<HTMLButtonElement>('#p-leave')!.onclick = leaveRoom;
}

/** Hỏi lại trước khi thoát app (đang trong phòng thì rời phòng trước để người ấy biết) */
function confirmQuit() {
  if (!canQuit || ui.querySelector('.quit-confirm')) return;
  const el = document.createElement('div');
  el.className = 'overlay quit-confirm';
  el.innerHTML = `<div class="card">
    <div class="big-emoji">🐸</div>
    <h2>${L('Thoát game?', 'Quit the game?')}</h2>
    ${room ? `<p class="note" style="margin-top:0">${L(`Bạn sẽ rời phòng <b>${room.code}</b>, người ấy sẽ thấy bạn mất kết nối.`, `You will leave room <b>${room.code}</b> and your partner will see you disconnected.`)}</p>` : ''}
    <button class="btn" id="q-yes">✖️ ${L('Thoát', 'Quit')}</button>
    <button class="btn small light" id="q-no">${L('Ở lại chơi tiếp', 'Keep playing')}</button>
  </div>`;
  ui.appendChild(el);
  el.querySelector<HTMLButtonElement>('#q-no')!.onclick = () => el.remove();
  el.querySelector<HTMLButtonElement>('#q-yes')!.onclick = async () => {
    el.remove();
    if (room) await leaveRoom().catch(() => {});
    exitApp();
  };
}

/** Nút Back Android: đóng lớp phủ → tạm dừng → rời phòng → hỏi thoát app */
function handleBack() {
  const q = ui.querySelector('.quit-confirm');
  if (q) {
    q.remove();
    return;
  }
  const pause = ui.querySelector('#pause-overlay');
  if (pause && pause.innerHTML) {
    pause.innerHTML = '';
    return;
  }
  if (game) {
    showPause();
    return;
  }
  if (room) {
    leaveRoom();
    return;
  }
  confirmQuit();
}

boot();
```

## src/native.ts

```ts
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Share } from '@capacitor/share';
import { App } from '@capacitor/app';
import { StatusBar } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { FirebaseCrashlytics } from '@capacitor-firebase/crashlytics';
import { L, appName } from './i18n';

/** Đang chạy trong app iOS/Android (Capacitor) hay trên trình duyệt */
export const isNative = Capacitor.isNativePlatform();
export const platform = Capacitor.getPlatform();

/** Bản web để người chưa cài app vẫn vào chơi được qua link */
export const WEB_URL = 'https://echgame-2e791.web.app';

export function initNative() {
  if (!isNative) return;
  document.body.classList.add('native', `native-${platform}`);
  StatusBar.hide().catch(() => {});
  SplashScreen.hide().catch(() => {});
  reportJsErrors();
}

/** Tách stack của lỗi JS thành từng dòng cho Crashlytics (hiểu cả kiểu Safari "fn@url:1:2" lẫn Chrome "at fn (url:1:2)") */
function frames(stack?: string) {
  if (!stack) return undefined;
  const out: { functionName?: string; fileName?: string; lineNumber?: number }[] = [];
  for (const line of stack.split('\n').slice(0, 20)) {
    const m = line.match(/^\s*(?:at\s+)?(?:(.*?)\s*[@(])?\s*(\S+?):(\d+)(?::\d+)?\)?\s*$/);
    if (m) out.push({ functionName: m[1] || '?', fileName: m[2].replace(/^.*\//, ''), lineNumber: Number(m[3]) });
  }
  return out.length ? out : undefined;
}

let reported = 0;
/** Lỗi JS không làm app tắt nhưng có thể làm game đứng: gửi lên Crashlytics để xem được (tối đa 20 lỗi mỗi lần mở) */
function reportJsErrors() {
  const send = (err: unknown, where: string) => {
    if (reported++ >= 20) return;
    const e = err instanceof Error ? err : new Error(String(err));
    FirebaseCrashlytics.recordException({
      message: `[JS ${where}] ${e.name}: ${e.message}`,
      stacktrace: frames(e.stack),
    }).catch(() => {});
  };
  window.addEventListener('error', (ev) => send(ev.error ?? `${ev.message} @${ev.filename}:${ev.lineno}`, 'error'));
  window.addEventListener('unhandledrejection', (ev) => send(ev.reason, 'promise'));
}

export function haptic(strength: 'light' | 'medium' | 'heavy' = 'light') {
  if (isNative) {
    const style = strength === 'heavy' ? ImpactStyle.Heavy : strength === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light;
    Haptics.impact({ style }).catch(() => {});
  } else {
    navigator.vibrate?.(strength === 'heavy' ? 60 : strength === 'medium' ? 30 : 15);
  }
}

export function roomLink(code: string) {
  if (isNative || location.hostname === 'localhost') return `${WEB_URL}/?room=${code}`;
  const url = new URL(location.href);
  url.search = `?room=${code}`;
  return url.toString();
}

/** Chia sẻ mã phòng. Trả về true nếu đã chia sẻ / sao chép được. */
export async function shareRoom(code: string): Promise<'shared' | 'copied' | 'cancel'> {
  const url = roomLink(code);
  const name = appName();
  const text = L(
    `Vào chơi ${name} với mình nhé 💚\nMở app ${name} → Vào phòng → nhập mã: ${code}\nHoặc chơi ngay trên web:`,
    `Come play ${name} with me 💚\nOpen ${name} → Join → enter code: ${code}\nOr play right away on the web:`,
  );
  try {
    if (isNative) {
      await Share.share({ title: name, text, url, dialogTitle: L('Gửi cho người ấy', 'Send to your partner') });
      return 'shared';
    }
    if (navigator.share) {
      await navigator.share({ title: name, text, url });
      return 'shared';
    }
    await navigator.clipboard.writeText(`${text}\n${url}`);
    return 'copied';
  } catch {
    return 'cancel';
  }
}

/** Nút Back của Android */
export function onBackButton(cb: () => void) {
  if (platform !== 'android') return;
  App.addListener('backButton', cb);
}

export function exitApp() {
  if (platform === 'android') App.exitApp();
}
```

## src/net/firebaseStore.ts

```ts
import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, indexedDBLocalPersistence, signInAnonymously } from 'firebase/auth';
import { Capacitor } from '@capacitor/core';
import {
  getDatabase,
  ref,
  get,
  set,
  update,
  remove,
  push,
  onValue,
  onChildAdded,
  runTransaction,
  onDisconnect,
} from 'firebase/database';
import type { Store, Unsub } from './store';

export async function createFirebaseStore(cfg: Record<string, string>): Promise<Store> {
  const app = initializeApp(cfg);
  // Trong app (WebView) không dùng được popup/iframe đăng nhập → khởi tạo tối giản
  const auth = Capacitor.isNativePlatform() ? initializeAuth(app, { persistence: indexedDBLocalPersistence }) : getAuth(app);
  await auth.authStateReady();
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  const db = getDatabase(app);
  const r = (p: string) => ref(db, p);

  return {
    kind: 'firebase',
    uid: user.uid,
    async get(path) {
      const snap = await get(r(path));
      return snap.exists() ? snap.val() : null;
    },
    set: (path, val) => set(r(path), val),
    update: (path, val) => update(r(path), val),
    remove: (path) => remove(r(path)),
    push(path, val) {
      push(r(path), val).catch((e) => console.warn('push failed', e));
    },
    onValue(path, cb): Unsub {
      return onValue(r(path), (s) => cb(s.exists() ? s.val() : null));
    },
    onChildAdded(path, cb): Unsub {
      return onChildAdded(r(path), (s) => cb(s.key!, s.val()));
    },
    async transaction(path, fn) {
      const res = await runTransaction(r(path), (cur) => fn(cur));
      return { committed: res.committed, value: res.snapshot.val() };
    },
    onDisconnectSet(path, val) {
      onDisconnect(r(path)).set(val);
    },
    cancelOnDisconnect(path) {
      onDisconnect(r(path)).cancel();
    },
    onConnection(cb) {
      return onValue(r('.info/connected'), (s) => cb(!!s.val()));
    },
  };
}
```

## src/net/localStore.ts

```ts
import type { Store, Unsub } from './store';

/**
 * Bản "giả Firebase" chạy giữa các tab cùng trình duyệt bằng BroadcastChannel.
 * Chỉ dùng để thử game khi chưa cấu hình Firebase (mở 2 tab cạnh nhau).
 */
type Msg =
  | { op: 'set'; path: string; val: any; from: string }
  | { op: 'hello'; from: string }
  | { op: 'snapshot'; tree: any; from: string };

const split = (p: string) => p.split('/').filter(Boolean);
const clone = (v: any) => (v === undefined || v === null ? null : JSON.parse(JSON.stringify(v)));

function getAt(tree: any, path: string) {
  let cur = tree;
  for (const k of split(path)) {
    if (cur == null || typeof cur !== 'object') return null;
    cur = cur[k];
  }
  return cur ?? null;
}

function setAt(tree: any, path: string, val: any) {
  const keys = split(path);
  let cur = tree;
  for (let i = 0; i < keys.length - 1; i++) {
    if (cur[keys[i]] == null || typeof cur[keys[i]] !== 'object') cur[keys[i]] = {};
    cur = cur[keys[i]];
  }
  const last = keys[keys.length - 1];
  if (val === null || val === undefined) delete cur[last];
  else cur[last] = clone(val);
}

let pushCounter = 0;
function pushKey() {
  pushCounter++;
  return Date.now().toString(36).padStart(9, '0') + pushCounter.toString(36).padStart(4, '0') + Math.random().toString(36).slice(2, 6);
}

export function createLocalStore(): Store {
  let uid = sessionStorage.getItem('echiu-local-uid');
  if (!uid) {
    uid = 'L' + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem('echiu-local-uid', uid);
  }
  const me = uid;
  const tree: any = {};
  const ch = new BroadcastChannel('echiu-local-db');
  const valueSubs = new Set<{ path: string; cb: (v: any) => void; last: string }>();
  const childSubs = new Set<{ path: string; cb: (k: string, v: any) => void; seen: Set<string> }>();
  const disconnectWrites = new Map<string, any>();

  const related = (a: string, b: string) => {
    const A = split(a).join('/');
    const B = split(b).join('/');
    return A === B || A.startsWith(B + '/') || B.startsWith(A + '/') || A === '' || B === '';
  };

  function notify(path: string) {
    for (const s of valueSubs) {
      if (!related(path, s.path)) continue;
      const v = getAt(tree, s.path);
      const json = JSON.stringify(v);
      if (json === s.last) continue;
      s.last = json;
      queueMicrotask(() => s.cb(clone(v)));
    }
    for (const s of childSubs) {
      if (!related(path, s.path)) continue;
      const obj = getAt(tree, s.path) || {};
      const keys = Object.keys(obj).sort();
      for (const k of keys) {
        if (s.seen.has(k)) continue;
        s.seen.add(k);
        const v = clone(obj[k]);
        queueMicrotask(() => s.cb(k, v));
      }
      for (const k of [...s.seen]) if (!(k in obj)) s.seen.delete(k);
    }
  }

  function applySet(path: string, val: any, broadcast: boolean) {
    setAt(tree, path, val);
    if (broadcast) ch.postMessage({ op: 'set', path, val: clone(val), from: me } satisfies Msg);
    notify(path);
  }

  ch.onmessage = (e: MessageEvent<Msg>) => {
    const m = e.data;
    if (m.from === me) return;
    if (m.op === 'set') applySet(m.path, m.val, false);
    else if (m.op === 'hello') ch.postMessage({ op: 'snapshot', tree: clone(tree), from: me } satisfies Msg);
    else if (m.op === 'snapshot') {
      // Hợp nhất: giữ dữ liệu của mình, thêm phần còn thiếu
      const merge = (dst: any, src: any) => {
        for (const k of Object.keys(src || {})) {
          if (dst[k] && typeof dst[k] === 'object' && typeof src[k] === 'object') merge(dst[k], src[k]);
          else if (!(k in dst)) dst[k] = src[k];
        }
      };
      merge(tree, m.tree);
      notify('');
    }
  };
  ch.postMessage({ op: 'hello', from: me } satisfies Msg);

  window.addEventListener('pagehide', () => {
    for (const [p, v] of disconnectWrites) applySet(p, v, true);
  });

  const store: Store = {
    kind: 'local',
    uid: me,
    async get(path) {
      await new Promise((r) => setTimeout(r, 30));
      return clone(getAt(tree, path));
    },
    async set(path, val) {
      applySet(path, val, true);
    },
    async update(path, val) {
      for (const [k, v] of Object.entries(val)) applySet(path + '/' + k, v, true);
    },
    async remove(path) {
      applySet(path, null, true);
    },
    push(path, val) {
      applySet(path + '/' + pushKey(), val, true);
    },
    onValue(path, cb): Unsub {
      const s = { path, cb, last: '\u0000' };
      valueSubs.add(s);
      notify(path);
      return () => valueSubs.delete(s);
    },
    onChildAdded(path, cb): Unsub {
      const s = { path, cb, seen: new Set<string>() };
      childSubs.add(s);
      notify(path);
      return () => childSubs.delete(s);
    },
    async transaction(path, fn) {
      await new Promise((r) => setTimeout(r, 30));
      const res = fn(clone(getAt(tree, path)));
      if (res === undefined) return { committed: false, value: getAt(tree, path) };
      applySet(path, res, true);
      return { committed: true, value: clone(res) };
    },
    onDisconnectSet(path, val) {
      disconnectWrites.set(path, val);
    },
    cancelOnDisconnect(path) {
      disconnectWrites.delete(path);
    },
    onConnection(cb) {
      queueMicrotask(() => cb(true));
      return () => {};
    },
  };
  return store;
}
```

## src/net/room.ts

```ts
import type { Store, Unsub } from './store';
import { MAX_LIVES } from '../game/constants';
import { L } from '../i18n';

export type Phase = 'lobby' | 'play' | 'clear' | 'end' | 'lose';

export interface Meta {
  phase: Phase;
  level: number;
  seq: number;
  skins: [number, number];
  /** nền: 0 thường, 1 Giáng sinh */
  theme?: number;
  /** mạng còn lại của màn đang chơi (chung cho cả hai) */
  lives?: number;
  created: number;
}

export interface PlayerInfo {
  uid: string;
  name: string;
  online: boolean;
}

/** Trạng thái ếch gửi qua mạng (gọn để tiết kiệm băng thông) */
export interface NetState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  f: number; // hướng mặt 1 | -1
  st: number; // FS
  ts: number; // TS
  ta: number; // góc lưỡi
  tl: number; // độ dài lưỡi
  h: number; // đang ngậm người ấy
  g: number; // chạm đất
  op?: number; // đang đứng trên đầu người ấy
  ox?: number; // lệch ngang so với ếch người ấy (khi op)
  s: number; // seq màn
  t: number; // giờ máy gửi (ms)
}

export type NetEvent =
  | { k: 'grab'; s: number }
  | { k: 'nograb'; s: number }
  | { k: 'spit'; s: number; x: number; y: number; vx: number; vy: number }
  | { k: 'escape'; s: number }
  | { k: 'drop'; s: number }
  | { k: 'fly'; s: number; i: number }
  | { k: 'cp'; s: number; i: number }
  | { k: 'emote'; s: number; e: string }
  | { k: 'ping'; s: number; t: number }
  | { k: 'pong'; s: number; t: number };

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const genCode = () => Array.from({ length: 4 }, () => CODE_CHARS[(Math.random() * CODE_CHARS.length) | 0]).join('');

export class RoomError extends Error {}

export class Room {
  meta: Meta | null = null;
  players: [PlayerInfo | null, PlayerInfo | null] = [null, null];
  private subs: Unsub[] = [];
  private listeners = new Set<() => void>();
  private base: string;

  private constructor(
    public store: Store,
    public code: string,
    public slot: 0 | 1,
  ) {
    this.base = `rooms/${code}`;
  }

  get partnerSlot(): 0 | 1 {
    return this.slot === 0 ? 1 : 0;
  }
  get isHost() {
    return this.slot === 0;
  }
  get partner() {
    return this.players[this.partnerSlot];
  }

  static async create(store: Store, name: string): Promise<Room> {
    for (let attempt = 0; attempt < 8; attempt++) {
      const code = genCode();
      const meta: Meta = { phase: 'lobby', level: 0, seq: 1, skins: [0, 1], created: Date.now() };
      const res = await store.transaction(`rooms/${code}/meta`, (cur) => {
        // Cho phép tái sử dụng mã phòng đã bỏ hơn 12 giờ
        if (cur && Date.now() - (cur.created || 0) < 12 * 3600e3) return undefined;
        return meta;
      });
      if (!res.committed) continue;
      await store.remove(`rooms/${code}/players`);
      await store.remove(`rooms/${code}/state`);
      await store.remove(`rooms/${code}/ev`);
      const room = new Room(store, code, 0);
      await room.claimSlot(name);
      room.attach();
      return room;
    }
    throw new RoomError(L('Không tạo được phòng, thử lại nhé', 'Could not create a room, please try again'));
  }

  static async join(store: Store, rawCode: string, name: string): Promise<Room> {
    const code = rawCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(code)) throw new RoomError(L('Mã phòng gồm 4 ký tự', 'The room code has 4 characters'));
    const meta = await store.get(`rooms/${code}/meta`);
    if (!meta) throw new RoomError(L('Không tìm thấy phòng ', 'Room not found: ') + code);
    const players = (await store.get(`rooms/${code}/players`)) || {};
    let slot: 0 | 1;
    if (players[0]?.uid === store.uid) slot = 0;
    else if (players[1]?.uid === store.uid) slot = 1;
    else if (!players[1] || !players[1].online) slot = 1;
    else if (!players[0] || !players[0].online) slot = 0;
    else throw new RoomError(L('Phòng đã đủ 2 người rồi', 'This room is already full'));
    const room = new Room(store, code, slot);
    await room.claimSlot(name);
    room.attach();
    return room;
  }

  private async claimSlot(name: string) {
    const path = `${this.base}/players/${this.slot}`;
    const uid = this.store.uid;
    const res = await this.store.transaction(path, (cur) => {
      if (cur && cur.uid !== uid && cur.online) return undefined;
      return { uid, name, online: true };
    });
    if (!res.committed) throw new RoomError(L('Phòng đã đủ 2 người rồi', 'This room is already full'));
    this.store.onDisconnectSet(`${path}/online`, false);
    // Nếu mạng chập chờn rồi kết nối lại, đánh dấu online trở lại
    this.subs.push(
      this.store.onConnection((ok) => {
        if (ok) {
          this.store.set(`${path}/online`, true);
          this.store.onDisconnectSet(`${path}/online`, false);
        }
      }),
    );
  }

  private attach() {
    this.subs.push(
      this.store.onValue(`${this.base}/meta`, (m) => {
        this.meta = m;
        this.emit();
      }),
      this.store.onValue(`${this.base}/players`, (p) => {
        const P = p || {};
        this.players = [P[0] ?? null, P[1] ?? null];
        this.emit();
      }),
    );
  }

  private emit() {
    for (const l of this.listeners) l();
  }

  onChange(cb: () => void): Unsub {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  /** Mỗi người tự chọn nhân vật của mình; nhân vật người kia đang dùng thì không chọn được */
  async setSkin(skin: number) {
    const res = await this.store.transaction(`${this.base}/meta/skins`, (cur) => {
      const a = [cur?.[0] ?? 0, cur?.[1] ?? 1];
      if (a[this.partnerSlot] === skin || a[this.slot] === skin) return undefined;
      a[this.slot] = skin;
      return a;
    });
    return res.committed;
  }

  setMeta(p: Partial<Meta>) {
    return this.store.update(`${this.base}/meta`, p);
  }

  /** Chuyển màn (dùng transaction để 2 máy không cùng tăng seq) */
  async goLevel(level: number, phase: Phase = 'play', fromSeq?: number) {
    await this.store.transaction(`${this.base}/meta`, (cur: Meta | null) => {
      if (!cur) return undefined;
      if (fromSeq !== undefined && cur.seq !== fromSeq) return undefined;
      return { ...cur, level, phase, seq: (cur.seq || 0) + 1, lives: MAX_LIVES };
    });
  }

  /** Mình vừa chết: trừ 1 mạng chung; hết mạng thì thua màn */
  async loseLife(seq: number) {
    await this.store.transaction(`${this.base}/meta`, (cur: Meta | null) => {
      if (!cur || cur.seq !== seq || cur.phase !== 'play') return undefined;
      const lives = Math.max(0, (cur.lives ?? MAX_LIVES) - 1);
      return { ...cur, lives, phase: lives === 0 ? 'lose' : cur.phase };
    });
  }

  sendState(s: NetState) {
    this.store.set(`${this.base}/state/${this.slot}`, s).catch(() => {});
  }

  onPartnerState(cb: (s: NetState | null) => void): Unsub {
    return this.store.onValue(`${this.base}/state/${this.partnerSlot}`, cb);
  }

  sendEvent(e: NetEvent) {
    this.store.push(`${this.base}/ev/${this.partnerSlot}`, e);
  }

  onEvent(cb: (e: NetEvent) => void): Unsub {
    return this.store.onChildAdded(`${this.base}/ev/${this.slot}`, (k, v) => {
      this.store.remove(`${this.base}/ev/${this.slot}/${k}`);
      if (v) cb(v as NetEvent);
    });
  }

  async leave() {
    for (const u of this.subs) u();
    this.subs = [];
    this.listeners.clear();
    const path = `${this.base}/players/${this.slot}/online`;
    this.store.cancelOnDisconnect(path);
    await this.store.set(path, false).catch(() => {});
  }
}
```

## src/net/store.ts

```ts
export type Unsub = () => void;

/**
 * Lớp lưu trữ đồng bộ tối giản, mô phỏng theo Firebase Realtime Database.
 * Có 2 bản: Firebase (chơi thật qua mạng) và Local (2 tab cùng trình duyệt, để thử).
 */
export interface Store {
  readonly kind: 'firebase' | 'local';
  readonly uid: string;
  get(path: string): Promise<any>;
  set(path: string, val: any): Promise<void>;
  update(path: string, val: Record<string, any>): Promise<void>;
  remove(path: string): Promise<void>;
  push(path: string, val: any): void;
  onValue(path: string, cb: (v: any) => void): Unsub;
  onChildAdded(path: string, cb: (key: string, v: any) => void): Unsub;
  transaction(path: string, fn: (cur: any) => any): Promise<{ committed: boolean; value: any }>;
  onDisconnectSet(path: string, val: any): void;
  cancelOnDisconnect(path: string): void;
  /** Theo dõi kết nối tới máy chủ */
  onConnection(cb: (connected: boolean) => void): Unsub;
}

export function firebaseConfigFromEnv(): Record<string, string> | null {
  const env = import.meta.env;
  const cfg = {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: env.VITE_FIREBASE_DATABASE_URL,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
  };
  if (!cfg.apiKey || !cfg.databaseURL || !cfg.projectId) return null;
  return cfg as Record<string, string>;
}
```

## src/style.css

```css
/* Baloo 2 — SIL Open Font License 1.1 (đóng gói sẵn để app chạy không cần mạng) */
@font-face {
  font-family: 'Baloo 2';
  font-style: normal;
  font-weight: 500 800;
  font-display: swap;
  src: url('/fonts/baloo2-vietnamese.woff2') format('woff2');
  unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB;
}
@font-face {
  font-family: 'Baloo 2';
  font-style: normal;
  font-weight: 500 800;
  font-display: swap;
  src: url('/fonts/baloo2-latin-ext.woff2') format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
@font-face {
  font-family: 'Baloo 2';
  font-style: normal;
  font-weight: 500 800;
  font-display: swap;
  src: url('/fonts/baloo2-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

:root {
  --ink: #3a2618;
  --cream: #fff8ef;
  --pink: #ff8fae;
  --pink-dark: #d9577c;
  --green: #a6d47f;
  --green-dark: #5e9c4a;
  --beige: #e1d4bd;
  --sky1: #f9d6cf;
  --sky2: #fbebd8;
  --sky3: #e3f1da;
  --font: 'Baloo 2', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --safe-l: env(safe-area-inset-left, 0px);
  --safe-r: env(safe-area-inset-right, 0px);
  --safe-b: env(safe-area-inset-bottom, 0px);
  --safe-t: env(safe-area-inset-top, 0px);
}

* {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

html,
body {
  margin: 0;
  height: 100%;
  overflow: hidden;
  background: linear-gradient(180deg, var(--sky1), var(--sky2) 55%, var(--sky3));
  font-family: var(--font);
  color: var(--ink);
  overscroll-behavior: none;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}

#game {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  display: none;
}
body.in-game #game {
  display: block;
}

#ui {
  position: fixed;
  inset: 0;
  pointer-events: none;
}
#ui > * {
  pointer-events: auto;
}
/* lớp phủ toàn màn hình chỉ để chứa nút: không được chặn chạm (kẻo nút ⏸ 💕 bấm không ăn) */
#ui > .controls,
#ui > .hud,
#ui > #phase-overlay,
#ui > #pause-overlay {
  pointer-events: none;
}
#ui > #phase-overlay > *,
#ui > #pause-overlay > * {
  pointer-events: auto;
}

/* ---------- Màn hình menu ---------- */
.screen {
  position: absolute;
  inset: 0;
  overflow-y: auto;
  touch-action: pan-y;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(16px + var(--safe-t)) calc(16px + var(--safe-r)) calc(16px + var(--safe-b)) calc(16px + var(--safe-l));
}

.card {
  width: min(440px, 100%);
  background: var(--cream);
  border: 3px solid var(--ink);
  border-radius: 28px;
  padding: 22px 22px 20px;
  box-shadow: 0 6px 0 var(--ink);
  text-align: center;
  margin: auto;
}

.logo {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 4px;
  margin-top: -6px;
}
.logo img {
  width: 76px;
  height: auto;
  animation: hop 2.4s ease-in-out infinite;
}
.logo img:last-child {
  animation-delay: 1.2s;
}
.logo .heart {
  font-size: 26px;
  margin-bottom: 30px;
  animation: beat 1.2s ease-in-out infinite;
}
@keyframes hop {
  0%,
  70%,
  100% {
    transform: translateY(0) scale(1, 1);
  }
  78% {
    transform: translateY(2px) scale(1.12, 0.88);
  }
  86% {
    transform: translateY(-14px) scale(0.92, 1.08);
  }
}
@keyframes beat {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.25);
  }
}

h1 {
  font-size: 44px;
  line-height: 1;
  margin: 6px 0 2px;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: var(--pink-dark);
  text-shadow: 2px 2px 0 var(--ink);
  -webkit-text-stroke: 1px var(--ink);
}
.sub {
  margin: 0 0 16px;
  font-size: 15px;
  opacity: 0.8;
}
h2 {
  margin: 0 0 10px;
  font-size: 24px;
}

label.field {
  display: block;
  text-align: left;
  font-weight: 700;
  font-size: 14px;
  margin: 8px 0 4px 6px;
}
input.text {
  width: 100%;
  font: inherit;
  font-size: 18px;
  font-weight: 600;
  padding: 10px 14px;
  border: 3px solid var(--ink);
  border-radius: 16px;
  background: #fff;
  color: var(--ink);
  outline: none;
  user-select: text;
  -webkit-user-select: text;
}
input.text:focus {
  border-color: var(--pink-dark);
}
input.code {
  text-transform: uppercase;
  letter-spacing: 8px;
  text-align: center;
  font-size: 26px;
  font-weight: 800;
}

.btn {
  font: inherit;
  font-weight: 800;
  font-size: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  margin-top: 12px;
  padding: 11px 16px;
  border: 3px solid var(--ink);
  border-radius: 18px;
  background: var(--pink);
  color: var(--ink);
  box-shadow: 0 4px 0 var(--ink);
  cursor: pointer;
  transition: transform 0.06s;
}
.btn:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 var(--ink);
}
.btn.green {
  background: var(--green);
}
.btn.light {
  background: #fff;
}
.btn.small {
  font-size: 15px;
  padding: 7px 12px;
  margin-top: 8px;
  border-radius: 14px;
}
.btn:disabled {
  opacity: 0.5;
  pointer-events: none;
}
.row {
  display: flex;
  gap: 10px;
}
.row > * {
  flex: 1;
}

.error {
  color: #c0392b;
  font-weight: 700;
  min-height: 1.3em;
  margin: 8px 0 0;
  font-size: 14px;
}
.note {
  font-size: 13px;
  opacity: 0.75;
  margin: 12px 0 0;
}
.banner {
  font-size: 13px;
  background: #fff3c4;
  border: 2px dashed var(--ink);
  border-radius: 12px;
  padding: 8px 10px;
  margin: 0 0 12px;
  text-align: left;
}

/* ---------- Sảnh chờ ---------- */
.room-code {
  font-size: 46px;
  font-weight: 800;
  letter-spacing: 10px;
  line-height: 1.1;
  margin: 0 0 4px;
  padding-left: 10px;
  color: var(--pink-dark);
  -webkit-text-stroke: 1px var(--ink);
}
.players {
  display: flex;
  gap: 12px;
  margin: 14px 0 4px;
}
.player {
  flex: 1;
  border: 3px solid var(--ink);
  border-radius: 20px;
  padding: 10px 6px 8px;
  background: #fff;
  position: relative;
}
.player img {
  width: 64px;
  height: auto;
}
.player .pname {
  font-weight: 800;
  font-size: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.player .ptag {
  font-size: 12px;
  opacity: 0.7;
}
.player.empty img {
  opacity: 0.25;
  filter: grayscale(1);
}
.player.empty .pname {
  opacity: 0.5;
}
.player .dot {
  position: absolute;
  top: 8px;
  right: 10px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #bbb;
  border: 2px solid var(--ink);
}
.player .dot.on {
  background: #6fd36f;
}
.levels {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  margin-top: 10px;
}
.levels button {
  font: inherit;
  font-weight: 800;
  font-size: 18px;
  aspect-ratio: 1;
  border: 3px solid var(--ink);
  border-radius: 14px;
  background: #fff;
  color: var(--ink);
  cursor: pointer;
}
.levels button.sel {
  background: var(--green);
  box-shadow: 0 3px 0 var(--ink);
}
.levels button:disabled {
  opacity: 0.35;
}
.level-name {
  font-weight: 700;
  margin-top: 6px;
  min-height: 1.4em;
}

/* ---------- HUD trong game ---------- */
.hud {
  position: absolute;
  top: calc(8px + var(--safe-t));
  left: calc(10px + var(--safe-l));
  right: calc(10px + var(--safe-r));
  display: flex;
  align-items: flex-start;
  gap: 8px;
  pointer-events: none;
}
.hud > * {
  pointer-events: auto;
}
.pill {
  background: rgba(255, 248, 239, 0.92);
  border: 2.5px solid var(--ink);
  border-radius: 16px;
  padding: 2px 12px;
  font-weight: 800;
  font-size: 15px;
  white-space: nowrap;
  box-shadow: 0 2px 0 var(--ink);
}
.pill small {
  font-weight: 600;
  opacity: 0.7;
}
.hud .spacer {
  flex: 1;
}
.icon-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2.5px solid var(--ink);
  background: rgba(255, 248, 239, 0.95);
  font-size: 19px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 0 var(--ink);
  cursor: pointer;
  padding: 0;
  color: var(--ink);
}
.icon-btn:active {
  transform: translateY(2px);
  box-shadow: none;
}
.ping {
  font-size: 12px;
  font-weight: 700;
  opacity: 0.7;
  align-self: center;
}

.tip {
  position: absolute;
  left: 50%;
  top: calc(56px + var(--safe-t));
  transform: translateX(-50%);
  max-width: min(560px, 70vw);
  background: rgba(255, 255, 255, 0.95);
  border: 2.5px solid var(--ink);
  border-radius: 16px;
  padding: 5px 14px;
  font-weight: 700;
  font-size: 15px;
  line-height: 1.3;
  text-align: center;
  box-shadow: 0 3px 0 var(--ink);
  pointer-events: none;
  transition: opacity 0.2s, transform 0.2s;
}
.tip.hide {
  opacity: 0;
  transform: translateX(-50%) translateY(-6px);
}
.tip.belly {
  background: #ffe3ec;
}

.emote-bar {
  position: absolute;
  top: calc(54px + var(--safe-t));
  right: calc(10px + var(--safe-r));
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.emote-bar.hide {
  display: none;
}
.emote-bar button {
  font-size: 22px;
}

/* ---------- Nút điều khiển ---------- */
.controls {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.controls > * {
  pointer-events: auto;
  touch-action: none;
}
#pad-move {
  position: absolute;
  left: calc(18px + var(--safe-l));
  bottom: calc(18px + var(--safe-b));
  width: 172px;
  height: 84px;
  display: flex;
  gap: 4px;
}
#pad-move .arrow {
  flex: 1;
  border-radius: 26px;
  border: 3px solid rgba(58, 38, 24, 0.75);
  background: rgba(255, 248, 239, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  color: rgba(58, 38, 24, 0.85);
  transition: background 0.05s, transform 0.05s;
}
#pad-move[data-dir='l'] .arrow.l,
#pad-move[data-dir='r'] .arrow.r {
  background: rgba(255, 255, 255, 0.9);
  transform: scale(0.95);
}
.act {
  position: absolute;
  border-radius: 50%;
  border: 3px solid rgba(58, 38, 24, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  font-weight: 800;
  color: var(--ink);
  transition: transform 0.05s;
}
.act span {
  font-size: 11px;
  line-height: 1;
  margin-top: 2px;
}
.act.down {
  transform: scale(0.93);
}
#btn-jump {
  right: calc(18px + var(--safe-r));
  bottom: calc(22px + var(--safe-b));
  width: 86px;
  height: 86px;
  background: rgba(166, 212, 127, 0.72);
  font-size: 28px;
}
#btn-tongue {
  right: calc(120px + var(--safe-r));
  bottom: calc(12px + var(--safe-b));
  width: 78px;
  height: 78px;
  background: rgba(255, 143, 174, 0.72);
  font-size: 26px;
}
#tongue-knob {
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
}
@media (hover: hover) and (pointer: fine) {
  .controls {
    display: none;
  }
}
body.show-touch .controls {
  display: block;
}

/* ---------- Lớp phủ ---------- */
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(58, 38, 24, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  overflow-y: auto;
  touch-action: pan-y;
}
.overlay .card {
  width: min(380px, 100%);
}
.overlay.clear {
  background: rgba(255, 220, 230, 0.35);
}
.big-emoji {
  font-size: 42px;
  line-height: 1;
}
.progress {
  height: 10px;
  border: 2.5px solid var(--ink);
  border-radius: 8px;
  margin-top: 12px;
  overflow: hidden;
  background: #fff;
}
.progress div {
  height: 100%;
  width: 0;
  background: var(--pink);
  animation: fill 2.8s linear forwards;
}
@keyframes fill {
  to {
    width: 100%;
  }
}

#rotate {
  position: fixed;
  inset: 0;
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, var(--sky1), var(--sky3));
  z-index: 50;
  font-weight: 800;
  font-size: 20px;
  text-align: center;
  padding: 24px;
}
.rotate-phone {
  font-size: 64px;
  animation: rot 2s ease-in-out infinite;
}
@keyframes rot {
  0%,
  30% {
    transform: rotate(0);
  }
  60%,
  100% {
    transform: rotate(-90deg);
  }
}
@media (orientation: portrait) and (pointer: coarse) {
  body.in-game #rotate {
    display: flex;
  }
}

.toast {
  position: absolute;
  left: 50%;
  bottom: calc(24px + var(--safe-b));
  transform: translateX(-50%);
  background: var(--cream);
  border: 2.5px solid var(--ink);
  border-radius: 14px;
  padding: 6px 14px;
  font-weight: 700;
  box-shadow: 0 3px 0 var(--ink);
  pointer-events: none;
  animation: toast 2.4s ease forwards;
}
@keyframes toast {
  0% {
    opacity: 0;
    transform: translate(-50%, 10px);
  }
  10%,
  80% {
    opacity: 1;
    transform: translate(-50%, 0);
  }
  100% {
    opacity: 0;
  }
}

@media (max-height: 430px) {
  .card {
    padding: 14px 18px;
  }
  h1 {
    font-size: 34px;
  }
  .logo img {
    width: 56px;
  }
  .room-code {
    font-size: 36px;
  }
  .player img {
    width: 46px;
  }
}

/* Sảnh chờ: 2 cột khi màn hình ngang thấp */
.card.lobby .col + .col {
  margin-top: 14px;
}
@media (orientation: landscape) and (max-height: 560px) {
  .card.lobby {
    width: min(760px, 100%);
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 22px;
    align-items: center;
  }
  .card.lobby .col + .col {
    margin-top: 0;
  }
  .card.lobby .players {
    margin-top: 10px;
  }
  .card:not(.lobby) {
    width: min(620px, 100%);
  }
}

/* chọn nhân vật (mỗi người tự chọn) */
.skin-pick {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-top: 8px;
}
.skin-pick button {
  width: 52px;
  height: 46px;
  padding: 2px;
  border: 3px solid var(--ink);
  border-radius: 14px;
  background: #fff;
  display: grid;
  place-items: center;
}
.skin-pick button img {
  width: 40px;
  height: 36px;
  object-fit: contain;
}
.skin-pick button { position: relative; }
.skin-pick button.taken {
  background: #e4e0d8;
  border-style: dashed;
}
.skin-pick button.taken img {
  opacity: 0.4;
  filter: grayscale(0.9);
}
.skin-pick button .lock {
  position: absolute;
  right: -7px;
  bottom: -7px;
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  font-size: 12px;
  background: #fff;
  border: 2px solid var(--ink);
  border-radius: 50%;
  z-index: 1;
}
.skin-pick button.sel {
  background: var(--green, #a6d47f);
  box-shadow: 0 3px 0 var(--ink);
  transform: translateY(-2px);
}

/* chọn nền */
.theme-pick {
  display: flex;
  gap: 8px;
  margin: 2px 0 10px;
}
.theme-pick button {
  flex: 1;
  border: 3px solid var(--ink);
  border-radius: 14px;
  background: #fff;
  font: inherit;
  font-weight: 800;
  font-size: 14px;
  padding: 6px 4px;
  color: var(--ink);
}
.theme-pick button.sel {
  background: #f9d6cf;
}
.theme-pick button:disabled:not(.sel) {
  opacity: 0.45;
}

/* nút thoát game ở góc trang chủ (chỉ Android) */
.corner-quit {
  position: fixed;
  top: calc(10px + var(--safe-t));
  right: calc(12px + var(--safe-r, 0px));
  font: inherit;
  font-weight: 800;
  font-size: 14px;
  color: var(--ink);
  background: #fff;
  border: 3px solid var(--ink);
  border-radius: 999px;
  padding: 4px 12px;
  box-shadow: 0 3px 0 var(--ink);
}

/* mạng (tim) trên HUD */
.pill.lives {
  display: flex;
  gap: 1px;
  font-size: 13px;
  padding: 3px 8px;
  letter-spacing: -1px;
}
.pill.lives .gone {
  opacity: 0.55;
}
.pill.lives.hit {
  animation: lives-hit 0.5s ease;
}
@keyframes lives-hit {
  0%, 100% { transform: translateX(0) scale(1); }
  20% { transform: translateX(-4px) scale(1.12); background: #ffd5dd; }
  40% { transform: translateX(4px) scale(1.12); }
  60% { transform: translateX(-3px); }
  80% { transform: translateX(2px); }
}

/* menu tạm dừng: nút phụ xếp 2 cột cho vừa màn hình ngang */
.overlay .card.pause-card {
  width: min(560px, 100%);
}
.pause-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 10px;
}
.pause-grid .btn {
  font-size: 14px;
  padding: 7px 8px;
  white-space: nowrap;
}
.pause-card h2 {
  margin: 0;
}
.pause-card .note {
  margin: 2px 0 6px;
}

/* đổi ngôn ngữ (trang chủ, góc trên trái) */
.lang-pick {
  position: fixed;
  top: calc(10px + var(--safe-t));
  left: calc(12px + var(--safe-l));
  display: flex;
  border: 3px solid var(--ink);
  border-radius: 999px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 3px 0 var(--ink);
}
.lang-pick button {
  font: inherit;
  font-weight: 800;
  font-size: 13px;
  color: var(--ink);
  background: transparent;
  border: 0;
  padding: 4px 10px;
}
.lang-pick button.sel {
  background: var(--green);
}
```

