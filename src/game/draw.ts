import { TILE, TONGUE, SKINS } from './constants';
import type { Level, Plate, Pt, Rect, PadSeg } from './level';
import { SPRITES, XMAS } from './sprites';
import { PAL } from './tiles';

type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const OUT = PAL.outline;

// ---------------- Nền trời ----------------
/** Nền dải màu vẽ sẵn 1 lần (theo kích thước màn): mỗi khung chỉ chép ảnh, rẻ hơn tô dải màu cả màn hình */
let skyCache: { c: HTMLCanvasElement; key: string } | null = null;
function skyFill(g: C, w: number, h: number, stops: (string | number)[]) {
  const key = `${w}x${h}:${stops.join()}`;
  if (skyCache?.key !== key) {
    const c = skyCache?.c ?? document.createElement('canvas');
    c.width = w;
    c.height = h;
    const cg = c.getContext('2d')!;
    const grad = cg.createLinearGradient(0, 0, 0, h);
    for (let i = 0; i < stops.length; i += 2) grad.addColorStop(stops[i + 1] as number, stops[i] as string);
    cg.fillStyle = grad;
    cg.fillRect(0, 0, w, h);
    skyCache = { c, key };
  }
  g.drawImage(skyCache.c, 0, 0);
}

export function drawSky(g: C, w: number, h: number, camX: number, camY: number, S: number, time: number, theme = 0) {
  if (theme === 1) return drawXmasSky(g, w, h, camX, camY, S, time);
  skyFill(g, w, h, ['#F9D6CF', 0, '#FBEBD8', 0.55, '#E3F1DA', 1]);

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
  skyFill(g, w, h, ['#F4E2CC', 0, '#F8EBDC', 0.6, '#EEF1F4', 1]);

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

/** Cổng Đôi: cột đá hồng có hai trái tim lồng nhau, mở khi cả hai cùng đứng trước cổng */
export function drawTwinGate(g: C, x: number, y: number, closed: boolean, time: number) {
  const px = x * TILE,
    py = y * TILE;
  if (!closed) {
    g.strokeStyle = '#E0789E';
    g.globalAlpha = 0.35;
    g.setLineDash([3, 4]);
    g.lineWidth = 1.5;
    g.strokeRect(px + 6, py + 1, TILE - 12, TILE - 2);
    g.setLineDash([]);
    g.globalAlpha = 1;
    return;
  }
  g.fillStyle = '#F4A9C4';
  g.strokeStyle = OUT;
  g.lineWidth = 2.2;
  g.beginPath();
  g.roundRect(px + 4, py - 0.5, TILE - 8, TILE + 1, 4);
  g.fill();
  g.stroke();
  // hai trái tim nhỏ nhấp nháy
  const s = 1 + Math.sin(time * 4 + y) * 0.08;
  for (const [dx, col] of [[-3.5, '#FF6F9C'], [3.5, '#FFC2D6']] as const) {
    g.save();
    g.translate(px + TILE / 2 + dx, py + TILE / 2);
    g.scale(s, s);
    g.fillStyle = col;
    heartPath(g, 0, 0, 5);
    g.fill();
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
  }
}

/** Cầu Tình Yêu: ván hồng hiện khi hai ếch đi sát nhau; tách xa thì nhấp nháy rồi biến mất */
export function drawLoveBridge(g: C, x: number, y: number, t: number, grace: number, together: boolean, time: number) {
  const px = x * TILE,
    py = y * TILE;
  if (t <= 0) {
    g.strokeStyle = '#E0789E';
    g.globalAlpha = 0.45;
    g.setLineDash([3, 4]);
    g.lineWidth = 1.5;
    g.strokeRect(px + 1, py + 2, TILE - 2, 12);
    g.setLineDash([]);
    g.fillStyle = '#F7B6CC';
    heartPath(g, px + TILE / 2, py + 8, 3);
    g.fill();
    g.globalAlpha = 1;
    return;
  }
  const fading = !together;
  g.globalAlpha = fading ? 0.45 + 0.4 * Math.abs(Math.sin(time * (10 + (1 - t / grace) * 20))) : 1;
  g.fillStyle = '#F7A8C4';
  g.strokeStyle = OUT;
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(px - 0.5, py + 1, TILE + 1, 13, 3);
  g.fill();
  g.stroke();
  g.fillStyle = '#FF6F9C';
  heartPath(g, px + TILE / 2, py + 7.5, 3.6);
  g.fill();
  g.globalAlpha = 1;
}

/** Sợi chỉ nối hai ếch gần Cầu Tình Yêu */
export function drawLoveLink(g: C, a: Pt, b: Pt, ok: boolean, time: number) {
  g.save();
  g.strokeStyle = ok ? 'rgba(255,111,156,0.75)' : 'rgba(120,110,120,0.5)';
  g.lineWidth = 2;
  g.setLineDash([4, 5]);
  g.lineDashOffset = -time * 20;
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.lineTo(b.x, b.y);
  g.stroke();
  g.setLineDash([]);
  if (ok) {
    g.fillStyle = '#FF6F9C';
    heartPath(g, (a.x + b.x) / 2, (a.y + b.y) / 2 - 2, 4 + Math.sin(time * 6) * 0.6);
    g.fill();
  }
  g.restore();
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
  // ếch: mắt to sát đỉnh đầu nên đội cao, ngả về sau gáy cho khỏi che mắt; ếch tròn: giữa đỉnh đầu
  const cx = round ? 1.5 : -3,
    top = round ? -h + 3.2 : -h - 0.4;
  g.save();
  g.scale(nat, 1); // hình há miệng quay ngược lại: lật cả mũ để quả bông không nhảy bên
  g.translate(cx, top);
  g.rotate(round ? 0.18 : -0.2);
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

export function drawAim(g: C, mx: number, my: number, ang: number, spit: boolean, gravity: number, max = TONGUE.max) {
  g.fillStyle = 'rgba(255,255,255,0.95)';
  g.strokeStyle = 'rgba(58,38,24,0.55)';
  g.lineWidth = 1;
  if (!spit) {
    for (let d = 14; d <= max; d += 12) {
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

/** Bục di chuyển lên xuống: ván gỗ có rêu, kèm vệt ray mờ cho biết bục chạy tới đâu */
export function drawLift(g: C, l: { x: number; w: number; y0: number; y1: number }, y: number, time: number) {
  // ray
  g.save();
  g.strokeStyle = 'rgba(90,60,30,0.28)';
  g.lineWidth = 2;
  g.setLineDash([4, 5]);
  for (const rx of [l.x + 7, l.x + l.w - 7]) {
    g.beginPath();
    g.moveTo(rx, l.y0 - 6);
    g.lineTo(rx, l.y1 + 14);
    g.stroke();
  }
  g.setLineDash([]);
  g.fillStyle = 'rgba(90,60,30,0.35)';
  for (const ry of [l.y0 - 6, l.y1 + 14]) {
    g.beginPath();
    g.arc(l.x + 7, ry, 2.5, 0, TAU);
    g.arc(l.x + l.w - 7, ry, 2.5, 0, TAU);
    g.fill();
  }
  g.restore();
  // ván
  const x = l.x + 1,
    w = l.w - 2,
    h = 13;
  g.lineWidth = 2.5;
  g.strokeStyle = OUT;
  g.fillStyle = '#C9965A';
  g.beginPath();
  g.roundRect(x, y, w, h, 5);
  g.fill();
  g.stroke();
  g.fillStyle = '#E4B97F';
  g.fillRect(x + 3, y + 2, w - 6, 3);
  g.strokeStyle = '#8E6334';
  g.lineWidth = 1.2;
  for (let px = x + 16; px < x + w - 4; px += 16) {
    g.beginPath();
    g.moveTo(px, y + 2);
    g.lineTo(px, y + h - 2);
    g.stroke();
  }
  // rêu trên mặt ván, khẽ lay
  g.fillStyle = '#8DBF5A';
  const sway = Math.sin(time * 3 + l.x) * 0.8;
  for (const mx of [x + 5, x + w - 9]) {
    g.beginPath();
    g.ellipse(mx + 2 + sway, y + 0.5, 5, 2.6, 0, Math.PI, TAU);
    g.fill();
  }
}

/** Mẹo lần đầu: mũi tên hồng nhún nhảy chỉ vào chỗ cần dùng + vòng sáng */
export function drawTutMark(g: C, x: number, y: number, time: number) {
  const b = Math.sin(time * 6) * 5;
  const pulse = (time * 1.4) % 1;
  g.save();
  g.strokeStyle = `rgba(255,111,156,${0.8 * (1 - pulse)})`;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, y, 14 + pulse * 18, 0, TAU);
  g.stroke();
  const ty = y - 30 + b;
  g.fillStyle = '#FF6F9C';
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x, ty + 12);
  g.lineTo(x - 11, ty);
  g.lineTo(x - 5, ty);
  g.lineTo(x - 5, ty - 12);
  g.lineTo(x + 5, ty - 12);
  g.lineTo(x + 5, ty);
  g.lineTo(x + 11, ty);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
