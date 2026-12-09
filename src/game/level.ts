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
  /** hàng rào điện của Rắn: chắn đường tới khi hạ được Rắn */
  Barrier = 8,
  /** ván gỗ sập: đứng lên một lúc là rơi, vài giây sau mọc lại */
  Crumble = 9,
}

/** Vật phẩm phòng vệ */
export enum IT {
  None = 0,
  Beetle = 1,
  Bubble = 2,
  Firefly = 3,
}

export interface ItemSpot extends Pt {
  kind: IT;
  /** > 0: đã bị ăn, còn bao lâu nữa thì mọc lại */
  gone: number;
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
  bees: Pt[];
  bflies: Pt[];
  /** chỗ Rắn Điện đứng (tâm-đáy); nhiều chỗ = Rắn lặn qua lại */
  snakes: Pt[];
  items: ItemSpot[];
  crumbles: number[];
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
  const bees: Pt[] = [];
  const bflies: Pt[] = [];
  const snakes: Pt[] = [];
  const items: ItemSpot[] = [];
  const crumbles: number[] = [];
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
        case 'Z':
          tiles[i] = T.Barrier;
          break;
        case 'x':
          tiles[i] = T.Crumble;
          crumbles.push(i);
          break;
        case 'b':
          bees.push({ x: cx, y: cy });
          break;
        case 'm':
          bflies.push({ x: cx, y: cy });
          break;
        case 'S':
          snakes.push({ x: cx, y: (y + 1) * TILE });
          break;
        case 'U':
        case 'O':
        case 'D':
          items.push({ x: cx, y: cy + 4, kind: c === 'U' ? IT.Beetle : c === 'O' ? IT.Bubble : IT.Firefly, gone: 0 });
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
    bees,
    bflies,
    snakes,
    items,
    crumbles,
    gateChannels: Math.max(maxCh, plates.reduce((m, p) => Math.max(m, p.ch + 1), 0)),
  };
}
