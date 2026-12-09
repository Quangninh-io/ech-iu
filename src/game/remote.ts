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
