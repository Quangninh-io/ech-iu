/**
 * Kẻ phá đám: Tiểu Tam Ong, Tiểu Tam Bướm và Rắn Điện, cùng các loại đạn của chúng.
 *
 * Đồng bộ: chủ phòng (slot 0) tính AI và máu Rắn, gửi ảnh chụp vị trí ~10 lần/giây
 * (`rooms/{mã}/foe`). Đạn được phát dưới dạng sự kiện lúc bắn ra, rồi hai máy tự mô phỏng
 * cùng một công thức. Mỗi máy chỉ tự kiểm tra đạn trúng ếch của mình; lưỡi/đạn nhổ ngược của
 * máy khách trúng kẻ địch thì gửi sự kiện `fhit` cho chủ phòng xử lý.
 */
import { TILE } from './constants';
import type { Level, Pt } from './level';
import type { LevelDef } from './levels';

/** Loại đạn */
export enum SH {
  Sting = 0, // mũi chích của Ong
  Bolt = 1, // tia điện ngang
  Ball = 2, // cầu sét bật nảy
  Strike = 3, // sét giáng từ trần
  Pillar = 4, // cột sét đứng lâu
  Dust = 5, // phấn Bướm
  Refl = 6, // Ếch Nam nhổ ngược
}

export interface Shot {
  id: number;
  ty: SH;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** cột sét: mép dưới; đạn nhổ ngược: loại đạn gốc */
  y1: number;
  age: number;
  b: number;
  dead: boolean;
}

/** Cột sét: báo trước bao lâu, kết thúc lúc nào */
export const COL_WARN = 0.8;
export const STRIKE_END = 1.15;
export const PILLAR_END = 3.6;

export const isZap = (ty: SH) => ty === SH.Bolt || ty === SH.Ball || ty === SH.Strike || ty === SH.Pillar;
/** Ếch Nam nuốt được rồi nhổ ngược */
export const canSwallow = (ty: SH) => ty === SH.Sting || ty === SH.Ball;
export const columnLive = (s: Shot) => s.age >= COL_WARN && s.age <= (s.ty === SH.Strike ? STRIKE_END : PILLAR_END);

type SolidAt = (x: number, y: number) => boolean;

export function makeShot(id: number, ty: SH, x: number, y: number, vx: number, vy: number, y1 = 0): Shot {
  return { id, ty, x, y, vx, vy, y1, age: 0, b: 0, dead: false };
}

export const packShot = (s: Shot) => [s.id, s.ty, r1(s.x), r1(s.y), r1(s.vx), r1(s.vy), r1(s.y1)];
export const unpackShot = (a: number[]) => makeShot(a[0], a[1], a[2], a[3], a[4], a[5], a[6] ?? 0);

/** Một bước mô phỏng đạn (bước cố định 1/60s, hai máy ra cùng kết quả) */
export function stepShot(s: Shot, dt: number, solidAt: SolidAt, lw: number, lh: number) {
  s.age += dt;
  switch (s.ty) {
    case SH.Strike:
      if (s.age > STRIKE_END) s.dead = true;
      return;
    case SH.Pillar:
      if (s.age > PILLAR_END) s.dead = true;
      return;
    case SH.Ball: {
      s.vy = Math.min(700, s.vy + 900 * dt);
      const nx = s.x + s.vx * dt;
      if (solidAt(nx + Math.sign(s.vx) * 8, s.y)) s.vx = -s.vx;
      else s.x = nx;
      const ny = s.y + s.vy * dt;
      if (s.vy > 0 && solidAt(s.x, ny + 8)) {
        s.y = Math.floor((ny + 8) / TILE) * TILE - 8;
        s.vy = -430;
        s.b++;
      } else if (s.vy < 0 && solidAt(s.x, ny - 8)) s.vy = 0;
      else s.y = ny;
      if (s.b > 4 || s.age > 7) s.dead = true;
      break;
    }
    case SH.Dust:
      s.x += (s.vx + Math.sin(s.age * 3 + s.id) * 22) * dt;
      s.vx *= Math.exp(-dt * 0.7);
      s.y += 42 * dt;
      if (solidAt(s.x, s.y + 3) || s.age > 6) s.dead = true;
      break;
    default:
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (solidAt(s.x, s.y) || s.age > 5) s.dead = true;
  }
  if (s.x < -40 || s.x > lw + 40 || s.y > lh + 40 || s.y < -300) s.dead = true;
}

/** Đạn chạm hộp (toạ độ góc trên-trái) */
export function shotHitsBox(s: Shot, bx: number, by: number, bw: number, bh: number) {
  if (s.dead) return false;
  if (s.ty === SH.Strike || s.ty === SH.Pillar) {
    if (!columnLive(s)) return false;
    return bx < s.x + 9 && bx + bw > s.x - 9 && by < s.y1 && by + bh > s.y;
  }
  const r = s.ty === SH.Ball ? 8 : s.ty === SH.Bolt ? 6 : s.ty === SH.Dust ? 5 : 4;
  const rw = s.ty === SH.Bolt ? 12 : r;
  const cx = Math.max(bx, Math.min(bx + bw, s.x)),
    cy = Math.max(by, Math.min(by + bh, s.y));
  const dx = ((s.x - cx) / rw) * r,
    dy = s.y - cy;
  return dx * dx + dy * dy < r * r;
}

// ===================================================================
//                              Ong & Bướm
// ===================================================================
export enum BS {
  Idle = 0,
  Aim = 1, // Ong phồng má / Bướm phát sáng
  Stun = 2,
}

export interface Flyer {
  hx: number;
  hy: number;
  x: number;
  y: number;
  /** đích trượt tới (máy khách) */
  tx: number;
  ty: number;
  face: number;
  st: BS;
  t: number;
  cool: number;
  ph: number;
  burst: number;
  burstT: number;
}

const flyer = (p: Pt, ph: number): Flyer => ({
  hx: p.x,
  hy: p.y,
  x: p.x,
  y: p.y,
  tx: p.x,
  ty: p.y,
  face: -1,
  st: BS.Idle,
  t: 0,
  cool: 1.5,
  ph,
  burst: 0,
  burstT: 0,
});

/** Kiểu Ong theo màn: tốc độ kim, hồi chiêu, số kim mỗi loạt, cách nhau, xoè góc, bay né */
const BEE = [
  { spd: 150, cd: 3, n: 1, gap: 0, split: 0, dodge: false },
  { spd: 150, cd: 3, n: 1, gap: 0, split: 0, dodge: false },
  { spd: 185, cd: 2.6, n: 1, gap: 0, split: 0, dodge: false },
  { spd: 185, cd: 2.8, n: 2, gap: 0.35, split: 0, dodge: false },
  { spd: 200, cd: 2.6, n: 1, gap: 0, split: 0.24, dodge: true },
  { spd: 215, cd: 2.9, n: 3, gap: 0.25, split: 0, dodge: false },
];
/** Kiểu Bướm: số hạt phấn, khoảng cách, xoè quạt, bay đón đầu */
const BFLY = [
  { n: 3, spread: 12, fan: 0, chase: false },
  { n: 3, spread: 12, fan: 0, chase: false },
  { n: 5, spread: 20, fan: 0, chase: false },
  { n: 5, spread: 6, fan: 55, chase: false },
  { n: 3, spread: 16, fan: 0, chase: true },
];

// ===================================================================
//                              Rắn Điện
// ===================================================================
export enum KS {
  Dorm = 0, // chưa xuất hiện
  Rise = 1, // trồi lên
  Idle = 2,
  Charge = 3, // tụ điện 0,8s trước khi bắn
  Stun = 4,
  Dive = 5, // lặn xuống
  Dying = 6,
  Gone = 7,
  Rage = 8, // pha 3: cuồng nộ, không trúng đòn
  Over = 9, // pha 3: quá tải, choáng
}

enum AT {
  Bolt,
  Ball,
  Pillar,
  Strike,
  Bolt2,
}

interface TierDef {
  cd: number;
  atk: AT[];
  spd: number;
  dive?: boolean;
  armor?: boolean;
  crawl?: boolean;
  chase?: boolean;
}

const TIER: TierDef[] = [
  { cd: 2.6, atk: [AT.Bolt], spd: 110 },
  { cd: 2.6, atk: [AT.Bolt], spd: 110 }, // cấp 1
  { cd: 2.4, atk: [AT.Bolt], spd: 130, dive: true }, // cấp 2
  { cd: 2.2, atk: [AT.Bolt, AT.Ball], spd: 150 }, // cấp 3
  { cd: 2.3, atk: [AT.Bolt, AT.Pillar], spd: 150, armor: true }, // cấp 4
  { cd: 2.0, atk: [AT.Strike, AT.Ball], spd: 150 }, // cấp 5
  { cd: 2.0, atk: [AT.Bolt2], spd: 170, crawl: true }, // cấp 6
  { cd: 2.2, atk: [AT.Bolt, AT.Ball], spd: 160, chase: true }, // cấp 7
  { cd: 2.3, atk: [AT.Ball, AT.Bolt], spd: 160, armor: true }, // Final (pha 1)
];

export interface Snake {
  tier: number;
  homes: Pt[];
  pos: number;
  x: number;
  y: number;
  tx: number;
  face: number;
  hp: number;
  max: number;
  st: KS;
  t: number;
  cool: number;
  atkI: number;
  armor: boolean;
  armorT: number;
  slowT: number;
  hurtT: number;
  phase: number;
  /** sàn nhiễm điện: 0 tắt, 1 báo trước, 2 đang giật */
  floor: number;
  floorT: number;
  burst: number;
  dir: number;
  ax0: number;
  ax1: number;
  trigX: number;
}

/** Final Boss: Rắn 3 đầu */
export const isBig = (k: Snake) => k.tier === 8;
/** Rắn có đang hiện ra và đánh được không */
export const snakeShown = (k: Snake) => k.st !== KS.Dorm && k.st !== KS.Gone;
export const snakeSolidish = (k: Snake) => k.st !== KS.Dorm && k.st !== KS.Gone && k.st !== KS.Dive && k.st !== KS.Rise && k.st !== KS.Dying;

/** Vùng lè lưỡi trúng Rắn (x0,y0,x1,y1) */
export function snakeHitBox(k: Snake) {
  if (isBig(k)) return { x0: k.x - 56, y0: k.y - 76, x1: k.x + 56, y1: k.y - 8 };
  const a = k.x + k.face * 32,
    b = k.x - k.face * 22;
  return { x0: Math.min(a, b), y0: k.y - 74, x1: Math.max(a, b), y1: k.y };
}

/** Các khối chạm vào là bị giật (x0,y0,x1,y1) */
export function snakeBodyBoxes(k: Snake) {
  if (isBig(k))
    return [
      { x0: k.x - 28, y0: k.y - 74, x1: k.x + 28, y1: k.y },
      { x0: k.x - 54, y0: k.y - 44, x1: k.x - 22, y1: k.y - 18 },
      { x0: k.x + 22, y0: k.y - 44, x1: k.x + 54, y1: k.y - 18 },
    ];
  const h0 = k.x + k.face * 30,
    h1 = k.x - k.face * 6;
  return [
    { x0: k.x - 22, y0: k.y - 22, x1: k.x + 22, y1: k.y },
    { x0: Math.min(h0, h1), y0: k.y - 70, x1: Math.max(h0, h1), y1: k.y - 22 },
  ];
}

export function snakeMouth(k: Snake) {
  if (isBig(k)) return { x: k.x, y: k.y - 56 };
  return { x: k.x + k.face * 26, y: k.y - 52 };
}

/** Trạng thái Rắn có đánh trúng được không */
const vulnerable = (k: Snake) => k.st === KS.Idle || k.st === KS.Charge || k.st === KS.Stun || k.st === KS.Over;

export type HitHow = 'tongue' | 'female' | 'heavy' | 'refl' | 'combo';
export const HIT_DMG: Record<HitHow, number> = { tongue: 1, female: 1, heavy: 2, refl: 1, combo: 3 };

/** Ảnh chụp gửi qua mạng */
export interface FoeSnap {
  s: number;
  b?: number[];
  m?: number[];
  k?: number[];
}

export interface FrogInfo {
  /** tâm */
  x: number;
  y: number;
  /** đáy (chân) */
  feet: number;
  facing: number;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export class Foes {
  bees: Flyer[];
  bflies: Flyer[];
  snake: Snake | null = null;
  shots: Shot[] = [];
  private beeKind: number;
  private bflyKind: number;
  private nextId: number;
  /** đạn mới bắn ra trong lượt cập nhật này (chủ phòng gửi cho máy kia) */
  spawned: Shot[] = [];
  /** có gì vừa đổi cần gửi ngay */
  dirty = false;

  constructor(
    lv: Level,
    def: LevelDef,
    host: boolean,
  ) {
    this.nextId = host ? 1 : 1_000_000;
    this.beeKind = Math.min(BEE.length - 1, def.bee ?? 1);
    this.bflyKind = Math.min(BFLY.length - 1, def.bfly ?? 1);
    this.bees = lv.bees.map((p, i) => flyer(p, i * 1.7));
    this.bflies = lv.bflies.map((p, i) => flyer(p, i * 2.3 + 1));
    const bd = def.boss;
    if (bd && lv.snakes.length) {
      const h = lv.snakes[0];
      const big = bd.tier === 8;
      this.snake = {
        tier: bd.tier,
        homes: lv.snakes,
        pos: 0,
        x: h.x,
        y: h.y,
        tx: h.x,
        face: -1,
        hp: bd.hp,
        max: bd.hp,
        st: KS.Dorm,
        t: 0,
        cool: 1.5,
        atkI: 0,
        armor: false,
        armorT: 0,
        slowT: 0,
        hurtT: 0,
        phase: big ? 1 : 0,
        floor: 0,
        floorT: 0,
        burst: 0,
        dir: -1,
        ax0: bd.arena[0] * TILE,
        ax1: (bd.arena[1] + 1) * TILE,
        trigX: (bd.trig ?? bd.arena[0]) * TILE,
      };
    }
  }

  get any() {
    return this.bees.length > 0 || this.bflies.length > 0 || !!this.snake;
  }

  /** Hàng rào điện còn bật (Rắn chưa bị hạ) */
  get barrierOn() {
    const k = this.snake;
    return !!k && k.st !== KS.Dying && k.st !== KS.Gone;
  }

  newId() {
    return this.nextId++;
  }

  private emit(ty: SH, x: number, y: number, vx: number, vy: number, y1 = 0) {
    const s = makeShot(this.newId(), ty, r1(x), r1(y), r1(vx), r1(vy), r1(y1));
    this.shots.push(s);
    this.spawned.push(s);
    return s;
  }

  // ===================== Chủ phòng: AI =====================
  hostUpdate(dt: number, frogs: FrogInfo[], solidAt: SolidAt) {
    for (const b of this.bees) this.updateBee(b, dt, frogs, solidAt);
    for (const m of this.bflies) this.updateBfly(m, dt, frogs);
    if (this.snake) this.updateSnake(this.snake, dt, frogs, solidAt);
  }

  private nearest(x: number, y: number, frogs: FrogInfo[]) {
    let best: FrogInfo | null = null,
      bd = Infinity;
    for (const f of frogs) {
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    return best;
  }

  private sight(x0: number, y0: number, x1: number, y1: number, solidAt: SolidAt) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 14);
    for (let i = 1; i < n; i++) if (solidAt(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) return false;
    return true;
  }

  private moveTo(o: Flyer, gx: number, gy: number, sp: number, dt: number) {
    const dx = gx - o.x,
      dy = gy - o.y;
    const d = Math.hypot(dx, dy);
    if (d < 0.5) return;
    const k = Math.min(1, (sp * dt) / d);
    o.x += dx * k;
    o.y += dy * k;
  }

  private updateBee(b: Flyer, dt: number, frogs: FrogInfo[], solidAt: SolidAt) {
    const P = BEE[this.beeKind];
    b.ph += dt;
    if (b.st === BS.Stun) {
      b.t -= dt;
      b.y += Math.sin(b.ph * 9) * 0.3;
      if (b.t <= 0) {
        b.st = BS.Idle;
        b.cool = 1;
        this.dirty = true;
      }
      return;
    }
    const tg = this.nearest(b.x, b.y, frogs);
    if (b.burst > 0) {
      b.burstT -= dt;
      if (b.burstT <= 0 && tg) {
        this.beeFire(b, tg, P);
        b.burst--;
        b.burstT = P.gap;
      }
    }
    if (b.st === BS.Idle) {
      let gx = b.hx + Math.sin(b.ph * 0.9) * 80,
        gy = b.hy + Math.sin(b.ph * 2.1) * 8;
      if (P.dodge) {
        gx += Math.sin(b.ph * 2.3) * 34;
        gy += Math.cos(b.ph * 1.7) * 22;
      }
      const ox = b.x;
      this.moveTo(b, gx, gy, P.dodge ? 150 : 90, dt);
      if (Math.abs(b.x - ox) > 0.05) b.face = b.x > ox ? 1 : -1;
      b.cool -= dt;
      if (b.cool <= 0 && tg) {
        const dx = tg.x - b.x,
          dy = tg.y - b.y;
        if (Math.abs(dx) < 230 && dy > -70 && dy < 300 && this.sight(b.x, b.y, tg.x, tg.y, solidAt)) {
          b.st = BS.Aim;
          b.t = 0.6;
          b.face = dx >= 0 ? 1 : -1;
          this.dirty = true;
        }
      }
    } else if (b.st === BS.Aim) {
      if (tg) b.face = tg.x >= b.x ? 1 : -1;
      b.t -= dt;
      if (b.t <= 0) {
        if (tg) {
          this.beeFire(b, tg, P);
          b.burst = P.n - 1;
          b.burstT = P.gap;
        }
        b.st = BS.Idle;
        b.cool = P.cd;
        this.dirty = true;
      }
    }
  }

  private beeFire(b: Flyer, tg: FrogInfo, P: (typeof BEE)[number]) {
    const sx = b.x + b.face * 9,
      sy = b.y + 3;
    const a = Math.atan2(tg.y - sy, tg.x - sx);
    const angs = P.split ? [a - P.split, a + P.split] : [a];
    for (const q of angs) this.emit(SH.Sting, sx, sy, Math.cos(q) * P.spd, Math.sin(q) * P.spd);
  }

  private updateBfly(m: Flyer, dt: number, frogs: FrogInfo[]) {
    const P = BFLY[this.bflyKind];
    m.ph += dt;
    if (m.st === BS.Stun) {
      m.t -= dt;
      if (m.t <= 0) {
        m.st = BS.Idle;
        m.cool = 1.2;
        this.dirty = true;
      }
      return;
    }
    const tg = this.nearest(m.x, m.y, frogs);
    if (m.st === BS.Idle) {
      if (P.chase && tg && Math.abs(tg.x - m.hx) < 12 * TILE) {
        const gx = Math.max(m.hx - 9 * TILE, Math.min(m.hx + 9 * TILE, tg.x + tg.facing * 90));
        this.moveTo(m, gx, m.hy + Math.sin(m.ph * 1.7) * 10, 80, dt);
      } else this.moveTo(m, m.hx + Math.sin(m.ph * 0.6) * 80, m.hy + Math.sin(m.ph * 1.7) * 10, 60, dt);
      m.cool -= dt;
      if (m.cool <= 0 && tg && Math.abs(tg.x - m.x) < 170 && tg.y - m.y > 0 && tg.y - m.y < 330) {
        m.st = BS.Aim;
        m.t = 0.5;
        this.dirty = true;
      }
    } else if (m.st === BS.Aim) {
      m.t -= dt;
      if (m.t <= 0) {
        const half = (P.n - 1) / 2;
        for (let k = 0; k < P.n; k++) {
          const off = k - half;
          this.emit(SH.Dust, m.x + off * P.spread, m.y + 8, half ? (off / half) * P.fan : 0, 0);
        }
        m.st = BS.Idle;
        m.cool = 3.2;
        this.dirty = true;
      }
    }
  }

  private updateSnake(k: Snake, dt: number, frogs: FrogInfo[], solidAt: SolidAt) {
    const T = TIER[k.tier] ?? TIER[1];
    if (k.st === KS.Gone) return;
    if (k.st === KS.Dorm) {
      if (frogs.some((f) => f.x >= k.trigX && f.x <= k.ax1)) {
        k.st = KS.Rise;
        k.t = 0.9;
        if (T.armor) k.armor = true;
        this.dirty = true;
      }
      return;
    }
    if (k.hurtT > 0) k.hurtT -= dt;
    if (k.slowT > 0) k.slowT -= dt;
    const kd = k.slowT > 0 ? dt * 0.5 : dt;
    const inArena = frogs.filter((f) => f.x > k.ax0 - 3 * TILE && f.x < k.ax1 + TILE);
    const tg = this.nearest(k.x, k.y - 30, inArena.length ? inArena : frogs);
    if (tg && k.st !== KS.Dive && k.st !== KS.Dying) {
      const nf = tg.x >= k.x ? 1 : -1;
      if (nf !== k.face) {
        k.face = nf;
        this.dirty = true;
      }
    }
    // giáp hồi lại
    if ((T.armor && k.tier !== 8) || (k.tier === 8 && k.phase === 1)) {
      if (!k.armor && k.armorT > 0) {
        k.armorT -= dt;
        if (k.armorT <= 0) {
          k.armor = true;
          this.dirty = true;
        }
      }
    }
    // pha 2: sàn nhiễm điện
    if (k.tier === 8 && k.phase === 2 && vulnerable(k)) {
      k.floorT -= dt;
      if (k.floorT <= 0) {
        k.floor = (k.floor + 1) % 3;
        k.floorT = k.floor === 1 ? 1.1 : k.floor === 2 ? 2.6 : 3.4;
        this.dirty = true;
      }
    }

    switch (k.st) {
      case KS.Rise:
        k.t -= dt;
        if (k.t <= 0) {
          k.st = KS.Idle;
          k.cool = 1.1;
          this.dirty = true;
        }
        break;
      case KS.Dive:
        k.t -= dt;
        if (k.t <= 0) {
          k.pos = (k.pos + 1) % k.homes.length;
          k.x = k.homes[k.pos].x;
          k.st = KS.Rise;
          k.t = 0.7;
          this.dirty = true;
        }
        break;
      case KS.Stun:
        k.t -= dt;
        if (k.t <= 0) {
          k.st = KS.Idle;
          k.cool = 0.8;
          this.dirty = true;
        }
        break;
      case KS.Dying:
        k.t -= dt;
        if (k.t <= 0) {
          k.st = KS.Gone;
          this.dirty = true;
        }
        break;
      case KS.Rage:
        k.t -= kd;
        if (k.t <= 0) {
          const y = k.y - 13;
          this.emit(SH.Bolt, k.x - 40, y, -190, 0);
          this.emit(SH.Bolt, k.x + 40, y, 190, 0);
          if (k.burst === 2) {
            // loạt giữa: thêm tia cao để không đứng yên trên lá sen được mãi
            this.emit(SH.Bolt, k.x - 40, y - 64, -170, 0);
            this.emit(SH.Bolt, k.x + 40, y - 64, 170, 0);
          }
          k.burst--;
          k.t = 0.9;
          if (k.burst <= 0) {
            k.st = KS.Over;
            k.t = 3.2;
          }
          this.dirty = true;
        }
        break;
      case KS.Over:
        k.t -= dt;
        if (k.t <= 0) {
          k.st = KS.Rage;
          k.burst = 3;
          k.t = 1.2;
          this.dirty = true;
        }
        break;
      case KS.Idle: {
        if (T.crawl) {
          k.x += k.dir * 115 * dt;
          if (k.x < k.ax0 + 48) k.dir = 1;
          if (k.x > k.ax1 - 48) k.dir = -1;
        } else if (T.chase && tg) {
          const dx = tg.x - k.x;
          if (Math.abs(dx) > 34) k.x += Math.sign(dx) * 64 * dt;
        }
        k.x = Math.max(k.ax0 + 40, Math.min(k.ax1 - 40, k.x));
        k.cool -= kd;
        if (k.cool <= 0 && inArena.length) {
          k.st = KS.Charge;
          k.t = 0.8;
          this.dirty = true;
        }
        break;
      }
      case KS.Charge:
        k.t -= kd;
        if (k.t <= 0) {
          const list = this.attacks(k, T);
          this.attack(k, list[k.atkI % list.length], T, inArena.length ? inArena : frogs, tg, solidAt);
          k.atkI++;
          k.st = KS.Idle;
          k.cool = k.tier === 8 && k.phase === 2 ? 2.4 : T.cd;
          this.dirty = true;
        }
        break;
    }
  }

  private attacks(k: Snake, T: TierDef): AT[] {
    if (k.tier === 8 && k.phase === 2) return [AT.Strike, AT.Bolt];
    return T.atk;
  }

  /** Mép trần phía trên điểm (x, y) */
  private ceilingAbove(x: number, y: number, solidAt: SolidAt) {
    let yy = y - TILE;
    while (yy > -TILE * 3 && !solidAt(x, yy)) yy -= TILE / 2;
    return yy <= -TILE * 3 ? -TILE * 3 : (Math.floor(yy / TILE) + 1) * TILE;
  }

  private attack(k: Snake, a: AT, T: TierDef, frogs: FrogInfo[], tg: FrogInfo | null, solidAt: SolidAt) {
    const floorY = k.y;
    const boltY = floorY - 13;
    switch (a) {
      case AT.Bolt:
        this.emit(SH.Bolt, k.x + k.face * 30, boltY, k.face * T.spd, 0);
        break;
      case AT.Bolt2:
        this.emit(SH.Bolt, k.x + k.face * 30, boltY, k.face * T.spd, 0);
        this.emit(SH.Bolt, k.x + k.face * 30 - k.face * 56, boltY, k.face * T.spd, 0);
        break;
      case AT.Ball: {
        const m = snakeMouth(k);
        this.emit(SH.Ball, m.x, m.y, k.face * 150, -320);
        break;
      }
      case AT.Pillar: {
        const tx = tg ? tg.x : k.x + k.face * 120;
        let x = (k.x + tx) / 2;
        x = Math.floor(x / TILE) * TILE + TILE / 2;
        x = Math.max(k.ax0 + 16, Math.min(k.ax1 - 16, x));
        this.emit(SH.Pillar, x, this.ceilingAbove(x, floorY, solidAt), 0, 0, floorY);
        break;
      }
      case AT.Strike:
        for (const f of frogs.slice(0, 2)) {
          const x = Math.max(k.ax0 + 16, Math.min(k.ax1 - 16, f.x));
          this.emit(SH.Strike, x, this.ceilingAbove(x, floorY, solidAt), 0, 0, f.feet + 2);
        }
        break;
    }
  }

  // ===================== Trúng đòn (chủ phòng xử lý) =====================
  /** Trả về: 'hit' trúng, 'clink' bị giáp/cuồng nộ chặn, 'none' không có gì */
  applyHit(w: string, i: number, how: HitHow): 'hit' | 'clink' | 'none' {
    if (w === 'b' || w === 'm') {
      const o = (w === 'b' ? this.bees : this.bflies)[i];
      if (!o) return 'none';
      o.st = BS.Stun;
      o.t = how === 'refl' ? 3 : 2;
      o.burst = 0;
      this.dirty = true;
      return 'hit';
    }
    const k = this.snake;
    if (!k || !vulnerable(k)) return k && k.st === KS.Rage ? 'clink' : 'none';
    const pierce = how === 'heavy' || how === 'refl' || how === 'combo';
    if (k.armor) {
      if (!pierce) return 'clink';
      k.armor = false;
      k.armorT = 6;
    }
    k.hp = Math.max(0, k.hp - HIT_DMG[how]);
    k.hurtT = 0.35;
    if (how === 'female') k.slowT = 1.5;
    this.dirty = true;
    if (k.hp <= 0) {
      k.st = KS.Dying;
      k.t = 1.3;
      k.floor = 0;
      k.armor = false;
      return 'hit';
    }
    if (k.tier === 8) {
      if (k.phase === 1 && k.hp <= 8) {
        k.phase = 2;
        k.armor = false;
        k.armorT = 0;
        k.floor = 0;
        k.floorT = 2;
      }
      if (k.phase === 2 && k.hp <= 4) {
        k.phase = 3;
        k.floor = 0;
        k.st = KS.Rage;
        k.burst = 3;
        k.t = 1.1;
        return 'hit';
      }
      if (k.st === KS.Over) return 'hit';
    }
    if ((TIER[k.tier] ?? TIER[1]).dive) {
      k.st = KS.Dive;
      k.t = 0.6;
    } else if (how === 'refl') {
      k.st = KS.Stun;
      k.t = 2;
    } else if (how === 'combo') {
      k.st = KS.Stun;
      k.t = 1.6;
    } else if (k.st === KS.Charge && how === 'heavy') {
      // Lưỡi Đạn Nặng cũng cắt ngang chiêu tụ điện
      k.st = KS.Stun;
      k.t = 0.8;
    }
    return 'hit';
  }

  // ===================== Đồng bộ =====================
  snapshot(seq: number): FoeSnap {
    const s: FoeSnap = { s: seq };
    if (this.bees.length) s.b = this.bees.flatMap((b) => [Math.round(b.x), Math.round(b.y), b.st, b.face]);
    if (this.bflies.length) s.m = this.bflies.flatMap((m) => [Math.round(m.x), Math.round(m.y), m.st]);
    const k = this.snake;
    if (k) s.k = [Math.round(k.x), k.st, k.hp, (k.armor ? 1 : 0) | (k.slowT > 0 ? 2 : 0), k.face, k.phase, k.floor];
    return s;
  }

  /** Máy khách nhận ảnh chụp. hurt: Rắn vừa mất máu (để nháy sáng) */
  applySnap(s: FoeSnap): { hurt: boolean } {
    const out = { hurt: false };
    const b = s.b ?? [];
    this.bees.forEach((o, i) => {
      if (b.length < i * 4 + 4) return;
      o.tx = b[i * 4];
      o.ty = b[i * 4 + 1];
      o.st = b[i * 4 + 2];
      o.face = b[i * 4 + 3];
    });
    const m = s.m ?? [];
    this.bflies.forEach((o, i) => {
      if (m.length < i * 3 + 3) return;
      o.tx = m[i * 3];
      o.ty = m[i * 3 + 1];
      o.st = m[i * 3 + 2];
    });
    const k = this.snake;
    const a = s.k;
    if (k && a && a.length >= 7) {
      if (a[2] < k.hp) {
        k.hurtT = 0.35;
        out.hurt = true;
      }
      const prevSt = k.st;
      k.tx = a[0];
      k.st = a[1];
      k.hp = a[2];
      k.armor = !!(a[3] & 1);
      k.slowT = a[3] & 2 ? 0.2 : 0;
      k.face = a[4];
      k.phase = a[5];
      k.floor = a[6];
      // vừa lặn sang chỗ khác: nhảy thẳng tới, không trượt ngang
      if (prevSt === KS.Dive && k.st !== KS.Dive) k.x = k.tx;
      if (prevSt === KS.Dorm) k.x = k.tx;
      if (k.st === KS.Charge && prevSt !== KS.Charge) k.t = 0.8;
      if (k.st === KS.Dying && prevSt !== KS.Dying) k.t = 1.3;
      if (k.st === KS.Rise && prevSt !== KS.Rise) k.t = 0.8;
      if (k.st === KS.Dive && prevSt !== KS.Dive) k.t = 0.6;
    }
    return out;
  }

  /** Máy khách: trượt mượt tới vị trí nhận được */
  smooth(dt: number) {
    const q = 1 - Math.exp(-dt * 10);
    for (const o of [...this.bees, ...this.bflies]) {
      o.ph += dt;
      if (Math.hypot(o.tx - o.x, o.ty - o.y) > 200) {
        o.x = o.tx;
        o.y = o.ty;
      }
      o.x += (o.tx - o.x) * q;
      o.y += (o.ty - o.y) * q;
    }
    const k = this.snake;
    if (k) {
      if (Math.abs(k.tx - k.x) > 200) k.x = k.tx;
      k.x += (k.tx - k.x) * q;
      if (k.hurtT > 0) k.hurtT -= dt;
      if (k.t > 0) k.t -= dt;
    }
  }
}
