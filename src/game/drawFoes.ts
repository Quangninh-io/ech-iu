/** Vẽ kẻ phá đám, đạn, vật phẩm và các hiệu ứng kỹ năng (toạ độ thế giới). */
import { TILE } from './constants';
import { IT } from './level';
import { BEE, BFLY, SNAKE, SNAKE3, SNAKE5, type LayerSprite } from './sprites';
import { PAL } from './tiles';
import { heartPath, drawFly } from './draw';
import { BS, KS, SH, COL_WARN, columnLive, DASH, isBig, isFinal, snakeMouths, type Flyer, type Shot, type Snake } from './foes';

type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const OUT = PAL.outline;

// ---------------- Tiểu Tam Ong ----------------
/** vẽ một lớp ảnh, gốc toạ độ = tâm con vật */
function layer(g: C, S: LayerSprite, name: string) {
  const L = S.layers[name];
  g.drawImage(L.img, -S.ax * S.k, -S.ay * S.k, L.w, L.h);
}

/** vỗ cánh: co giãn lớp `name` quanh trục (px, py) */
function wingLayer(g: C, S: LayerSprite, name: string, sx: number, sy: number) {
  const px = (S.px - S.ax) * S.k,
    py = (S.py - S.ay) * S.k;
  g.save();
  g.translate(px, py);
  g.scale(sx, sy);
  g.translate(-px, -py);
  layer(g, S, name);
  g.restore();
}

export function drawBee(g: C, b: Flyer, time: number) {
  const S = BEE;
  if (!S || b.st === BS.Dead) return;
  const aim = b.st === BS.Aim;
  const stun = b.st === BS.Stun;
  const bob = stun ? 0 : Math.sin(time * 6 + b.ph) * 1.5;
  g.save();
  g.translate(b.x + (aim ? Math.sin(time * 70) * 0.7 : 0), b.y + bob);
  if (stun) g.rotate(Math.sin(time * 5) * 0.35);
  g.scale(b.face, 1); // ảnh gốc nhìn sang phải
  if (aim) {
    // ngậm kim chuẩn bị phi: rung + loé đỏ
    const rg = g.createRadialGradient(10, 2, 1, 10, 2, 20);
    rg.addColorStop(0, `rgba(255,90,70,${0.35 + 0.25 * Math.abs(Math.sin(time * 14))})`);
    rg.addColorStop(1, 'rgba(255,90,70,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(10, 2, 20, 0, TAU);
    g.fill();
  }
  layer(g, S, 'back');
  const flap = stun ? 0.8 : 0.3 + 0.7 * Math.abs(Math.sin(time * 38 + b.ph));
  wingLayer(g, S, 'wing', 1, flap);
  layer(g, S, 'front');
  if (aim) layer(g, S, 'needle');
  g.restore();
  if (stun) stars(g, b.x, b.y - 18, time, 8);
}

// ---------------- Tiểu Tam Bướm ----------------
export function drawBfly(g: C, m: Flyer, time: number) {
  const S = BFLY;
  if (!S || m.st === BS.Dead) return;
  const glow = m.st === BS.Aim;
  const stun = m.st === BS.Stun;
  // hướng bay suy ra từ chuyển động (bướm không gửi hướng qua mạng)
  const last = lastX.get(m);
  if (last !== undefined && Math.abs(m.x - last) > 0.05) m.face = m.x > last ? 1 : -1;
  lastX.set(m, m.x);
  const flap = stun ? 0.55 : 0.3 + Math.abs(Math.sin(time * (glow ? 22 : 9) + m.ph)) * 0.7;
  g.save();
  g.translate(m.x, m.y + (stun ? 0 : Math.sin(time * 3 + m.ph) * 2));
  if (stun) g.rotate(Math.sin(time * 4) * 0.3);
  if (glow) {
    const rg = g.createRadialGradient(0, 0, 2, 0, 0, 28);
    rg.addColorStop(0, 'rgba(255,140,200,0.65)');
    rg.addColorStop(1, 'rgba(255,140,200,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(0, 0, 28, 0, TAU);
    g.fill();
  }
  g.scale(-(m.face || 1), 1); // ảnh gốc nhìn sang trái
  wingLayer(g, S, 'wings', flap, 1);
  layer(g, S, 'body');
  if (glow) {
    g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(time * 16));
    layer(g, S, 'pollen');
  }
  g.restore();
  if (stun) stars(g, m.x, m.y - 20, time, 8);
}
const lastX = new WeakMap<Flyer, number>();

function stars(g: C, x: number, y: number, time: number, r: number) {
  g.fillStyle = '#FFE27A';
  g.strokeStyle = OUT;
  g.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const a = time * 5 + (i / 3) * TAU;
    star(g, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.4, 2.6);
    g.fill();
    g.stroke();
  }
}

function star(g: C, x: number, y: number, r: number) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * TAU;
    const rr = i % 2 ? r * 0.45 : r;
    if (i === 0) g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    else g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
}

// ---------------- Rắn Điện ----------------
export function drawSnake(g: C, k: Snake, time: number, theme: number) {
  if (k.st === KS.Dorm || k.st === KS.Gone) return;
  const spr = isFinal(k) ? SNAKE5 : isBig(k) ? SNAKE3 : SNAKE;
  if (!spr) return;
  const charging = k.st === KS.Charge || k.st === KS.Rage;
  const img = charging && Math.floor(time * 14) % 3 !== 0 ? spr.zap : spr.calm;
  // trồi lên / lặn xuống / tan biến
  let sink = 0,
    alpha = 1;
  if (k.st === KS.Rise) sink = Math.max(0, Math.min(1, k.t / 0.8));
  if (k.st === KS.Dive) sink = 1 - Math.max(0, Math.min(1, k.t / 0.6));
  if (k.st === KS.Dying) {
    alpha = Math.max(0, Math.min(1, k.t / 1.3));
    sink = isBig(k) ? 0 : 1 - alpha;
  }
  const w = img.w,
    h = img.h;
  // vươn dài / thu ngắn: phần tổ dưới đáy giữ nguyên, phần thân trên co giãn
  const f = k.lenV;
  const top = 1 - SNAKE_BASE;
  const hh = h * (SNAKE_BASE + top * f);
  // lướt bất ngờ: rùng mình lấy đà rồi nghiêng người lao đi, kéo theo vệt bụi
  const dashing = k.st === KS.Dash;
  const running = dashing && k.t <= DASH.run;
  const shake = dashing && !running ? Math.sin(time * 70) * 2.2 : charging ? Math.sin(time * 60) * 0.8 : k.st === KS.Dying ? Math.sin(time * 40) * 2 : 0;
  const mv = lastKX.get(k) ?? { x: k.x, v: 0 };
  mv.v += (k.x - mv.x - mv.v) * 0.3;
  mv.x = k.x;
  lastKX.set(k, mv);
  if (dashing) {
    const n = running ? 5 : 2;
    const dir = running ? Math.sign(mv.v) : 0;
    g.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < n; i++) {
      const q = (time * 3 + i / n) % 1;
      g.globalAlpha = 1 - q;
      g.beginPath();
      g.arc(k.x - dir * (20 + i * 12 + q * 18) + (dir ? 0 : (i ? 1 : -1) * (24 + q * 16)), k.y - 4 - q * 8, 3 + q * 4, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  const lean = running ? Math.max(-1, Math.min(1, mv.v / 3)) * 0.16 : 0;
  g.save();
  // cắt phần chìm dưới đất
  g.beginPath();
  g.rect(k.x - w, k.y - hh - 60, w * 2, hh + 60 + 3);
  g.clip();
  g.translate(k.x + shake, k.y + sink * hh * 0.95);
  if (lean) g.transform(1, 0, -lean, 1, 0, 0);
  if (k.hurtT > 0 && Math.floor(time * 30) % 2) alpha *= 0.45;
  g.globalAlpha = alpha;
  // giáp điện
  if (k.armor) {
    const pulse = 0.55 + Math.sin(time * 8) * 0.2;
    const rg = g.createRadialGradient(0, -hh * 0.45, 8, 0, -hh * 0.45, hh * 0.75);
    rg.addColorStop(0, 'rgba(140,220,255,0)');
    rg.addColorStop(0.7, `rgba(140,220,255,${0.25 * pulse})`);
    rg.addColorStop(1, `rgba(120,200,255,${0.6 * pulse})`);
    g.fillStyle = rg;
    g.beginPath();
    g.ellipse(0, -hh * 0.45, w * 0.48, hh * 0.62, 0, 0, TAU);
    g.fill();
  }
  const flip = k.face !== img.natural && !isBig(k);
  g.save();
  g.scale(flip ? -1 : 1, 1);
  if (Math.abs(f - 1) < 0.01) g.drawImage(img.img, -spr.ax * w, -spr.ay * h, w, h);
  else {
    const iw = img.img.width,
      ih = img.img.height;
    const y0 = -spr.ay * h + top * h; // chỗ nối thân trên với tổ
    g.drawImage(img.img, 0, 0, iw, top * ih + 1, -spr.ax * w, y0 - top * h * f, w, top * h * f + 0.5);
    g.drawImage(img.img, 0, top * ih, iw, SNAKE_BASE * ih, -spr.ax * w, y0, w, SNAKE_BASE * h);
  }
  g.restore();
  if (theme === 1) stringLights(g, k, w, hh, time, flip);
  if (k.armor) {
    g.strokeStyle = `rgba(170,235,255,${0.7 + Math.sin(time * 20) * 0.3})`;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(0, -hh * 0.45, w * 0.48, hh * 0.62, 0, 0, TAU);
    g.stroke();
    for (let i = 0; i < 3; i++) {
      const a = time * 2.5 + (i / 3) * TAU;
      zig(g, Math.cos(a) * w * 0.44, -hh * 0.45 + Math.sin(a) * hh * 0.56, Math.cos(a) * w * 0.52, -hh * 0.45 + Math.sin(a) * hh * 0.66, 3, time * 30 + i, '#BFF0FF', 1.6);
    }
  }
  if (charging) {
    // tụ điện: quầng vàng quanh mọi cái miệng
    snakeMouths(k).forEach(([mx, dy], i) => {
      const my = -dy * f;
      const r = (6 + (Math.sin(time * 25 + i * 1.3) * 0.5 + 0.5) * 6) * (i ? 0.75 : 1);
      const rg = g.createRadialGradient(mx, my, 1, mx, my, r * 2.2);
      rg.addColorStop(0, 'rgba(255,250,200,0.95)');
      rg.addColorStop(0.4, 'rgba(255,214,80,0.7)');
      rg.addColorStop(1, 'rgba(255,120,60,0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(mx, my, r * 2.2, 0, TAU);
      g.fill();
    });
  }
  if (k.slowT > 0) {
    g.strokeStyle = 'rgba(160,200,255,0.8)';
    g.setLineDash([3, 4]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(0, -hh * 0.5, w * 0.3, time * 2, time * 2 + TAU * 0.8);
    g.stroke();
    g.setLineDash([]);
  }
  g.restore();
  if (k.st === KS.Stun || k.st === KS.Over) stars(g, k.x + (isBig(k) ? 0 : k.face * 18), k.y - (isFinal(k) ? 92 : isBig(k) ? 80 : 74) * f, time, 11);
}
/** vị trí khung hình trước và vận tốc đã làm mượt, để biết đang lướt về phía nào */
const lastKX = new WeakMap<Snake, { x: number; v: number }>();
/** phần dưới ảnh Rắn (tổ, khúc cuộn) không co giãn khi vươn cổ */
const SNAKE_BASE = 0.3;

/** Dây đèn Giáng sinh quấn quanh cổ Rắn */
function stringLights(g: C, k: Snake, w: number, h: number, time: number, flip: boolean) {
  const cols = ['#FF5A5A', '#FFD45C', '#6FD3FF', '#8BE07A'];
  const pts: [number, number][] = isFinal(k)
    ? [
        [-0.04, -0.6],
        [0.04, -0.52],
        [-0.04, -0.42],
        [0.04, -0.33],
        [-0.13, -0.52],
        [-0.09, -0.36],
        [0.13, -0.52],
        [0.09, -0.36],
        [-0.22, -0.34],
        [-0.14, -0.26],
        [0.22, -0.34],
        [0.14, -0.26],
      ]
    : isBig(k)
    ? [
        [-0.06, -0.55],
        [0.06, -0.48],
        [-0.05, -0.4],
        [0.05, -0.33],
        [-0.25, -0.33],
        [-0.15, -0.28],
        [0.25, -0.33],
        [0.15, -0.28],
      ]
    : [
        [0.02, -0.62],
        [0.08, -0.53],
        [-0.02, -0.45],
        [-0.08, -0.37],
        [-0.02, -0.28],
        [0.06, -0.2],
      ];
  g.strokeStyle = '#2F5A2A';
  g.lineWidth = 1;
  pts.forEach(([px, py], i) => {
    const x = (flip ? -px : px) * w,
      y = py * h;
    const on = (Math.floor(time * 3) + i) % 2 === 0;
    g.fillStyle = on ? cols[i % cols.length] : '#7A6A5A';
    g.beginPath();
    g.ellipse(x, y, 2.4, 3, 0, 0, TAU);
    g.fill();
    g.stroke();
  });
}

/** Thanh máu Rắn vẽ trên đầu (ngoài HUD) */
export function drawSnakeHp(g: C, k: Snake) {
  if (k.st === KS.Dorm || k.st === KS.Gone || k.st === KS.Dying) return;
  const y = k.y - (isFinal(k) ? 106 : isBig(k) ? 98 : 90) * (SNAKE_BASE + (1 - SNAKE_BASE) * k.lenV);
  const w = Math.min(70, 10 + k.max * 5);
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.strokeStyle = OUT;
  g.lineWidth = 1.5;
  g.beginPath();
  g.roundRect(k.x - w / 2 - 2, y - 4, w + 4, 8, 4);
  g.fill();
  g.stroke();
  g.fillStyle = k.armor ? '#7CCFF0' : '#F2C230';
  g.beginPath();
  g.roundRect(k.x - w / 2, y - 2, (w * k.hp) / k.max, 4, 2);
  g.fill();
}

// ---------------- Sét ----------------
function zig(g: C, x0: number, y0: number, x1: number, y1: number, n: number, seed: number, color: string, lw: number) {
  const dx = x1 - x0,
    dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len,
    ny = dx / len;
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineJoin = 'miter';
  g.beginPath();
  g.moveTo(x0, y0);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const off = (Math.sin(seed * 7.3 + i * 12.9) * 0.5 + (i % 2 ? 0.5 : -0.5)) * Math.min(10, len * 0.25);
    g.lineTo(x0 + dx * t + nx * off, y0 + dy * t + ny * off);
  }
  g.lineTo(x1, y1);
  g.stroke();
}

function bolt(g: C, x0: number, y0: number, x1: number, y1: number, n: number, seed: number, width = 1) {
  zig(g, x0, y0, x1, y1, n, seed, 'rgba(255,110,60,0.85)', 5 * width);
  zig(g, x0, y0, x1, y1, n, seed, '#FFE45C', 3 * width);
  zig(g, x0, y0, x1, y1, n, seed, '#FFFBE0', 1.2 * width);
}

// ---------------- Đạn ----------------
export function drawShot(g: C, s: Shot, time: number, theme: number) {
  if (s.dead) return;
  switch (s.ty) {
    case SH.Sting:
      sting(g, s.x, s.y, Math.atan2(s.vy, s.vx), theme);
      break;
    case SH.Refl: {
      g.save();
      g.globalAlpha = 0.5;
      g.fillStyle = '#FF9FC4';
      g.beginPath();
      g.arc(s.x, s.y, 9, 0, TAU);
      g.fill();
      g.restore();
      if (s.y1 === SH.Ball) ball(g, s.x, s.y, time, s.id);
      else sting(g, s.x, s.y, Math.atan2(s.vy, s.vx), theme);
      break;
    }
    case SH.Bolt: {
      const sp = Math.hypot(s.vx, s.vy) || 1;
      const ux = s.vx / sp || 1,
        uy = s.vy / sp;
      const glow = g.createRadialGradient(s.x, s.y, 2, s.x, s.y, 18);
      glow.addColorStop(0, 'rgba(255,240,150,0.7)');
      glow.addColorStop(1, 'rgba(255,200,80,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(s.x, s.y, 18, 0, TAU);
      g.fill();
      bolt(g, s.x - ux * 14 + uy * 2, s.y - uy * 14 + 2 * ux * ux, s.x + ux * 13 - uy * 2, s.y + uy * 13 - 2 * ux * ux, 4, Math.floor(time * 20) + s.id, 1);
      break;
    }
    case SH.Ball:
      ball(g, s.x, s.y, time, s.id);
      break;
    case SH.Fly: {
      // Đạn Ruồi: con ruồi phát sáng kéo vệt
      const glow = g.createRadialGradient(s.x, s.y, 1, s.x, s.y, 14);
      glow.addColorStop(0, 'rgba(255,245,170,0.9)');
      glow.addColorStop(1, 'rgba(255,200,90,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(s.x, s.y, 14, 0, TAU);
      g.fill();
      const sp = Math.hypot(s.vx, s.vy) || 1;
      g.strokeStyle = 'rgba(255,210,120,0.7)';
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(s.x, s.y);
      g.lineTo(s.x - (s.vx / sp) * 18, s.y - (s.vy / sp) * 18);
      g.stroke();
      drawFly(g, { x: s.x, y: s.y }, time);
      break;
    }
    case SH.Strike:
    case SH.Pillar:
      column(g, s, time);
      break;
    case SH.Dust:
      dust(g, s.x, s.y, time, s.id, theme, Math.max(0, Math.min(1, (6 - s.age) / 0.6)));
      break;
  }
}

function sting(g: C, x: number, y: number, a: number, theme: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.lineJoin = 'round';
  g.strokeStyle = OUT;
  g.lineWidth = 1.3;
  if (theme === 1) {
    // que kẹo gậy nhọn
    g.fillStyle = '#FFFDF8';
    g.beginPath();
    g.moveTo(8, 0);
    g.lineTo(-7, -2.6);
    g.lineTo(-7, 2.6);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = '#E0464E';
    g.lineWidth = 1.6;
    g.beginPath();
    for (const q of [-4, -0.5, 3]) {
      g.moveTo(q, -2);
      g.lineTo(q + 2, 2);
    }
    g.stroke();
  } else {
    g.fillStyle = '#3A2618';
    g.beginPath();
    g.moveTo(8, 0);
    g.lineTo(-6, -2.4);
    g.lineTo(-6, 2.4);
    g.closePath();
    g.fill();
    g.fillStyle = '#FFD45C';
    g.beginPath();
    g.ellipse(-6, 0, 2, 2.8, 0, 0, TAU);
    g.fill();
    g.stroke();
  }
  g.restore();
}

function ball(g: C, x: number, y: number, time: number, id: number) {
  const rg = g.createRadialGradient(x, y, 1, x, y, 16);
  rg.addColorStop(0, 'rgba(255,255,220,1)');
  rg.addColorStop(0.45, 'rgba(255,214,80,0.9)');
  rg.addColorStop(1, 'rgba(255,120,60,0)');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(x, y, 16, 0, TAU);
  g.fill();
  g.fillStyle = '#FFF4B0';
  g.strokeStyle = OUT;
  g.lineWidth = 1.4;
  g.beginPath();
  g.arc(x, y, 7, 0, TAU);
  g.fill();
  g.stroke();
  for (let i = 0; i < 3; i++) {
    const a = time * 9 + id + (i / 3) * TAU;
    zig(g, x + Math.cos(a) * 6, y + Math.sin(a) * 6, x + Math.cos(a) * 13, y + Math.sin(a) * 13, 2, time * 25 + i, '#FFE45C', 1.4);
  }
}

function column(g: C, s: Shot, time: number) {
  const top = s.y,
    bot = s.y1;
  if (s.age < COL_WARN) {
    // báo trước: vòng đỏ dưới chân + vệt mờ
    const k = s.age / COL_WARN;
    const blink = Math.floor(time * 10) % 2 ? 0.9 : 0.5;
    g.fillStyle = `rgba(255,80,80,${0.08 + k * 0.12})`;
    g.fillRect(s.x - 9, top, 18, bot - top);
    g.strokeStyle = `rgba(230,50,60,${blink})`;
    g.lineWidth = 2;
    g.setLineDash([4, 3]);
    g.beginPath();
    g.ellipse(s.x, bot - 2, 14, 4, 0, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    return;
  }
  if (!columnLive(s)) return;
  const n = Math.max(3, Math.round((bot - top) / 26));
  const glow = g.createLinearGradient(s.x - 16, 0, s.x + 16, 0);
  glow.addColorStop(0, 'rgba(255,220,100,0)');
  glow.addColorStop(0.5, 'rgba(255,230,130,0.45)');
  glow.addColorStop(1, 'rgba(255,220,100,0)');
  g.fillStyle = glow;
  g.fillRect(s.x - 16, top, 32, bot - top);
  bolt(g, s.x, top, s.x, bot, n, Math.floor(time * 18) + s.id, 1.3);
  bolt(g, s.x - 3, top, s.x + 3, bot, n, Math.floor(time * 18) + s.id + 5, 0.7);
}

function dust(g: C, x: number, y: number, time: number, id: number, theme: number, a: number) {
  g.save();
  g.globalAlpha = a;
  if (theme === 1) {
    // bông tuyết hồng
    g.translate(x, y);
    g.rotate(time * 1.5 + id);
    g.strokeStyle = '#F28AB8';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let i = 0; i < 3; i++) {
      const q = (i / 3) * Math.PI;
      g.moveTo(Math.cos(q) * 5, Math.sin(q) * 5);
      g.lineTo(-Math.cos(q) * 5, -Math.sin(q) * 5);
    }
    g.stroke();
  } else {
    const rg = g.createRadialGradient(x, y, 0.5, x, y, 7);
    rg.addColorStop(0, 'rgba(255,170,215,0.95)');
    rg.addColorStop(1, 'rgba(255,170,215,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(x, y, 7, 0, TAU);
    g.fill();
    g.fillStyle = '#FF8FC8';
    for (let i = 0; i < 3; i++) {
      const q = time * 2 + id + i * 2.1;
      g.beginPath();
      g.arc(x + Math.cos(q) * 3, y + Math.sin(q) * 3, 1.3, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

// ---------------- Sàn nhiễm điện ----------------
export function drawFloorZap(g: C, x0: number, x1: number, y: number, mode: number, time: number) {
  if (mode === 1) {
    if (Math.floor(time * 8) % 2) return;
    g.strokeStyle = 'rgba(255,200,60,0.9)';
    g.lineWidth = 2.5;
    g.setLineDash([8, 6]);
    g.beginPath();
    g.moveTo(x0, y - 1);
    g.lineTo(x1, y - 1);
    g.stroke();
    g.setLineDash([]);
    return;
  }
  g.fillStyle = 'rgba(255,230,120,0.25)';
  g.fillRect(x0, y - 10, x1 - x0, 10);
  const seg = 48;
  for (let x = x0; x < x1; x += seg) {
    zig(g, x, y - 2, Math.min(x1, x + seg), y - 2, 5, Math.floor(time * 16) + x, 'rgba(255,110,60,0.8)', 3.5);
    zig(g, x, y - 2, Math.min(x1, x + seg), y - 2, 5, Math.floor(time * 16) + x, '#FFE45C', 1.6);
  }
}

// ---------------- Hàng rào điện ----------------
export function drawBarrier(g: C, tx: number, ty: number, on: boolean, time: number) {
  const x = tx * TILE + TILE / 2,
    y = ty * TILE;
  if (!on) {
    g.strokeStyle = 'rgba(90,70,60,0.25)';
    g.setLineDash([3, 5]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + TILE);
    g.stroke();
    g.setLineDash([]);
    return;
  }
  g.fillStyle = 'rgba(255,230,120,0.18)';
  g.fillRect(x - 12, y, 24, TILE);
  g.fillStyle = '#6E7C88';
  g.strokeStyle = OUT;
  g.lineWidth = 1.6;
  for (const ox of [-10, 10]) {
    g.beginPath();
    g.roundRect(x + ox - 2.5, y - 0.5, 5, TILE + 1, 2);
    g.fill();
    g.stroke();
  }
  bolt(g, x - 8, y + 2, x + 8, y + TILE - 2, 3, Math.floor(time * 14) + tx * 3 + ty, 0.7);
  bolt(g, x + 8, y + 4, x - 8, y + TILE - 4, 3, Math.floor(time * 14) + tx * 5 + ty * 2 + 1, 0.6);
}

// ---------------- Ván gỗ sập ----------------
/** st: 0 nguyên, 1 đang rung, 2 đã rơi; t: thời gian còn lại của trạng thái */
export function drawCrumble(g: C, tx: number, ty: number, st: number, t: number, time: number) {
  let x = tx * TILE,
    y = ty * TILE;
  if (st === 2) {
    const fall = 3 - t; // đã rơi được bao lâu
    if (fall < 0.5) {
      g.save();
      g.globalAlpha = 1 - fall / 0.5;
      g.translate(x + TILE / 2, y + 7 + fall * fall * 500);
      g.rotate(fall * (tx % 2 ? 2 : -2));
      plank(g, -TILE / 2, -7);
      g.restore();
    } else {
      g.strokeStyle = 'rgba(120,80,50,0.35)';
      g.setLineDash([3, 4]);
      g.lineWidth = 1.4;
      g.strokeRect(x + 1, y + 1, TILE - 2, 12);
      g.setLineDash([]);
    }
    return;
  }
  if (st === 1) {
    x += Math.sin(time * 70 + tx) * 1.3;
    y += Math.max(0, 0.45 - t) * 4;
  }
  plank(g, x, y);
}

function plank(g: C, x: number, y: number) {
  g.fillStyle = '#C99560';
  g.strokeStyle = OUT;
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(x, y + 1, TILE, 12, 2);
  g.fill();
  g.stroke();
  g.strokeStyle = '#9C6A3C';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(x + 4, y + 5);
  g.lineTo(x + 14, y + 5);
  g.moveTo(x + 18, y + 9);
  g.lineTo(x + 28, y + 9);
  g.stroke();
  g.fillStyle = '#6B4A30';
  g.beginPath();
  g.arc(x + 4, y + 7, 1.2, 0, TAU);
  g.arc(x + TILE - 4, y + 7, 1.2, 0, TAU);
  g.fill();
}

// ---------------- Vật phẩm ----------------
export function drawItem(g: C, x: number, y: number, kind: IT, time: number, theme: number, scale = 1) {
  const bob = Math.sin(time * 3 + x * 0.1) * 2 * scale;
  g.save();
  g.translate(x, y + bob);
  g.scale(scale, scale);
  // quầng sáng
  const glow = kind === IT.Firefly ? 'rgba(255,240,120,' : kind === IT.Bubble ? 'rgba(170,225,255,' : 'rgba(120,230,170,';
  const rg = g.createRadialGradient(0, 0, 2, 0, 0, 16);
  rg.addColorStop(0, glow + '0.55)');
  rg.addColorStop(1, glow + '0)');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(0, 0, 16, 0, TAU);
  g.fill();
  g.lineJoin = 'round';
  g.strokeStyle = OUT;
  g.lineWidth = 1.6;
  if (theme === 1) {
    if (kind === IT.Beetle) {
      // Quả Châu Giáp Đỏ
      g.fillStyle = '#E0464E';
      g.beginPath();
      g.arc(0, 1, 7.5, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = '#F2C230';
      g.fillRect(-2.5, -8.5, 5, 3);
      g.strokeRect(-2.5, -8.5, 5, 3);
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.beginPath();
      g.ellipse(-3, -2, 2, 3, -0.5, 0, TAU);
      g.fill();
    } else if (kind === IT.Bubble) {
      // Quả Cầu Tuyết
      g.fillStyle = 'rgba(220,240,255,0.85)';
      g.beginPath();
      g.arc(0, -1, 8, 0, TAU);
      g.fill();
      g.stroke();
      g.fillStyle = '#fff';
      g.beginPath();
      g.ellipse(0, 4, 6, 2.5, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#B07CC6';
      g.fillRect(-6, 6, 12, 3);
      g.strokeRect(-6, 6, 12, 3);
    } else {
      // Ngôi Sao Đèn Nháy
      g.fillStyle = Math.floor(time * 6) % 2 ? '#FFE45C' : '#FFF6B8';
      star(g, 0, 0, 9);
      g.fill();
      g.stroke();
    }
    g.restore();
    return;
  }
  if (kind === IT.Beetle) {
    g.fillStyle = '#3E7F6A';
    g.beginPath();
    g.ellipse(0, 1, 7, 8, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(0, -6);
    g.lineTo(0, 9);
    g.stroke();
    g.fillStyle = '#2A2A2A';
    g.beginPath();
    g.ellipse(0, -7, 4, 3, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath();
    g.ellipse(-3, -1, 1.5, 3, 0.2, 0, TAU);
    g.fill();
  } else if (kind === IT.Bubble) {
    g.fillStyle = 'rgba(200,236,255,0.55)';
    g.strokeStyle = '#5BAFD8';
    g.beginPath();
    g.arc(0, 0, 8.5, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath();
    g.ellipse(-3, -3.5, 2.6, 1.6, -0.6, 0, TAU);
    g.fill();
  } else {
    const on = Math.sin(time * 6 + x) > -0.3;
    g.fillStyle = on ? '#FFF27A' : '#D8C860';
    g.beginPath();
    g.ellipse(-2, 2, 6, 5, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = '#4A3A2A';
    g.beginPath();
    g.arc(4.5, -1, 3.4, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.beginPath();
    g.ellipse(-1, -4, 4, 2.2, -0.4, 0, TAU);
    g.fill();
    g.strokeStyle = OUT;
    g.stroke();
  }
  g.restore();
}

// ---------------- Hiệu ứng trên ếch ----------------
/** Khiên Bông Sen quanh ếch (cx, cy: tâm) */
export function drawShield(g: C, cx: number, cy: number, left: number, time: number) {
  const fade = Math.min(1, left / 0.3);
  const r = 22 + Math.sin(time * 8) * 1;
  g.save();
  g.globalAlpha = 0.85 * fade;
  const rg = g.createRadialGradient(cx, cy, r * 0.5, cx, cy, r);
  rg.addColorStop(0, 'rgba(255,200,225,0)');
  rg.addColorStop(1, 'rgba(255,170,205,0.55)');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fill();
  g.strokeStyle = '#F57FAE';
  g.lineWidth = 1.8;
  g.stroke();
  // cánh sen xoay quanh
  g.fillStyle = '#FFD1E3';
  g.strokeStyle = OUT;
  g.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const a = time * 1.6 + (i / 5) * TAU;
    g.save();
    g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    g.rotate(a + Math.PI / 2);
    g.beginPath();
    g.moveTo(0, -5);
    g.quadraticCurveTo(4, 0, 0, 5);
    g.quadraticCurveTo(-4, 0, 0, -5);
    g.fill();
    g.stroke();
    g.restore();
  }
  g.restore();
}

/** Mê Muội: vòng sao hồng quanh đầu */
export function drawDizzy(g: C, cx: number, top: number, time: number) {
  g.fillStyle = '#FF8FC8';
  g.strokeStyle = OUT;
  g.lineWidth = 0.9;
  for (let i = 0; i < 3; i++) {
    const a = -time * 6 + (i / 3) * TAU;
    heartPath(g, cx + Math.cos(a) * 11, top - 4 + Math.sin(a) * 3.5, 2.8);
    g.fill();
    g.stroke();
  }
}

/** Đang gồng Lưỡi Đạn Nặng: k = 0..1 (đủ lực khi = 1) */
export function drawCharge(g: C, cx: number, cy: number, k: number, time: number) {
  g.save();
  g.lineWidth = 2.5;
  g.strokeStyle = k >= 1 ? `rgba(255,120,60,${0.75 + Math.sin(time * 30) * 0.25})` : 'rgba(255,200,120,0.8)';
  g.beginPath();
  g.arc(cx, cy, 20, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, k));
  g.stroke();
  if (k >= 1) {
    for (let i = 0; i < 4; i++) {
      const a = time * 12 + (i / 4) * TAU;
      g.fillStyle = '#FFB060';
      g.beginPath();
      g.arc(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, 2, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

/** Đom Đóm: ánh sáng vàng quanh ếch */
export function drawZapGuard(g: C, cx: number, cy: number, time: number) {
  for (let i = 0; i < 3; i++) {
    const a = time * 3 + (i / 3) * TAU;
    const x = cx + Math.cos(a) * 16,
      y = cy + Math.sin(a * 1.3) * 10;
    const rg = g.createRadialGradient(x, y, 0.5, x, y, 6);
    rg.addColorStop(0, 'rgba(255,250,170,1)');
    rg.addColorStop(1, 'rgba(255,240,120,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(x, y, 6, 0, TAU);
    g.fill();
  }
}

/** Bong bóng bọc quanh ếch khi đang nổi trên nước */
export function drawFloatBubble(g: C, cx: number, cy: number, left: number, time: number) {
  const r = 18 + Math.sin(time * 5) * 1.2;
  g.save();
  g.globalAlpha = left < 1 && Math.floor(time * 10) % 2 ? 0.4 : 0.9;
  g.fillStyle = 'rgba(200,236,255,0.35)';
  g.strokeStyle = '#5BAFD8';
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.beginPath();
  g.ellipse(cx - r * 0.4, cy - r * 0.45, 4, 2.2, -0.6, 0, TAU);
  g.fill();
  g.restore();
}

/**
 * Rơi xuống nước / gai, đang chới với chờ người ấy vớt: vòng đỏ nhấp nháy + 🆘 trên đầu.
 * left: phần thời gian còn lại 0..1 (vẽ vòng đếm ngược), < 0 thì không vẽ (ếch người ấy).
 */
export function drawRescue(g: C, cx: number, cy: number, left: number, time: number) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 14);
  g.save();
  g.strokeStyle = `rgba(232,72,85,${0.45 + pulse * 0.45})`;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, 19 + pulse * 2, 0, TAU);
  g.stroke();
  if (left >= 0) {
    g.strokeStyle = '#FFD84A';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, cy, 23, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, Math.min(1, left)));
    g.stroke();
  }
  g.font = '15px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('🆘', cx, cy - 32 - pulse * 2);
  g.restore();
}
