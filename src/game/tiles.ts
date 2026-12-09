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
