import { L } from '../i18n';
import { TILE, VIEW_H, FROG_W as W, FROG_H as H, PHYS, TONGUE, GATE_DELAY, SEND_INTERVAL, FS, TS, SKINS, SKILL, COOP } from './constants';
import { parseLevel, liftY, T, IT, type Level } from './level';
import { LEVELS } from './levels';
import { Input, type FireCmd } from './input';
import { audio } from './audio';
import { RemoteFrog } from './remote';
import { TileArt, solidMask } from './tiles';
import * as D from './draw';
import * as F from './drawFoes';
import {
  Foes,
  SH,
  KS,
  BS,
  COL_WARN,
  isZap,
  canSwallow,
  makeShot,
  packShot,
  unpackShot,
  stepShot,
  shotHitsBox,
  snakeHitBox,
  snakeBodyBoxes,
  snakeShown,
  snakeSolidish,
  isBig,
  alive,
  type FoeSnap,
  type FrogInfo,
  type HitHow,
} from './foes';
import type { Room, NetEvent, NetState } from '../net/room';
import { haptic, platform } from '../native';

/** Android WebView (từ bản 158) vẽ canvas bằng CPU trên nhiều máy: làm mịn 'high' rất tốn, ảnh thu nhỏ ít nên 'low' trông gần như nhau */
const SMOOTH_Q: ImageSmoothingQuality = platform === 'android' ? 'low' : 'high';

/** Mẹo lần đầu: nút cần bấm (nhấp nháy) và hướng kéo nút LƯỠI (bàn tay minh hoạ) */
export interface TutorView {
  text: string;
  btn?: 'tongue' | 'jump' | 'shoot' | 'skill' | 'move';
  /** góc kéo nút LƯỠI (radian, 0 = sang phải); null = không cần ngắm */
  aim?: number | null;
}

type TutId = 'move' | 'river' | 'hook' | 'wall3' | 'wall4' | 'plate' | 'crumble' | 'ceil' | 'twin' | 'love' | 'lift' | 'item1' | 'item2' | 'item3' | 'bee' | 'bfly' | 'shoot' | 'snake';
interface TutSpot {
  id: TutId;
  x: number;
  y: number;
  ch?: number;
}
interface Tut extends TutorView {
  id: TutId;
  x: number;
  y: number;
  t: number;
  /** tự tắt sau bấy nhiêu giây (kẻ địch); không có = chờ tới khi làm được / vượt qua */
  max?: number;
  done: () => boolean;
}
const TUT_KEY = 'echiu-tut';
const tutSeen = (): Set<string> => {
  try {
    return new Set(JSON.parse(localStorage.getItem(TUT_KEY) || '[]'));
  } catch {
    return new Set();
  }
};
/** Bật lại toàn bộ mẹo lần đầu */
export const resetTutor = () => localStorage.removeItem(TUT_KEY);
const isTouch = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
/** tên nút nhổ để ghi trong gợi ý: cảm ứng có nút NHỔ riêng, máy tính nhổ bằng nút lưỡi */
const spitBtn = isTouch() ? 'NHỔ 💨' : 'LƯỠI';
const spitBtnEn = isTouch() ? 'SPIT 💨' : 'TONGUE';

export interface GameHooks {
  setTip(text: string | null): void;
  setFlies(got: number, total: number): void;
  setPing(ms: number | null): void;
  setInBelly(text: string | null): void;
  onExitReady(): void;
  /** ếch của mình vừa chết (trừ mạng) */
  onDie(): void;
  /** vật phẩm, kỹ năng, Mê Muội, máu Rắn */
  setStatus(s: HudStatus): void;
  /** nhấp nháy một nút trên HUD (vừa có thêm Đạn Ruồi) */
  flash?(id: 'shoot'): void;
  /** gợi ý tạm thời trong trận (vd. đánh vào Giáp Điện), hiện sec giây */
  coach?(text: string, sec: number): void;
  /** mẹo "lần đầu gặp" tại chỗ: phải làm gì để đi tiếp (null = ẩn) */
  tutor?(t: TutorView | null): void;
  /** máy vẽ không kịp (khung hình chậm kéo dài): hạ độ phân giải canvas */
  slow?(): void;
}

export interface HudStatus {
  /** các vật phẩm đang mang (IT, mang được cùng lúc cả 3 loại) và số giây còn lại của Đom Đóm */
  items: number[];
  itemT: number;
  /** Ếch Nữ: 0 không có khiên, 1 sẵn sàng, 2 đang bật, 3 đang hồi */
  skill: number;
  /** giây hồi chiêu còn lại */
  cd: number;
  dizzy: boolean;
  /** Đạn Ruồi đang có, số ruồi đã tích cho viên kế tiếp */
  shots: number;
  prog: number;
  /** đang ngậm người ấy / ngậm đạn → hiện nút NHỔ */
  spit: boolean;
  boss: { hp: number; max: number; armor: boolean; big: boolean } | null;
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
  /** đang đứng trên bục di chuyển nào (-1: không) */
  onLift = -1;
  coyote = 0;
  jumpBuf = 0;
  canCut = false;
  st = FS.Normal;
  deadT = 0;
  pulledT = 0;
  /** đang bay do người ấy nhổ sang bục kế tiếp (vùng bục): bay theo đường parabol, không điều khiển được */
  tugT = 0;
  eatenNoHoldT = 0;
  holding = false;
  launchT = 0;
  onPartner = false;
  sx = 1;
  sy = 1;
  mouthT = 0;
  t = { st: TS.Idle, ang: 0, len: 0, hx: 0, hy: 0, cd: 0, stuckT: 0, heavy: false };
  /** mục tiêu lưỡi đã khoá: -1 = người ấy, >=0 = chỉ số bông hoa, null = không */
  target: number | null = null;
  /** bắn lưỡi từ lúc đang treo: giữ nguyên vị trí tới khi lưỡi bắt được */
  hangHold = false;
  /** bông hoa vừa treo — bỏ qua khi bắn lưỡi mới */
  skipHook = -1;
  /** bất tử tạm thời (sau khi Bọ Cánh Cứng/Khiên đỡ đòn, vừa hồi sinh) */
  invT = 0;
  /** Mê Muội: đảo phím trái/phải */
  dizzyT = 0;
  /** túi vật phẩm: bit (1 << IT) — mang được nhiều loại cùng lúc */
  items = 0;
  itemT = 0;
  /** đang nổi nhờ Bong Bóng Khí */
  floatT = 0;
  floatY = 0;
  /** rơi xuống sông rộng: chới với chờ người ấy lè lưỡi vớt (không tự nhảy lên được) */
  rescueFloat = false;
  /** Khiên Bông Sen (Ếch Nữ) */
  shieldT = 0;
  shieldCd = 0;
  shieldId = 0;
  /** Ếch Nam đang ngậm đạn (loại SH), -1 = không */
  ammo = -1;
  /** vừa bị nhổ ra, chưa chạm đất (để tính Combo Đạn Tình Yêu) */
  spitFly = false;
  /** Đạn Ruồi đang có và số ruồi tích thêm cho viên kế tiếp */
  shots = 0;
  flyProg = 0;
}

/** Sông rộng: lưỡi đớp NGƯỜI ẤY ngắn (px, như nhau cho Nam/Nữ), không với tới người ấy đứng ở bờ bên kia (cách ~216px).
 *  Sông rộng 192px, nhảy được ~110-130px: người này nhảy sang, rơi xuống chới với, người kia đứng mép bờ lè lưỡi vớt.
 *  Chỉ giới hạn lúc đớp người ấy: bám hoa, đánh địch, ăn vật phẩm vẫn dùng lưỡi dài như thường. */
const TUG_TONGUE = 125;
/** Rơi xuống nước / gai (ở bất kỳ đâu) thì chới với bấy nhiêu giây chờ người ấy lè lưỡi vớt rồi mới chết */
const RESCUE_GRACE = 1.3;
/** Vùng bục: lưỡi dài gấp rưỡi để với tới người ấy đứng ở bục bên cạnh */
const LIFT_REACH = 1.5;
/** sau khi nuốt, phải đặt tay bấm lại sau bấy nhiêu ms mới nhổ */
const SPIT_LOCK_MS = 350;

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
  /** lúc vừa nuốt người ấy / nuốt đạn (performance.now) — bấm lưỡi bắt đầu trước mốc này + SPIT_LOCK_MS thì không nhổ */
  private gulpAt = 0;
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
  foes!: Foes;
  /** ván gỗ sập: chỉ số ô → trạng thái (0 nguyên, 1 rung, 2 đã rơi) */
  private crum = new Map<number, { st: number; t: number }>();
  /** đạn nhổ ngược của mình (chỉ máy mình kiểm tra trúng địch) */
  private myRefl = new Set<number>();
  private flyerSt = new WeakMap<object, number>();
  /** Cổng Đôi (cột), các ô Cầu Tình Yêu, thời gian còn mở/còn hiện */
  private twins: { x: number; y0: number; y1: number }[] = [];
  private coachAt = -99;
  private tut: Tut | null = null;
  private tutCd = 0;
  private tutDone = tutSeen();
  private tutSpots: TutSpot[] = [];
  private tutStart = { x: 0, y: 0 };
  /** đồng hồ chung (giây, theo giờ máy chủ) cho bục di chuyển */
  private liftClock = 0;
  private armorHinted = false;
  private loves: { x: number; y: number }[] = [];
  private twinT = 0;
  private loveT = 0;
  /** lệnh nhảy chưa kịp dùng (khung hình không có bước vật lý) */
  private pendingJump = false;
  /** hai ếch đang đủ gần để Cầu Tình Yêu hiện */
  private together = false;
  private foeSendT = 0;
  /** mã khiên của người ấy đã dùng để đỡ cho mình / đã thấy */
  private usedShield = 0;
  private seenShield = 0;
  private bossDown = false;
  private lastSnakeSt = -1;
  private lastStatus = '';
  /** dùng cho đạn/AI: Cổng Đôi và Cầu Tình Yêu do mỗi máy tự tính nên đạn bay xuyên qua để hai máy luôn khớp */
  private readonly solidAt = (x: number, y: number) => {
    const tx = Math.floor(x / TILE),
      ty = Math.floor(y / TILE);
    const k = ty >= 0 && ty < this.lv.h && tx >= 0 && tx < this.lv.w ? this.lv.tiles[ty * this.lv.w + tx] : -1;
    if (k === T.Twin || k === T.Love) return false;
    return this.solid(tx, ty);
  };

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
      room.onFoes((s) => this.onFoeSnap(s)),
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
  get isMale() {
    return !!SKINS[this.mySkin]?.male;
  }
  /** Lưỡi Tơ Tầm Xa của Ếch Nữ dài hơn */
  private tongueMax() {
    const base = this.isMale ? TONGUE.max : TONGUE.max * SKILL.femaleReach;
    // vùng bục: lưỡi dài gấp rưỡi để với tới người ấy ở bục bên cạnh
    return this.tugKind() === 'lift' ? base * LIFT_REACH : base;
  }

  /** Tầm lưỡi đớp được người ấy: ở sông rộng thì ngắn (bám hoa / đánh địch vẫn theo tongueMax) */
  private partnerReach() {
    return this.tugKind() === 'river' ? Math.min(TUG_TONGUE, this.tongueMax()) : this.tongueMax();
  }

  // ===================== Vùng bục: bắt buộc nuốt rồi nhổ nhau sang bục kế tiếp =====================
  /** các chỗ đứng trong từng vùng bục (đất, đỉnh cột, bục di chuyển), xếp theo x */
  private tugSpots: { x0: number; x1: number; y: number; lift: number }[][] = [];
  private tugCount = 0;

  private zoneAt(x: number) {
    return this.lv.tugZones.findIndex((z) => x >= z.x0 && x <= z.x1);
  }

  /** mình hoặc người ấy đang trong vùng nhảy cóc → nhổ người ấy = bay thẳng sang chỗ đứng kế tiếp */
  private tugMode() {
    return this.tugKind() !== null;
  }

  /**
   * Kiểu vùng đang ở: 'lift' (bục: lưỡi dài, đớp được người ấy đang đứng),
   * 'river' (sông rộng: lưỡi ngắn, chỉ đớp được người ấy lúc đang nhảy), null (ngoài vùng).
   * Bục ưu tiên hơn sông khi hai vùng sát nhau.
   */
  private tugKind(): 'lift' | 'river' | null {
    const lv = this.lv;
    if (!lv.tugZones.length) return null;
    const rv = this.remote.view;
    const xs = [this.centerOf(this.f).x];
    if (rv) xs.push(this.centerOf(rv).x);
    if (!xs.some((x) => this.zoneAt(x) >= 0)) return null;
    if (xs.some((x) => lv.lifts.some((l) => x >= l.x - 5.5 * TILE && x <= l.x + l.w + 5.5 * TILE))) return 'lift';
    if (xs.some((x) => lv.rivers.some((r) => x >= r.x0 - 3.5 * TILE && x <= r.x1 + 3.5 * TILE))) return 'river';
    // mép vùng: theo bục / sông gần nhất
    const x = xs[0];
    const dl = Math.min(Infinity, ...lv.lifts.map((l) => Math.abs(l.x + l.w / 2 - x)));
    const dr = Math.min(Infinity, ...lv.rivers.map((r) => Math.abs((r.x0 + r.x1) / 2 - x)));
    return dl <= dr ? 'lift' : 'river';
  }

  private buildTugSpots() {
    const lv = this.lv;
    this.tugSpots = lv.tugZones.map((z) => {
      const spots: { x0: number; x1: number; y: number; lift: number }[] = [];
      let run: { x0: number; x1: number; y: number; lift: number } | null = null;
      for (let tx = Math.floor(z.x0 / TILE); tx <= Math.floor(z.x1 / TILE); tx++) {
        // mặt đứng đầu tiên có ô trống phía trên (bỏ qua trần đá ở màn có trần)
        let top = -1,
          air = false;
        for (let y = 0; y < lv.h; y++) {
          const k = lv.tiles[y * lv.w + tx];
          if (k === T.Empty) {
            air = true;
            continue;
          }
          if (!air) continue;
          if (k === T.Solid || k === T.OneWay || k === T.Crumble) top = y;
          break;
        }
        if (top >= 0 && run && run.y === top * TILE && run.x1 === tx * TILE) run.x1 += TILE;
        else {
          run = top >= 0 ? { x0: tx * TILE, x1: (tx + 1) * TILE, y: top * TILE, lift: -1 } : null;
          if (run) spots.push(run);
        }
      }
      lv.lifts.forEach((l, i) => {
        if (l.x >= z.x0 && l.x + l.w <= z.x1) spots.push({ x0: l.x, x1: l.x + l.w, y: 0, lift: i });
      });
      return spots.sort((a, b) => a.x0 - b.x0);
    });
  }

  /**
   * Vùng bục: đang ngậm người ấy mà nhổ → tính đường bay parabol để người ấy đáp đúng chỗ đứng kế tiếp
   * (đất / đỉnh cột / bục di chuyển — tính cả bục sẽ ở đâu lúc người ấy tới). null: không có chỗ kế tiếp → nhổ thường.
   */
  private tugLanding(dir: number, px: number, py: number) {
    const next = this.tugNext(dir);
    if (!next) return null;
    const tx = (next.x0 + next.x1) / 2 - W / 2;
    const dist = Math.hypot(tx - px, next.y - H - py);
    const T = r1(Math.min(0.95, Math.max(0.45, 0.38 + dist / 900)) * 100) / 100;
    const lift = next.lift >= 0 ? this.lv.lifts[next.lift] : null;
    const ty = (lift ? liftY(lift, this.liftClock + T) : next.y) - H - 1;
    return { vx: (tx - px) / T, vy: (ty - py) / T - 0.5 * PHYS.gravity * T, T, tx: r1(tx), ty: next.y, li: next.lift };
  }

  /** Chỗ đứng kế tiếp theo hướng dir (trong vùng nhảy cóc mình đang đứng), null nếu không có */
  private tugNext(dir: number) {
    const f = this.f;
    const me = this.centerOf(f);
    const zi = this.zoneAt(me.x);
    if (zi < 0) return null;
    const spots = this.tugSpots[zi];
    let cur = f.onLift >= 0 ? spots.findIndex((sp) => sp.lift === f.onLift) : spots.findIndex((sp) => sp.lift < 0 && me.x >= sp.x0 - 6 && me.x <= sp.x1 + 6);
    if (cur < 0) {
      let bd = Infinity;
      spots.forEach((sp, i) => {
        const d = Math.abs((sp.x0 + sp.x1) / 2 - me.x);
        if (d < bd) {
          bd = d;
          cur = i;
        }
      });
    }
    return spots[cur + dir] ?? null;
  }

  /** Hướng nhổ trái/phải theo hướng ngắm (ngắm thẳng đứng thì theo hướng mặt) */
  private tugDir(a: number) {
    const c = Math.cos(a);
    return c > 0.15 ? 1 : c < -0.15 ? -1 : this.f.facing;
  }

  /** Có chỗ đứng kế tiếp để nhổ người ấy sang không (có thì chỉ nhổ ngang, người ấy bay đáp đúng chỗ) */
  private tugSpitOn(a: number) {
    return this.tugMode() && !!this.tugNext(this.tugDir(a));
  }

  load(levelIndex: number, seq: number) {
    this.levelIndex = levelIndex;
    this.seq = seq;
    this.lv = parseLevel(LEVELS[levelIndex]);
    this.liftClock = this.room.store.serverNow() / 1000;
    for (const l of this.lv.lifts) l.y = l.py = liftY(l, this.liftClock);
    this.foes = new Foes(this.lv, LEVELS[levelIndex], this.room.isHost);
    this.crum = new Map(this.lv.crumbles.map((i) => [i, { st: 0, t: 0 }]));
    this.myRefl.clear();
    this.foeSendT = 0;
    this.usedShield = this.seenShield = 0;
    this.bossDown = false;
    this.lastSnakeSt = -1;
    this.lastStatus = '';
    const n = this.lv.gateChannels;
    this.chanActive = new Array(n).fill(false);
    this.chanTimer = new Array(n).fill(0);
    this.chanPressed = new Array(n).fill(false);
    // Cổng Đôi (gom theo cột) và Cầu Tình Yêu
    this.twins = [];
    this.armorHinted = false;
    this.tut = null;
    this.tutCd = 1.2;
    this.hooks.tutor?.(null);
    this.loves = [];
    this.twinT = this.loveT = 0;
    for (let x = 0; x < this.lv.w; x++) {
      let y0 = -1;
      for (let y = 0; y <= this.lv.h; y++) {
        const k = y < this.lv.h ? this.lv.tiles[y * this.lv.w + x] : -1;
        if (k === T.Love) this.loves.push({ x: x * TILE + TILE / 2, y: y * TILE });
        if (k === T.Twin && y0 < 0) y0 = y;
        if (k !== T.Twin && y0 >= 0) {
          this.twins.push({ x: x * TILE + TILE / 2, y0: y0 * TILE, y1: y * TILE });
          y0 = -1;
        }
      }
    }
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
    this.buildTutSpots();
    this.buildTugSpots();
    this.tugCount = 0;
    this.dirty = true;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastFrame = performance.now();
    // Đo tốc độ khung hình thật để hạ độ phân giải trên máy yếu. Dùng TRUNG VỊ khoảng cách khung trong 4 giây:
    // vài lần khựng (tải ảnh, quảng cáo, chạm) không được tính là "máy chậm" — chỉ chậm đều đặn (< ~38 hình/giây) mới báo.
    const gaps: number[] = [];
    let span = 0;
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      const raw = (now - this.lastFrame) / 1000;
      const dt = Math.min(0.05, raw);
      this.lastFrame = now;
      if (this.phase === 'play' && raw < 0.25 && document.visibilityState === 'visible') {
        gaps.push(raw);
        span += raw;
        if (span > 4) {
          gaps.sort((a, b) => a - b);
          if (gaps[gaps.length >> 1] > 1 / 38) this.hooks.slow?.();
          gaps.length = 0;
          span = 0;
        }
      } else {
        gaps.length = 0;
        span = 0;
      }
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

    // màn hình 120Hz (nhiều máy Android): có khung hình không có bước vật lý nào,
    // nên giữ lệnh nhảy lại tới bước vật lý kế tiếp thay vì bỏ mất
    let jump = this.input.consumeJump() || this.pendingJump;
    const fire = this.input.consumeFire();
    if (fire && this.phase === 'play') this.fire(fire);
    if (this.input.consumeSkill() && this.phase === 'play') this.useSkill();
    if (this.input.consumeShoot() && this.phase === 'play') this.shootFly();
    if (!this.room.isHost) this.foes.smooth(dt);

    this.acc += dt;
    const step = 1 / 60;
    // bám giờ máy chủ: lệch nhiều thì nhảy thẳng tới, lệch ít thì kéo dần cho bục không giật
    const lt = this.room.store.serverNow() / 1000 - this.acc;
    const ld = lt - this.liftClock;
    this.liftClock += Math.abs(ld) > 0.5 ? ld : ld * 0.05;
    let n = 0;
    while (this.acc >= step && n < 4) {
      this.updateChannels(step);
      this.stepLifts(step);
      this.prevPos.x = this.f.x;
      this.prevPos.y = this.f.y;
      this.stepLocal(step, jump);
      const sp = this.spitPredict;
      if (sp) {
        this.spPrev.x = sp.f.x;
        this.spPrev.y = sp.f.y;
      }
      this.stepSpitPredict(step);
      this.stepFoes(step);
      jump = false;
      this.acc -= step;
      n++;
    }
    this.pendingJump = jump;
    if (n === 4) this.acc = 0;
    this.alpha = Math.min(1, this.acc / step);

    this.updateMisc(dt);
    this.observeFoes(dt);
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
    if (k === T.Barrier) return !!this.foes?.barrierOn;
    if (k === T.Crumble) return (this.crum.get(i)?.st ?? 0) !== 2;
    if (k === T.Twin) return this.twinT <= 0;
    if (k === T.Love) return this.loveT > 0;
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
    if (pf.tugT > 0) {
      // bay parabol sang bục kế tiếp (giống hệt máy người ấy, xem stepLocal)
      pf.tugT -= dt;
      pf.vy += PHYS.gravity * dt;
    } else {
      pf.vx = approach(pf.vx, 0, (pf.grounded ? PHYS.friction : PHYS.airFriction * (pf.launchT > 0 ? 0.3 : 1)) * dt);
      pf.vy = Math.min(PHYS.maxFall, pf.vy + PHYS.gravity * dt);
    }
    this.moveX(dt, pf);
    const wasG = pf.grounded,
      landVy = pf.vy;
    this.moveY(dt, pf, this.f.st === FS.Normal ? this.f : null, false);
    if (pf.tugT > 0 && pf.grounded) {
      pf.tugT = 0;
      pf.vx = 0;
    }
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
    const x = rv.x + this.remoteBlend.x + r.x;
    let y = rv.y + this.remoteBlend.y + r.y - (this.remoteGlued ? this.myHeadLift() : 0);
    // người ấy đứng trên bục di chuyển: vị trí qua mạng trễ nên trông lơ lửng/lún → đặt đúng mặt bục
    const ol = this.remoteLift();
    if (ol && !this.remoteGlued) y = ol.py + (ol.y - ol.py) * this.alpha - H;
    else if (rv.g && !this.remoteGlued && rv.st === FS.Normal)
      for (const l of this.lv.lifts) {
        const ly = l.py + (l.y - l.py) * this.alpha;
        if (x + W - 4 > l.x && x + 4 < l.x + l.w && Math.abs(y + H - ly) < 16) {
          y = ly - H;
          break;
        }
      }
    return { x, y };
  }

  /** Bục người ấy đang đứng (máy người ấy báo), null nếu không đứng trên bục */
  private remoteLift() {
    const rv = this.remote.view;
    if (!rv || rv.st !== FS.Normal || rv.ol === undefined || !rv.g) return null;
    const l = this.lv.lifts[rv.ol];
    if (!l || rv.x + W - 4 <= l.x || rv.x + 4 >= l.x + l.w) return null;
    return l;
  }

  /** Đầu người ấy để mình đứng lên: đang trên bục thì lấy mặt bục trên máy mình (vị trí qua mạng bị trễ) */
  private partnerPlat(): { x: number; y: number } | null {
    if (!this.partnerSolid()) return null;
    const rv = this.remote.view!;
    const l = this.remoteLift();
    return l ? { x: rv.x, y: l.y - H } : rv;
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

  /** Bục di chuyển: tính vị trí theo đồng hồ chung, rồi chở ếch đang đứng trên bục theo */
  private stepLifts(dt: number) {
    const lifts = this.lv.lifts;
    if (!lifts.length) return;
    this.liftClock += dt;
    for (const l of lifts) {
      l.py = l.y;
      l.y = liftY(l, this.liftClock);
    }
    const carry = (f: LocalFrog) => {
      const l = f.onLift >= 0 && f.grounded ? lifts[f.onLift] : null;
      if (!l) return;
      const dy = l.y - l.py;
      // bị trần chặn thì thôi không chở (ếch rơi xuyên qua bục, không bị kẹp)
      if (!(dy < 0 && this.boxSolid(f.x, f.y + dy))) f.y += dy;
    };
    if (this.f.st === FS.Normal) carry(this.f);
    if (this.spitPredict) carry(this.spitPredict.f);
  }

  /** plat: đầu ếch kia (đứng lên được); fx: có hiệu ứng bụi/âm thanh (tắt khi chỉ mô phỏng) */
  private moveY(dt: number, f: LocalFrog = this.f, plat: { x: number; y: number } | null = this.partnerPlat(), fx = true) {
    const prevBottom = f.y + H;
    const wasGrounded = f.grounded;
    const landingVy = f.vy;
    f.y += f.vy * dt;
    f.grounded = false;
    f.onPartner = false;
    f.onLift = -1;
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
      // bục di chuyển: đứng được từ trên (bục đang đi lên thì tính cả đoạn nó vừa nhích lên)
      const lifts = this.lv.lifts;
      for (let i = 0; i < lifts.length && !f.grounded; i++) {
        const l = lifts[i];
        if (f.x + W - 4 <= l.x || f.x + 4 >= l.x + l.w) continue;
        // đang bay theo đường nhổ tới bục: nới dung sai vài px (lệch giờ giữa 2 máy)
        if (prevBottom <= Math.max(l.y, l.py) + (f.tugT > 0 ? 8 : 2) && f.y + H >= l.y) {
          f.y = l.y - H;
          f.vy = 0;
          f.grounded = true;
          f.onLift = i;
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

  /** Hai ếch có đang ở bên nhau không (người ấy đang bị nuốt / đang ngậm người ấy cũng tính) */
  private coopPair() {
    const rv = this.remote.view;
    const f = this.f;
    if (!rv || rv.st === FS.Dead || f.st === FS.Dead) return null;
    const a = this.centerOf(f),
      b = this.centerOf(rv);
    if (f.st === FS.Eaten || rv.st === FS.Eaten) return { a, b: a, d: 0 };
    return { a, b, d: Math.hypot(a.x - b.x, a.y - b.y) };
  }

  /** Cổng Đôi và Cầu Tình Yêu (mỗi máy tự tính theo vị trí hai ếch) */
  private updateCoop(dt: number) {
    if (!this.twins.length && !this.loves.length) return;
    const p = this.coopPair();
    let changed = false;
    if (this.loves.length) {
      const on = this.loveT > 0;
      this.together = !!p && p.d < COOP.loveR;
      if (this.together) this.loveT = COOP.loveGrace;
      else this.loveT = Math.max(0, this.loveT - dt);
      if (on !== this.loveT > 0) changed = true;
    }
    if (this.twins.length) {
      const open = this.twinT > 0;
      const near = (q: { x: number; y: number }, g: { x: number; y0: number; y1: number }) =>
        Math.abs(q.x - g.x) < COOP.twinDx && q.y > g.y0 - COOP.twinDy && q.y < g.y1 + COOP.twinDy;
      if (p && this.twins.some((g) => near(p.a, g) && near(p.b, g))) this.twinT = COOP.twinGrace;
      else this.twinT = Math.max(0, this.twinT - dt);
      if (open !== this.twinT > 0) changed = true;
    }
    if (changed) {
      audio.play('gate');
      this.pushOut();
    }
  }

  private updateChannels(dt: number) {
    this.updateCoop(dt);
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
        if (k === T.Gate || k === T.Twin) f.x = cx < tx * TILE + TILE / 2 ? tx * TILE - W : (tx + 1) * TILE;
        else if (k === T.Bridge || k === T.Love) {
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
    if (!rv || rv.st !== FS.Normal || this.spitPredict || this.f.st !== FS.Normal) return false;
    return true;
  }

  /** Vùng nhảy cóc chỉ nhổ ngang khi có chỗ đứng kế tiếp */
  private tugSpitAngle(a: number) {
    return this.tugDir(a) > 0 ? 0 : Math.PI;
  }

  private stepLocal(dt: number, jump: boolean) {
    const f = this.f;
    const inp = this.input;
    f.sx += (1 - f.sx) * Math.min(1, dt * 12);
    f.sy += (1 - f.sy) * Math.min(1, dt * 12);
    if (f.mouthT > 0) f.mouthT -= dt;
    const rv = this.remote.view;
    this.tickEffects(dt);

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

    let move = this.phase === 'play' ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0;
    // Mê Muội: phấn Bướm đảo phím trái/phải
    if (f.dizzyT > 0) move = -move;
    const t = f.t;
    if (t.cd > 0) t.cd -= dt;
    if (f.launchT > 0) f.launchT -= dt;

    if (f.floatT > 0) {
      this.stepFloat(dt, move, jump);
      this.stepTongue(dt);
      this.checkFoes();
      this.checkPickups();
      return;
    }

    if (f.tugT > 0) {
      // bay theo lưỡi người ấy kéo: parabol tính sẵn để đáp đúng bục kế tiếp
      f.tugT -= dt;
      f.vy += PHYS.gravity * dt;
      this.moveX(dt);
      this.moveY(dt);
      if (f.grounded) {
        f.tugT = 0;
        f.vx = 0;
      }
      this.stepTongue(dt);
      this.checkHazards();
      this.checkFoes();
      this.checkPickups();
      return;
    }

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
    if (f.grounded) f.spitFly = false;

    this.stepTongue(dt);
    this.checkHazards();
    this.checkFoes();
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
          if (rv && this.canGrabPartner() && t.len <= this.partnerReach()) {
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
          // lưỡi quét qua ruồi là đớp luôn, lưỡi vẫn bay tiếp (không cản bám hoa / đớp người ấy phía sau)
          this.lv.flies.forEach((fl, fi) => {
            if (!fl.taken && Math.hypot(px - fl.x, py - fl.y) < 14) this.takeFly(fi);
          });
          const hook = this.lv.hooks.find((h, hi) => hi !== f.skipHook && Math.hypot(px - h.x, py - h.y) < TONGUE.hookRadius);
          if (!hook && this.tongueTouch(px, py)) {
            t.st = TS.Back;
            this.dirty = true;
            break;
          }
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
          if ((t.len > 12 && this.solid(Math.floor(px / TILE), Math.floor(py / TILE))) || t.len >= this.tongueMax()) {
            t.st = TS.Back;
            this.dirty = true;
            break;
          }
        }
        break;
      }
      case TS.Back:
        t.len -= TONGUE.back * (this.isMale ? 1 : SKILL.femaleBack) * dt;
        if (t.len <= 0) {
          t.len = 0;
          t.st = TS.Idle;
          t.cd = 0.03;
          this.dirty = true;
        }
        break;
      case TS.Reel:
        t.len -= TONGUE.reel * dt;
        if (t.len <= 4) {
          t.len = 0;
          t.st = TS.Idle;
          t.cd = 0.1;
          f.holding = true;
          this.gulpAt = performance.now();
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
    const consider = (x: number, y: number, bonus: number, target: number, reach = this.tongueMax()) => {
      const d = Math.hypot(x - m.x, y - m.y);
      if (d > reach + 6 || d < 4) return;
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
      consider(c.x, c.y, 10, -1, this.partnerReach());
    }
    const t = this.f.t;
    this.lv.hooks.forEach((h, i) => {
      if ((t.st === TS.Hang || t.st === TS.Pull) && h.x === t.hx && h.y === t.hy) return;
      consider(h.x, h.y, 0, i);
    });
    // kẻ địch và vật phẩm (-2: không khoá theo)
    for (const p of this.foeTargets()) consider(p.x, p.y, p.bonus, -2);
    for (const it of this.lv.items) if (it.gone <= 0 && !this.hasItem(it.kind)) consider(it.x, it.y, 2, -2);
    // ruồi: ưu tiên thấp nhất (người ấy / hoa / địch gần hướng ngắm vẫn được chọn trước)
    for (const fl of this.lv.flies) if (!fl.taken) consider(fl.x, fl.y, -4, -2);
    const b = best as { a: number; target: number } | null;
    return b ? { a: b.a, target: b.target < -1 ? null : b.target } : { a: base, target: null };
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
    const mouthFull = f.ammo >= 0 || f.holding;
    // Cảm ứng: nhổ bằng nút NHỔ riêng, nút LƯỠI chỉ lè lưỡi
    if (cmd.kind === 'spit' && !mouthFull) return;
    if (cmd.kind === 'tongue' && mouthFull) return;
    // Bàn phím/chuột vẫn chung 1 nút: lần bấm vội ngay lúc vừa nuốt không tính là nhổ
    if (!cmd.kind && mouthFull && performance.now() - cmd.held * 1000 < this.gulpAt + SPIT_LOCK_MS) return;
    if (f.ammo >= 0) {
      this.spitShot(ang);
      return;
    }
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
    } else if (t.st === TS.Back && t.len < this.tongueMax() * 0.85) {
      // lè lưỡi liên tục: đang thu lưỡi về mà bấm tiếp thì bắn luôn lưỡi mới
      t.st = TS.Idle;
      t.len = 0;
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
    t.heavy = this.isMale && cmd.held >= SKILL.heavyHold;
    audio.play(t.heavy ? 'heavy' : 'tongue');
    this.dirty = true;
  }

  private spit(a: number) {
    const f = this.f;
    const tugOn = this.tugSpitOn(a);
    if (tugOn) a = this.tugSpitAngle(a);
    const m = this.mouth();
    let px = m.x - W / 2 + Math.cos(a) * 8,
      py = m.y - H / 2 + Math.sin(a) * 8;
    if (this.boxSolid(px, py)) {
      px = f.x;
      py = f.y - 2;
      if (this.boxSolid(px, py)) py = f.y;
    }
    let vx = Math.cos(a) * TONGUE.spit,
      vy = Math.sin(a) * TONGUE.spit;
    // vùng nhảy cóc: nhổ người ấy bay thẳng sang chỗ đứng kế tiếp theo hướng ngắm
    const tug = tugOn ? this.tugLanding(this.tugDir(a), r1(px), r1(py)) : null;
    if (tug) {
      vx = tug.vx;
      vy = tug.vy;
      this.tugCount++;
      this.hearts(m.x, m.y - 10, 4);
    }
    this.room.sendEvent(
      tug
        ? { k: 'spit', s: this.seq, x: r1(px), y: r1(py), vx: r1(vx), vy: r1(vy), T: tug.T, tx: tug.tx, ty: tug.ty, li: tug.li, at: Math.round(this.room.store.serverNow()) }
        : { k: 'spit', s: this.seq, x: r1(px), y: r1(py), vx: r1(vx), vy: r1(vy) },
    );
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
    if (tug) pf.tugT = tug.T + 0.3;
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
    f.items = 0;
    f.itemT = f.floatT = f.dizzyT = f.shieldT = 0;
    f.rescueFloat = false;
    f.ammo = -1;
    f.spitFly = false;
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
    f.t = { st: TS.Idle, ang: 0, len: 0, hx: 0, hy: 0, cd: 0, stuckT: 0, heavy: false };
    f.floatT = 0;
    f.rescueFloat = false;
    f.ammo = -1;
    f.spitFly = false;
    f.dizzyT = 0;
    f.invT = initial ? 0 : 1.2;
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
        if (k === T.SpikeUp && hit(px + 3, py + 14, TILE - 6, TILE - 14)) {
          if (f.invT > 0) continue;
          // có Khiên / Bọ Cánh Cứng thì đỡ như thường; không thì chới với trên gai chờ người ấy vớt
          if (this.canBlockHit()) return void this.hurt('spike');
          return this.startRescue(py + 10 - H);
        }
        if (k === T.SpikeDown && hit(px + 3, py, TILE - 6, 24)) return void this.hurt('spike');
      }
    // nước: kiểm tra điểm gần chân
    const cx = Math.floor((f.x + W / 2) / TILE),
      cy = Math.floor((f.y + H - 8) / TILE);
    if (cx >= 0 && cx < lv.w && cy >= 0 && cy < lv.h && lv.tiles[cy * lv.w + cx] === T.Water) {
      const above = cy > 0 ? lv.tiles[(cy - 1) * lv.w + cx] : 0;
      if (above === T.Water || f.y + H - 8 > cy * TILE + 8) {
        if (this.hasItem(IT.Bubble)) return this.startFloat(cx, cy);
        // không có Bong Bóng: chới với trên mặt nước chờ người ấy vớt
        let top = cy;
        while (top > 0 && lv.tiles[(top - 1) * lv.w + cx] === T.Water) top--;
        for (let i = 0; i < 10; i++)
          this.particles.push({
            x: f.x + W / 2,
            y: top * TILE + 8,
            vx: (Math.random() - 0.5) * 160,
            vy: -Math.random() * 220,
            life: 0.6,
            max: 0.6,
            kind: 'drop',
            color: '#BFE6F5',
            size: 2.5,
            g: 700,
          });
        return this.startRescue(top * TILE + 12 - H);
      }
    }
  }

  private checkPickups() {
    const f = this.f;
    if (f.st !== FS.Normal) return;
    const c = this.centerOf(f);
    this.lv.flies.forEach((fl, i) => {
      if (!fl.taken && Math.hypot(fl.x - c.x, fl.y - c.y) <= 19) this.takeFly(i);
    });
    this.lv.items.forEach((it, i) => {
      if (it.gone <= 0 && Math.hypot(it.x - c.x, it.y - c.y) < 20) this.takeItem(i);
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

  /** Ăn ruồi (chạm vào hoặc lè lưỡi đớp) */
  private takeFly(i: number) {
    const fl = this.lv.flies[i];
    if (!fl || fl.taken) return;
    fl.taken = true;
    this.room.sendEvent({ k: 'fly', s: this.seq, i });
    audio.play('fly');
    this.sparks(fl.x, fl.y);
    this.updateFliesHud();
    this.gainFly();
  }

  /** Mỗi `fliesPerShot` con ruồi tự ăn được 1 viên Đạn Ruồi */
  private gainFly() {
    const f = this.f;
    if (f.shots >= SKILL.maxShots) return;
    f.flyProg++;
    if (f.flyProg < SKILL.fliesPerShot) return;
    f.flyProg = 0;
    f.shots++;
    audio.play('item');
    const c = this.centerOf(f);
    this.sparks(c.x, c.y - 22);
    this.hooks.flash?.('shoot');
  }

  /** Bắn Đạn Ruồi: tự ngắm Ong/Bướm gần nhất (không có thì Rắn, rồi thẳng phía trước) */
  private shootFly() {
    const f = this.f;
    if (f.shots <= 0 || f.st !== FS.Normal) return;
    const fo = this.foes;
    const m = this.mouth();
    let best: { x: number; y: number } | null = null,
      bd = 520;
    for (const o of [...fo.bees, ...fo.bflies]) {
      if (!alive(o)) continue;
      const d = Math.hypot(o.x - m.x, o.y - m.y);
      if (d < bd) {
        bd = d;
        best = o;
      }
    }
    const k = fo.snake;
    if (!best && k && snakeSolidish(k)) {
      const h = snakeHitBox(k);
      const p = { x: (h.x0 + h.x1) / 2, y: h.y0 + 20 };
      if (Math.hypot(p.x - m.x, p.y - m.y) < 420) best = p;
    }
    const a = best ? Math.atan2(best.y - m.y, best.x - m.x) : f.facing > 0 ? 0 : Math.PI;
    const sp = SKILL.flyShotSpeed;
    const s = makeShot(fo.newId(), SH.Fly, r1(m.x), r1(m.y), r1(Math.cos(a) * sp), r1(Math.sin(a) * sp));
    fo.shots.push(s);
    this.myRefl.add(s.id);
    this.room.sendEvent({ k: 'shot', s: this.seq, l: [packShot(s)] });
    f.shots--;
    f.mouthT = 0.3;
    f.sx = 0.8;
    f.sy = 1.2;
    if (Math.cos(a) > 0.15) f.facing = 1;
    else if (Math.cos(a) < -0.15) f.facing = -1;
    audio.play('spit');
    haptic('light');
    this.dirty = true;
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
        // đang chới với dưới sông: được vớt
        f.floatT = 0;
        f.rescueFloat = false;
        f.onPartner = false;
        f.vx = f.vy = 0;
        audio.play('tongue');
        haptic('medium');
        this.dirty = true;
        break;
      }
      case 'tug': {
        if (f.st !== FS.Normal || f.holding) return;
        const T = Math.max(0.3, e.T);
        f.t.st = TS.Idle;
        f.t.len = 0;
        f.hangHold = false;
        f.floatT = 0;
        f.rescueFloat = false;
        f.vx = (e.tx - f.x) / T;
        f.vy = (e.ty - f.y) / T - 0.5 * PHYS.gravity * T;
        f.tugT = T + 0.3;
        f.grounded = false;
        f.onLift = -1;
        f.onPartner = false;
        f.sx = 0.75;
        f.sy = 1.25;
        this.tugCount++;
        audio.play('spit');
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
        f.spitFly = true;
        if (e.T) {
          // vùng bục: bay theo parabol để đáp đúng bục kế tiếp, không điều khiển được giữa chừng.
          // Sự kiện tới trễ (mạng) mà bục vẫn chạy → tính lại đường bay theo bục trên máy mình,
          // vẫn đáp đúng lúc máy người nhổ dự đoán (trừ phần trễ), không thì ếch hụt chui xuống dưới bục
          let T = e.T;
          if (e.tx !== undefined && e.ty !== undefined && e.at !== undefined) {
            const late = Math.max(0, (this.room.store.serverNow() - e.at) / 1000);
            T = Math.max(0.25, e.T - late);
            const lift = e.li !== undefined && e.li >= 0 ? this.lv.lifts[e.li] : null;
            const ty = (lift ? liftY(lift, this.liftClock + T) : e.ty) - H - 1;
            f.vx = (e.tx - f.x) / T;
            f.vy = (ty - f.y) / T - 0.5 * PHYS.gravity * T;
          }
          f.tugT = T + 0.3;
          f.onLift = -1;
          f.onPartner = false;
          this.tugCount++;
          haptic('medium');
        }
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
      case 'shot': {
        const fresh = [];
        for (const a of e.l) {
          if (!Array.isArray(a) || this.foes.shots.some((s) => s.id === a[0])) continue;
          const s = unpackShot(a);
          this.foes.shots.push(s);
          fresh.push(s);
        }
        this.shotSfx(fresh);
        break;
      }
      case 'gone':
        for (const s of this.foes.shots) if (s.id === e.id) s.dead = true;
        break;
      case 'fhit':
        if (this.room.isHost) {
          const r = this.foes.applyHit(e.w, e.i, e.h as HitHow);
          this.hitFx(e.w, e.i, e.h as HitHow, r, false);
        }
        break;
      case 'item': {
        const it = this.lv.items[e.i];
        if (it) {
          it.gone = SKILL.itemRespawn;
          this.sparks(it.x, it.y);
        }
        break;
      }
    }
  }

  // ===================== Kỹ năng, vật phẩm, kẻ địch =====================
  private tickEffects(dt: number) {
    const f = this.f;
    if (f.invT > 0) f.invT -= dt;
    if (f.shieldCd > 0) f.shieldCd -= dt;
    const inside = f.st === FS.Eaten || f.st === FS.Pulled;
    // được nuốt vào bụng: hết Mê Muội; khiên đứng yên chờ được nhổ ra (Combo Đạn Tình Yêu)
    if (inside) f.dizzyT = 0;
    else if (f.shieldT > 0) {
      f.shieldT -= dt;
      if (f.shieldT <= 0) this.dirty = true;
    }
    if (f.dizzyT > 0) {
      f.dizzyT -= dt;
      if (f.dizzyT <= 0) this.dirty = true;
    }
    if (this.hasItem(IT.Firefly)) {
      f.itemT -= dt;
      if (f.itemT <= 0) {
        this.dropItem(IT.Firefly);
        this.dirty = true;
      }
    }
    // người ấy vừa bật khiên ngay cạnh mình: giải Mê Muội
    const rv = this.remote.view;
    if (rv?.sh && rv.sh !== this.seenShield) {
      this.seenShield = rv.sh;
      if (f.dizzyT > 0 && this.nearPartner(SKILL.shieldRadius)) {
        f.dizzyT = 0;
        this.dirty = true;
      }
    }
  }

  private nearPartner(r: number) {
    const rv = this.remote.view;
    if (!rv || rv.st !== FS.Normal) return false;
    const a = this.centerOf(this.f),
      b = this.centerOf(rv);
    return Math.hypot(a.x - b.x, a.y - b.y) < r;
  }

  /** Ếch Nữ: Khiên Bông Sen */
  private useSkill() {
    const f = this.f;
    if (this.isMale || f.shieldCd > 0 || f.st === FS.Dead) return;
    f.shieldT = SKILL.shieldTime;
    f.shieldCd = SKILL.shieldCd;
    f.shieldId = (f.shieldId % 9999) + 1;
    f.dizzyT = 0;
    audio.play('shield');
    haptic('light');
    const c = this.centerOf(f.st === FS.Eaten && this.remote.view ? this.remote.view : f);
    this.hearts(c.x, c.y - 10, 3);
    this.dirty = true;
  }

  /** Rơi xuống nước khi có Bong Bóng Khí: nổi 3 giây */
  private startFloat(cx: number, cy: number) {
    const f = this.f;
    const lv = this.lv;
    let top = cy;
    while (top > 0 && lv.tiles[(top - 1) * lv.w + cx] === T.Water) top--;
    this.dropItem(IT.Bubble);
    f.floatT = SKILL.floatTime;
    f.floatY = top * TILE + 12 - H;
    f.y = f.floatY;
    f.vx *= 0.3;
    f.vy = 0;
    f.t.st = f.t.st === TS.Hang || f.t.st === TS.Pull ? TS.Back : f.t.st;
    audio.play('pop');
    this.dust(f.x + W / 2, top * TILE + 8, 4);
    this.dirty = true;
  }

  /** Đòn này có bị Khiên (mình / người ấy đứng cạnh) hay Bọ Cánh Cứng đỡ không */
  private canBlockHit() {
    const rv = this.remote.view;
    return (
      this.f.shieldT > 0 ||
      this.hasItem(IT.Beetle) ||
      (!!rv?.sh && rv.sh !== this.usedShield && this.nearPartner(SKILL.shieldRadius))
    );
  }

  /** Rơi xuống nước / gai → chới với RESCUE_GRACE giây, chỉ người ấy lè lưỡi vớt lên được, quá giờ là chết */
  private startRescue(y: number) {
    const f = this.f;
    f.floatT = RESCUE_GRACE;
    f.floatY = y;
    f.y = y;
    f.vx *= 0.2;
    f.vy = 0;
    f.rescueFloat = true;
    f.t.st = f.t.st === TS.Hang || f.t.st === TS.Pull ? TS.Back : f.t.st;
    audio.play('pop');
    haptic('medium');
    this.dust(f.x + W / 2, y + H - 4, 5);
    this.dirty = true;
  }

  private stepFloat(dt: number, move: number, jump: boolean) {
    const f = this.f;
    f.floatT -= dt;
    f.vy = 0;
    // chới với: lắc mạnh hơn, gần như không bơi được
    f.y = f.floatY + Math.sin(this.time * (f.rescueFloat ? 11 : 4)) * (f.rescueFloat ? 2.5 : 1.5);
    f.vx = approach(f.vx, move * (f.rescueFloat ? 20 : 70), 600 * dt);
    if (move) f.facing = move;
    this.moveX(dt);
    f.grounded = false;
    if (jump && !f.rescueFloat) {
      f.floatT = 0;
      f.vy = -PHYS.jump * 0.95;
      f.canCut = true;
      f.sx = 0.82;
      f.sy = 1.18;
      audio.play('jump');
      this.dirty = true;
    } else if (f.floatT <= 0) {
      f.floatT = 0;
      this.die();
    }
    if (f.floatT <= 0) f.rescueFloat = false;
  }

  /** Bị đánh: Đom Đóm / Khiên / Bọ Cánh Cứng đỡ được thì không mất mạng. Trả về true nếu chết */
  private hurt(kind: 'spike' | 'sting' | 'zap'): boolean {
    const f = this.f;
    if (f.st !== FS.Normal || f.invT > 0) return false;
    if (kind === 'zap' && this.hasItem(IT.Firefly)) return false;
    const c = this.centerOf(f);
    if (f.shieldT > 0) {
      f.shieldT = 0;
      f.invT = 0.6;
      this.blockFx(c.x, c.y);
      return false;
    }
    const rv = this.remote.view;
    if (rv?.sh && rv.sh !== this.usedShield && this.nearPartner(SKILL.shieldRadius)) {
      this.usedShield = rv.sh;
      f.invT = 0.6;
      this.blockFx(c.x, c.y);
      return false;
    }
    if (this.hasItem(IT.Beetle)) {
      this.dropItem(IT.Beetle);
      f.invT = 1;
      f.vy = -380;
      f.grounded = false;
      audio.play('crack');
      haptic('medium');
      for (let i = 0; i < 8; i++)
        this.particles.push({
          x: c.x,
          y: c.y,
          vx: (Math.random() - 0.5) * 200,
          vy: -Math.random() * 200,
          life: 0.5,
          max: 0.5,
          kind: 'poof',
          color: '#3E7F6A',
          size: 3,
          g: 500,
        });
      this.dirty = true;
      return false;
    }
    this.die();
    return true;
  }

  private blockFx(x: number, y: number) {
    audio.play('block');
    haptic('light');
    this.sparks(x, y);
    this.hearts(x, y - 8, 3);
    this.dirty = true;
  }

  /** Đạn, thân Rắn, sàn nhiễm điện chạm ếch của mình */
  private checkFoes() {
    const f = this.f;
    if (f.st !== FS.Normal || this.phase !== 'play') return;
    const fo = this.foes;
    const bx = f.x + 3,
      by = f.y + 3,
      bw = W - 6,
      bh = H - 4;
    for (const s of fo.shots) {
      if (s.dead || s.ty === SH.Refl || s.ty === SH.Fly || !shotHitsBox(s, bx, by, bw, bh)) continue;
      const column = s.ty === SH.Strike || s.ty === SH.Pillar;
      if (!column) {
        s.dead = true;
        this.room.sendEvent({ k: 'gone', s: this.seq, id: s.id });
      }
      if (s.ty === SH.Dust) {
        const c = this.centerOf(f);
        if (f.shieldT > 0 || (this.remote.view?.sh && this.nearPartner(SKILL.shieldRadius))) this.sparks(c.x, c.y);
        else {
          if (f.dizzyT <= 0) audio.play('dust');
          f.dizzyT = SKILL.dizzy;
          this.dirty = true;
        }
        continue;
      }
      if (f.invT > 0 || (isZap(s.ty) && this.hasItem(IT.Firefly))) continue;
      this.hurt(isZap(s.ty) ? 'zap' : 'sting');
      if (f.st !== FS.Normal) return;
    }
    const k = fo.snake;
    if (!k || !snakeSolidish(k)) return;
    const c = this.centerOf(f);
    const touch = snakeBodyBoxes(k).some((b) => bx < b.x1 && bx + bw > b.x0 && by < b.y1 && by + bh > b.y0);
    if (touch) {
      const away = c.x >= k.x ? 1 : -1;
      if (f.spitFly && f.shieldT > 0) {
        // Combo Đạn Tình Yêu: được bọc khiên và nhổ thẳng vào Rắn
        f.shieldT = 0;
        f.spitFly = false;
        f.invT = 0.8;
        f.vx = away * 260;
        f.vy = -360;
        f.launchT = 0.3;
        this.hitFoe('k', 0, 'combo');
        this.hearts(c.x, c.y - 10, 8);
        haptic('heavy');
        this.dirty = true;
      } else if (f.invT <= 0) {
        const died = this.hasItem(IT.Firefly) ? false : this.hurt('zap');
        if (!died) {
          f.vx = away * 260;
          f.vy = -320;
          f.launchT = 0.3;
          f.grounded = false;
          if (f.invT <= 0) f.invT = 0.5;
          this.dirty = true;
        }
      }
    }
    if (k.floor === 2 && f.grounded && !f.onPartner && Math.abs(f.y + H - k.y) < 3 && c.x > k.ax0 && c.x < k.ax1) this.hurt('zap');
  }

  /** Đầu lưỡi chạm kẻ địch / vật phẩm / đạn (Ếch Nam nuốt). Trả về true nếu lưỡi phải thu về */
  private tongueTouch(px: number, py: number) {
    const f = this.f;
    const fo = this.foes;
    for (let i = 0; i < fo.bees.length; i++) {
      const b = fo.bees[i];
      if (Math.hypot(px - b.x, py - b.y) < 15) {
        if (!alive(b)) continue;
        if (b.st !== 2) this.hitFoe('b', i, 'tongue');
        return true;
      }
    }
    for (let i = 0; i < fo.bflies.length; i++) {
      const m = fo.bflies[i];
      if (Math.hypot(px - m.x, py - m.y) < 16) {
        if (!alive(m)) continue;
        if (m.st !== 2) this.hitFoe('m', i, 'tongue');
        return true;
      }
    }
    const k = fo.snake;
    if (k && snakeShown(k) && k.st !== KS.Dying) {
      const h = snakeHitBox(k);
      if (px > h.x0 && px < h.x1 && py > h.y0 && py < h.y1) {
        this.hitFoe('k', 0, f.t.heavy ? 'heavy' : this.isMale ? 'tongue' : 'female');
        return true;
      }
    }
    for (let i = 0; i < this.lv.items.length; i++) {
        const it = this.lv.items[i];
        if (it.gone <= 0 && !this.hasItem(it.kind) && Math.hypot(px - it.x, py - it.y) < 14) {
          this.takeItem(i);
          return true;
        }
      }
    if (this.isMale && f.ammo < 0)
      for (const s of fo.shots) {
        if (s.dead || !canSwallow(s.ty) || Math.hypot(px - s.x, py - s.y) > 14) continue;
        s.dead = true;
        this.room.sendEvent({ k: 'gone', s: this.seq, id: s.id });
        f.ammo = s.ty;
        this.gulpAt = performance.now();
        f.sx = 1.3;
        f.sy = 0.85;
        audio.play('gulp');
        haptic('medium');
        return true;
      }
    return false;
  }

  /** Các điểm ngắm lưỡi vào kẻ địch */
  private foeTargets() {
    const out: { x: number; y: number; bonus: number }[] = [];
    const fo = this.foes;
    for (const b of fo.bees) if (b.st < 2) out.push({ x: b.x, y: b.y, bonus: 6 });
    for (const m of fo.bflies) if (m.st < 2) out.push({ x: m.x, y: m.y, bonus: 6 });
    const k = fo.snake;
    if (k && snakeSolidish(k)) {
      const h = snakeHitBox(k);
      out.push({ x: (h.x0 + h.x1) / 2, y: h.y0 + (isBig(k) ? 22 : 16), bonus: 14 });
    }
    return out;
  }

  /** Ngắm đạn nhổ ngược vào kẻ địch gần nhất trong hình nón */
  private assistFoe(base: number, explicit: boolean) {
    const m = this.mouth();
    const cone = explicit ? 0.35 : 1;
    let best = base,
      bs = Infinity;
    for (const p of this.foeTargets()) {
      const d = Math.hypot(p.x - m.x, p.y - m.y);
      if (d > 420) continue;
      const a = Math.atan2(p.y - m.y, p.x - m.x);
      const diff = angDiff(a, base);
      if (diff > cone) continue;
      const sc = diff * 80 + d * 0.2;
      if (sc < bs) {
        bs = sc;
        best = a;
      }
    }
    return best;
  }

  /** Ếch Nam nhổ ngược đạn đang ngậm */
  private spitShot(ang: number | null) {
    const f = this.f;
    const m = this.mouth();
    const a = this.assistFoe(ang ?? (f.facing > 0 ? 0 : Math.PI), ang !== null);
    const s = makeShot(this.foes.newId(), SH.Refl, r1(m.x), r1(m.y), r1(Math.cos(a) * SKILL.reflSpeed), r1(Math.sin(a) * SKILL.reflSpeed), f.ammo);
    this.foes.shots.push(s);
    this.myRefl.add(s.id);
    this.room.sendEvent({ k: 'shot', s: this.seq, l: [packShot(s)] });
    f.ammo = -1;
    f.mouthT = 0.3;
    f.sx = 0.8;
    f.sy = 1.2;
    if (Math.cos(a) > 0.15) f.facing = 1;
    else if (Math.cos(a) < -0.15) f.facing = -1;
    audio.play('spit');
    this.dirty = true;
  }

  private hasItem(k: IT) {
    return (this.f.items & (1 << k)) !== 0;
  }

  private dropItem(k: IT) {
    this.f.items &= ~(1 << k);
    if (k === IT.Firefly) this.f.itemT = 0;
  }

  private takeItem(i: number) {
    const f = this.f;
    const it = this.lv.items[i];
    if (!it || it.gone > 0 || this.hasItem(it.kind)) return;
    it.gone = SKILL.itemRespawn;
    f.items |= 1 << it.kind;
    if (it.kind === IT.Firefly) f.itemT = SKILL.fireflyTime;
    this.room.sendEvent({ k: 'item', s: this.seq, i });
    audio.play('item');
    haptic('light');
    this.sparks(it.x, it.y);
    this.dirty = true;
  }

  /** Mình đánh trúng kẻ địch: chủ phòng xử lý luôn, máy khách gửi cho chủ phòng */
  private hitFoe(w: string, i: number, how: HitHow) {
    if (this.room.isHost) {
      const r = this.foes.applyHit(w, i, how);
      this.hitFx(w, i, how, r, true);
      return;
    }
    this.room.sendEvent({ k: 'fhit', s: this.seq, w, i, h: how });
    const k = this.foes.snake;
    const blocked = w === 'k' && !!k && ((k.armor && how !== 'heavy' && how !== 'refl' && how !== 'combo') || k.st === KS.Rage);
    this.hitFx(w, i, how, blocked ? 'clink' : 'hit', true);
  }

  private hitFx(w: string, i: number, how: HitHow, r: 'hit' | 'clink' | 'none', mine: boolean) {
    const fo = this.foes;
    const o = w === 'b' ? fo.bees[i] : w === 'm' ? fo.bflies[i] : null;
    const k = fo.snake;
    let x: number, y: number;
    if (o) {
      x = o.x;
      y = o.y;
    } else if (k) {
      const h = snakeHitBox(k);
      x = (h.x0 + h.x1) / 2;
      y = h.y0 + 18;
    } else return;
    if (r === 'none') return;
    this.sparks(x, y);
    if (r === 'clink') {
      audio.play('clink');
      if (mine && k && w === 'k') this.coachBoss(k.st === KS.Rage);
      return;
    }
    audio.play('hit');
    if (mine) haptic(how === 'heavy' || how === 'combo' ? 'heavy' : 'light');
    if (how === 'heavy' || how === 'combo')
      for (let n = 0; n < 10; n++) {
        const a = (n / 10) * Math.PI * 2;
        this.particles.push({ x, y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, life: 0.45, max: 0.45, kind: 'spark', color: '#FFB060', size: 3, g: 0 });
      }
  }

  // ===================== Mẹo lần đầu gặp =====================
  /** Các chỗ cần mẹo trong màn (tính 1 lần khi vào màn) */
  private buildTutSpots() {
    const lv = this.lv;
    const out: TutSpot[] = [];
    for (const h of lv.hooks) out.push({ id: 'hook', x: h.x, y: h.y });
    for (const p of lv.plates) out.push({ id: 'plate', x: p.x, y: p.y, ch: p.ch });
    for (const it of lv.items) out.push({ id: `item${it.kind}` as TutId, x: it.x, y: it.y });
    for (const l of lv.lifts) out.push({ id: 'lift', x: l.x + l.w / 2, y: l.y0 });
    // sông / bãi gai rộng (xem parseLevel): một bạn nhảy sang, bạn kia lè lưỡi liên tục đớp lấy
    for (const r of lv.rivers) out.push({ id: 'river', x: r.x0, y: r.y });
    // đầu mỗi dãy ván sập / gai trần / Cầu Tình Yêu / Cổng Đôi
    const runs: [T, TutId][] = [
      [T.Crumble, 'crumble'],
      [T.SpikeDown, 'ceil'],
      [T.Love, 'love'],
      [T.Twin, 'twin'],
    ];
    for (const [k, id] of runs)
      for (let y = 0; y < lv.h; y++)
        for (let x = 0; x < lv.w; x++) {
          if (lv.tiles[y * lv.w + x] !== k) continue;
          const left = x > 0 && lv.tiles[y * lv.w + x - 1] === k;
          const up = y > 0 && lv.tiles[(y - 1) * lv.w + x] === k;
          if (left || (k === T.Twin && up)) continue;
          out.push({ id, x: x * TILE + TILE / 2, y: y * TILE + TILE / 2 });
        }
    out.sort((a, b) => a.x - b.x);
    this.tutSpots = out;
    const sp = lv.spawns[this.room.slot] ?? lv.spawns[0];
    this.tutStart = { x: sp.x, y: sp.y };
  }

  /** Tường chắn ngay trước mặt (đang đứng sát): cao bao nhiêu ô, đỉnh ở đâu */
  private wallAhead() {
    const f = this.f;
    if (!f.grounded || f.onPartner) return null;
    const dir = f.facing;
    const col = dir > 0 ? Math.floor((f.x + W + 3) / TILE) : Math.floor((f.x - 3) / TILE);
    if (col < 1 || col >= this.lv.w - 1) return null;
    const feet = Math.floor((f.y + H - 1) / TILE);
    let h = 0;
    while (h < 7 && this.solid(col, feet - h)) h++;
    if (h < 3 || h > 5) return null;
    return { h, x: col * TILE + TILE / 2, top: (feet - h + 1) * TILE };
  }

  private tutText(id: TutId): Omit<TutorView, 'text'> & { text: string } {
    const touch = isTouch();
    const male = this.isMale;
    switch (id) {
      case 'move':
        return {
          text: touch
            ? L('👋 Bấm ◀ ▶ để đi, bấm NHẢY để nhảy (giữ lâu thì nhảy cao hơn). Hai bạn cùng đi tới bông sen ở cuối màn nhé!', '👋 Press ◀ ▶ to walk and JUMP to jump (hold for a higher jump). Walk together to the lotus at the end!')
            : L('👋 ← → (hoặc A D) để đi, Space để nhảy (giữ lâu thì nhảy cao hơn). Hai bạn cùng đi tới bông sen ở cuối màn nhé!', '👋 ← → (or A D) to walk, Space to jump (hold for higher). Walk together to the lotus at the end!'),
          btn: 'move',
        };
      case 'river':
        return {
          text: L(
            `🌊 Sông rộng, một mình nhảy không qua! Ở đây lưỡi đớp người ấy NGẮN (bám hoa vẫn dài). ① Nuốt người ấy rồi bấm ${spitBtn} nhổ ngang → người ấy bay sang bờ bên kia. ② Bạn lấy đà NHẢY về phía người ấy: rơi xuống sông sẽ CHỚI VỚI một lúc. ③ Người ấy đứng mép bờ LÈ LƯỠI LIÊN TỤC để vớt bạn lên!`,
            `🌊 Too wide to jump alone! Tongues are SHORT for grabbing each other here (flowers are fine). ① Swallow your partner and press ${spitBtnEn} to spit sideways → they fly to the far bank. ② Run and JUMP toward them: you'll STRUGGLE in the water for a moment. ③ They stand at the edge and KEEP LICKING to fish you out!`,
          ),
          btn: 'tongue',
        };
      case 'hook':
        return {
          text: touch
            ? L('🌸 Bông hoa! GIỮ nút LƯỠI, KÉO ngón tay về phía bông hoa rồi THẢ: lưỡi bám vào hoa và bạn đu qua. Bấm NHẢY để buông tay.', '🌸 A flower! HOLD the TONGUE button, DRAG toward the flower and RELEASE: your tongue grabs it and you swing across. Press JUMP to let go.')
            : L('🌸 Bông hoa! GIỮ chuột trái, trỏ vào bông hoa rồi THẢ: lưỡi bám vào hoa và bạn đu qua. Bấm Space để buông tay.', '🌸 A flower! HOLD the left mouse button on the flower and RELEASE: your tongue grabs it and you swing. Space to let go.'),
          btn: 'tongue',
        };
      case 'wall3':
        return {
          text: L('🧱 Tường cao quá, nhảy không tới! Một người ĐỨNG YÊN sát tường, người kia NHẢY LÊN ĐẦU người ấy rồi nhảy tiếp lên tường.', "🧱 Too high to jump! One frog STANDS STILL by the wall, the other JUMPS ONTO their HEAD, then jumps up the wall."),
          btn: 'jump',
        };
      case 'wall4':
        return {
          text: touch
            ? L('🧱 Tường rất cao! ① Lè lưỡi vào người ấy để NUỐT vào miệng. ② Giữ nút NHỔ 💨, KÉO LÊN phía tường rồi thả để NHỔ người ấy lên. ③ Người ở trên lè lưỡi xuống KÉO bạn lên.', '🧱 Very high wall! ① Lick your partner to SWALLOW them. ② Hold SPIT 💨, DRAG UP toward the wall and release to SPIT them up. ③ The one on top licks down to PULL you up.')
            : L('🧱 Tường rất cao! ① Lè lưỡi vào người ấy để NUỐT vào miệng. ② Giữ chuột trỏ lên phía tường rồi thả để NHỔ người ấy lên. ③ Người ở trên lè lưỡi xuống KÉO bạn lên.', '🧱 Very high wall! ① Lick your partner to SWALLOW them. ② Hold the mouse up toward the wall and release to SPIT them up. ③ The one on top licks down to PULL you up.'),
          btn: 'tongue',
        };
      case 'plate':
        return { text: L('🪵 Nút gỗ! Một người ĐỨNG LÊN nút để mở cổng / hiện cầu, người kia đi qua trước. Rời nút ra là cổng đóng lại!', '🪵 A wooden button! One frog STANDS ON it to open the gate / show the bridge while the other goes first. Step off and it closes!') };
      case 'crumble':
        return { text: L('⚠️ Ván gỗ sập: đứng lên nửa giây là rơi xuống. Chạy một mạch qua, đừng dừng lại!', "⚠️ Crumbling boards: they fall half a second after you step on them. Run straight across, don't stop!"), btn: 'move' };
      case 'ceil':
        return { text: L('⚠️ Trần có gai! CHẠM nút NHẢY thật nhanh (đừng giữ) để nhảy thấp, không đụng gai.', "⚠️ Spikes on the ceiling! TAP JUMP quickly (don't hold) for a low hop that misses the spikes."), btn: 'jump' };
      case 'twin':
        return { text: L('💞 Cổng Đôi: chỉ mở khi CẢ HAI cùng đứng sát cổng. Chờ người ấy tới rồi cùng đi qua!', '💞 Twin Gate: opens only when BOTH of you stand next to it. Wait for your partner, then go through together!') };
      case 'love':
        return { text: L('💞 Cầu Tình Yêu: chỉ hiện khi hai bạn đứng GẦN nhau (sợi chỉ hồng). Đi sát nhau, đừng bỏ người ấy lại!', "💞 Love Bridge: it only appears while you two stay CLOSE (pink thread). Walk together, don't leave your partner behind!") };
      case 'lift':
        return {
          text: L(
            '🛗 Bục xa quá, một mình nhảy không tới! Ở đây lưỡi DÀI hơn. ① Lè lưỡi vào người ấy để NUỐT. ② NHỔ NGANG về phía trước → người ấy bay đáp đúng lên bục kế tiếp. ③ Người ấy lè lưỡi với sang NUỐT bạn rồi nhổ bạn sang bục tiếp theo. Cứ thế nhảy cóc!',
            '🛗 Too far to jump alone! Tongues are LONGER here. ① Lick your partner to SWALLOW them. ② SPIT SIDEWAYS forward → they land right on the next platform. ③ They reach over, SWALLOW you and spit you onto the one after. Leapfrog on!',
          ),
          btn: 'tongue',
        };
      case 'item1':
        return { text: L('🪲 Vật phẩm! Chạm vào để nhặt: Bọ Cánh Cứng đỡ cho bạn 1 đòn (kim, gai, điện).', '🪲 An item! Touch it to pick it up: the Beetle blocks 1 hit for you (needle, spike, zap).') };
      case 'item2':
        return { text: L('🫧 Vật phẩm! Chạm vào để nhặt: Bong Bóng Khí giúp bạn nổi 3 giây khi rơi xuống nước, bấm NHẢY để lên bờ.', '🫧 An item! Touch it to pick it up: the Air Bubble floats you for 3s if you fall in water, press JUMP to get out.') };
      case 'item3':
        return { text: L('✨ Vật phẩm! Chạm vào để nhặt: Đom Đóm cho bạn miễn nhiễm điện trong 6 giây.', '✨ An item! Touch it to pick it up: the Firefly makes you immune to electricity for 6s.') };
      case 'bee':
        return male
          ? { text: L(`🐝 Ong phồng má ĐỎ là sắp phi kim! Ếch Nam: lè lưỡi TRÚNG KIM để nuốt, rồi bấm ${spitBtn} nhổ ngược vào Ong. Hoặc lè lưỡi vào Ong cho nó choáng.`, `🐝 When the bee puffs RED cheeks it will fire! Boy: lick the NEEDLE to swallow it, then press ${spitBtnEn} to spit it back. Or lick the bee to stun it.`), btn: 'tongue' }
          : { text: L('🐝 Ong phồng má ĐỎ là sắp phi kim! Nhảy né, hoặc bật KHIÊN 🪷 chặn 1 đòn cho cả hai. Lè lưỡi vào Ong để nó choáng.', '🐝 When the bee puffs RED cheeks it will fire! Jump away or turn on SHIELD 🪷 to block one hit for both. Lick the bee to stun it.'), btn: 'skill' };
      case 'bfly':
        return {
          text: male
            ? L('🦋 Bướm sáng cánh hồng là sắp rắc phấn: dính phấn bị Mê Muội (trái/phải đảo ngược). Né đi, hoặc lè lưỡi cho Bướm choáng. Bị Mê Muội thì nhờ người ấy nuốt vào là hết.', '🦋 When the butterfly glows pink it drops pollen: it makes you Dizzy (left/right swapped). Dodge, or lick it to stun it. If Dizzy, get swallowed by your partner.')
            : L('🦋 Bướm sáng cánh hồng là sắp rắc phấn: dính phấn bị Mê Muội (trái/phải đảo ngược). Né đi, lè lưỡi cho Bướm choáng, hoặc bật KHIÊN 🪷 để hết Mê Muội.', '🦋 When the butterfly glows pink it drops pollen: it makes you Dizzy (left/right swapped). Dodge, lick it to stun it, or use SHIELD 🪷 to cure Dizzy.'),
          btn: male ? 'tongue' : 'skill',
        };
      case 'shoot':
        return { text: L('🪰 Bạn có Đạn Ruồi! Bấm nút BẮN để hạ gục Ong/Bướm (đạn tự ngắm). Cứ ăn 2 con ruồi được thêm 1 viên.', '🪰 You have Fly Bullets! Press SHOOT to knock out Bees/Butterflies (auto-aim). Every 2 flies = 1 more bullet.'), btn: 'shoot' };
      case 'snake':
        return male
          ? { text: L('🐍 Rắn Điện! Rắn SÁNG LÊN là sắp phóng điện → nhảy né. Lè lưỡi trúng đầu Rắn để trừ máu. GIỮ nút LƯỠI tới khi hiện vòng cam rồi thả = đòn nặng 2 máu.', '🐍 Electric Snake! When it GLOWS it is about to fire → jump away. Lick its head to hurt it. HOLD TONGUE until the orange ring fills, then release = heavy hit (2 damage).'), btn: 'tongue' }
          : { text: L('🐍 Rắn Điện! Rắn SÁNG LÊN là sắp phóng điện → nhảy né hoặc bật KHIÊN 🪷. Lè lưỡi trúng đầu Rắn để trừ máu và làm Rắn chậm lại.', '🐍 Electric Snake! When it GLOWS it is about to fire → jump away or use SHIELD 🪷. Lick its head to hurt it and slow it down.'), btn: 'tongue' };
    }
  }

  /** Mỗi khung hình: tìm thứ lần đầu gặp ở gần, hiện mẹo; tắt khi đã làm được / đã vượt qua */
  private updateTutor(dt: number) {
    const f = this.f;
    const show = (t: Tut | null) => {
      this.tut = t;
      this.hooks.tutor?.(t ? { text: t.text, btn: t.btn, aim: t.aim ?? null } : null);
    };
    const c = this.centerOf(f);
    const cur = this.tut;
    if (cur) {
      cur.t += dt;
      const far = Math.abs(cur.x - c.x) > 16 * TILE || Math.abs(cur.y - c.y) > 10 * TILE;
      if (cur.done() || (cur.max && cur.t > cur.max)) {
        this.tutDone.add(cur.id);
        localStorage.setItem(TUT_KEY, JSON.stringify([...this.tutDone]));
        show(null);
        this.tutCd = 1.2;
      } else if (far || this.phase !== 'play') {
        // đi đâu xa mà chưa làm: tạm ẩn, lần sau tới gần lại hiện
        show(null);
        this.tutCd = 0.6;
      } else if (cur.id === 'hook' && isTouch()) {
        // cập nhật hướng kéo theo vị trí ếch
        const m = this.mouth();
        const a = Math.atan2(cur.y - m.y, cur.x - m.x);
        if (Math.abs(a - (cur.aim ?? 0)) > 0.15) {
          cur.aim = a;
          this.hooks.tutor?.({ text: cur.text, btn: cur.btn, aim: a });
        }
      }
      return;
    }
    if (this.tutCd > 0) {
      this.tutCd -= dt;
      return;
    }
    if (this.phase !== 'play' || f.st !== FS.Normal) return;
    const seen = this.tutDone;
    const mk = (id: TutId, x: number, y: number, done: () => boolean, extra: Partial<Tut> = {}): Tut => ({ id, x, y, t: 0, done, ...this.tutText(id), ...extra });
    const passed = (x: number) => () => this.centerOf(this.f).x > x + 2 * TILE;
    let t: Tut | null = null;

    // 1) kẻ địch / Rắn (ưu tiên)
    const fo = this.foes;
    const k = fo.snake;
    if (!t && !seen.has('snake') && k && snakeShown(k) && k.st !== KS.Dorm && c.x > k.ax0 - 2 * TILE && c.x < k.ax1 + 2 * TILE) {
      const hp = k.hp;
      t = mk('snake', k.x, k.y - 60, () => k.hp < hp, { max: 14 });
    }
    if (!t && !seen.has('shoot') && f.shots > 0) {
      const flyer = [...fo.bees, ...fo.bflies].find((o) => alive(o) && Math.hypot(o.x - c.x, o.y - c.y) < 480);
      if (flyer) {
        const n = f.shots;
        t = mk('shoot', flyer.x, flyer.y, () => this.f.shots < n, { max: 12 });
      }
    }
    for (const [id, list] of [['bee', fo.bees], ['bfly', fo.bflies]] as const) {
      if (t || seen.has(id)) continue;
      const o = list.find((o) => alive(o) && Math.abs(o.x - c.x) < 9 * TILE && Math.abs(o.y - c.y) < 7 * TILE);
      if (o) t = mk(id, o.x, o.y, () => o.st === BS.Stun || !alive(o), { max: 10 });
    }

    // 2) tường cao ngay trước mặt
    if (!t) {
      const w = this.wallAhead();
      if (w) {
        const id: TutId = w.h >= 4 ? 'wall4' : 'wall3';
        if (!seen.has(id)) {
          const top = w.top;
          const onTop = () => this.f.y + H <= top + 2 || (!!this.remote.view && this.remote.view.y + H <= top + 2 && id === 'wall4');
          t = mk(id, w.x, top - 8, () => onTop() || this.f.onPartner, id === 'wall4' ? { aim: -Math.PI / 2 + f.facing * 0.35 } : {});
        }
      }
    }

    // 3) chướng ngại phía trước trong tầm nhìn
    if (!t)
      for (const sp of this.tutSpots) {
        if (sp.x < c.x - TILE) continue;
        if (sp.x > c.x + 6 * TILE) break;
        if (seen.has(sp.id) || Math.abs(sp.y - c.y) > 8 * TILE) continue;
        let done = passed(sp.x);
        if (sp.id === 'hook') {
          const pd = done;
          done = () => this.f.t.st === TS.Hang || pd();
        } else if (sp.id === 'plate') {
          const ch = sp.ch ?? 0;
          done = () => !!this.chanPressed[ch] || passed(sp.x + 4 * TILE)();
        } else if (sp.id === 'twin') {
          done = () => this.twinT > 0 || passed(sp.x)();
        } else if (sp.id.startsWith('item')) {
          done = () => this.f.items !== 0 || passed(sp.x)();
        } else if (sp.id === 'lift') {
          done = () => this.tugCount > 0 || passed(sp.x)();
        }
        t = mk(sp.id, sp.x, sp.y, done);
        if (sp.id === 'hook') {
          const m = this.mouth();
          t.aim = Math.atan2(sp.y - m.y, sp.x - m.x);
        }
        break;
      }

    // 4) lần đầu vào game
    if (!t && !seen.has('move') && this.levelIndex === 0) {
      const sx = this.tutStart.x;
      t = mk('move', c.x, c.y - 40, () => Math.abs(this.centerOf(this.f).x - sx) > 4 * TILE);
    }
    if (t) {
      if (!isTouch() || t.btn !== 'tongue') t.aim = t.aim ?? null;
      if (!isTouch()) t.aim = null;
      show(t);
    }
  }

  /** Người chơi bấm ✕ trên mẹo: coi như đã biết, không hiện lại */
  skipTutor() {
    const t = this.tut;
    if (!t) return;
    t.done = () => true;
  }

  /** Đọc lại danh sách mẹo đã xem (sau khi người chơi bấm "Bật lại mẹo lần đầu") */
  reloadTutor() {
    this.tutDone = tutSeen();
    this.tutCd = 0.3;
  }

  /** Gợi ý cách đánh Rắn khi đòn bị chặn (Giáp Điện / cuồng nộ), theo vai Nam/Nữ */
  private coachBoss(rage: boolean) {
    if (this.time - this.coachAt < 8) return;
    this.coachAt = this.time;
    const text = rage
      ? L('🔥 Rắn đang cuồng nộ, đánh không trúng được! Né tia điện, chờ Rắn choáng (sao quay trên đầu) rồi đánh dồn.', '🔥 The Snake is raging and can\'t be hurt! Dodge the bolts, wait until it is stunned, then hit hard.')
      : this.isMale
        ? L(`⚡ Rắn có Giáp Điện (vòng xanh): lưỡi thường chỉ kêu "keng"! GIỮ nút LƯỠI tới khi hiện vòng cam rồi thả (Lưỡi Đạn Nặng). Hoặc lè lưỡi nuốt cầu sét / kim Ong rồi bấm ${spitBtn} nhổ vào Rắn.`, `⚡ The Snake has an Electric Armor (blue ring): normal licks just go "clink"! HOLD TONGUE until the orange ring shows, then release (Heavy Tongue). Or catch an electric ball / bee needle with your tongue and press ${spitBtnEn} to spit it at the Snake.`)
        : L('⚡ Rắn có Giáp Điện (vòng xanh): lưỡi Ếch Nữ không xuyên được! Bật KHIÊN 🪷 rồi để Ếch Nam nuốt bạn và nhổ thẳng vào Rắn (3 sát thương). Lưỡi bạn vẫn làm Rắn tụ điện chậm lại.', '⚡ The Snake has an Electric Armor (blue ring): the female frog\'s tongue can\'t pierce it! Turn on SHIELD 🪷, then let the male frog swallow you and spit you straight at the Snake (3 damage). Your tongue still slows the Snake down.');
    this.hooks.coach?.(text, 8);
  }

  /** Bước cố định: AI (chủ phòng), đạn, ván sập */
  private stepFoes(dt: number) {
    const fo = this.foes;
    if (!fo) return;
    if (this.room.isHost && this.phase === 'play') {
      fo.hostUpdate(dt, this.frogInfos(), this.solidAt);
      if (fo.spawned.length) {
        this.room.sendEvent({ k: 'shot', s: this.seq, l: fo.spawned.map(packShot) });
        this.shotSfx(fo.spawned);
        fo.spawned = [];
      }
    }
    const lw = this.lv.w * TILE,
      lh = this.lv.h * TILE;
    for (const s of fo.shots) {
      const before = s.age;
      stepShot(s, dt, this.solidAt, lw, lh);
      if ((s.ty === SH.Strike || s.ty === SH.Pillar) && before < COL_WARN && s.age >= COL_WARN && this.nearCam(s.x, s.y1)) audio.play('zap');
      if ((s.ty === SH.Refl || s.ty === SH.Fly) && !s.dead && this.myRefl.has(s.id)) this.reflHits(s);
    }
    if (fo.shots.some((s) => s.dead)) {
      for (const s of fo.shots) if (s.dead) this.myRefl.delete(s.id);
      fo.shots = fo.shots.filter((s) => !s.dead);
    }
    this.updateCrumbles(dt);
  }

  /** Đạn của mình (nhổ ngược / Đạn Ruồi) trúng kẻ địch */
  private reflHits(s: { id: number; ty: SH; x: number; y: number; dead: boolean }) {
    const fo = this.foes;
    const how: HitHow = s.ty === SH.Fly ? 'fly' : 'refl';
    const hit = (w: string, i: number) => {
      s.dead = true;
      this.room.sendEvent({ k: 'gone', s: this.seq, id: s.id });
      this.hitFoe(w, i, how);
    };
    const r = how === 'fly' ? 18 : 15;
    for (let i = 0; i < fo.bees.length; i++) if (alive(fo.bees[i]) && Math.hypot(s.x - fo.bees[i].x, s.y - fo.bees[i].y) < r) return hit('b', i);
    for (let i = 0; i < fo.bflies.length; i++) if (alive(fo.bflies[i]) && Math.hypot(s.x - fo.bflies[i].x, s.y - fo.bflies[i].y) < r + 1) return hit('m', i);
    const k = fo.snake;
    if (k && snakeSolidish(k)) {
      const h = snakeHitBox(k);
      if (s.x > h.x0 && s.x < h.x1 && s.y > h.y0 && s.y < h.y1) hit('k', 0);
    }
  }

  private nearCam(x: number, y: number) {
    const vw = this.viewW();
    return x > this.camX - 120 && x < this.camX + vw + 120 && y > this.camY - 120 && y < this.camY + VIEW_H + 120;
  }

  private shotSfx(list: { ty: SH; x: number; y: number }[]) {
    const near = list.filter((s) => this.nearCam(s.x, s.y));
    if (near.some((s) => s.ty === SH.Bolt || s.ty === SH.Ball)) audio.play('zap');
    else if (near.some((s) => s.ty === SH.Sting)) audio.play('sting');
    else if (near.some((s) => s.ty === SH.Dust)) audio.play('dust');
  }

  /** Ván gỗ sập: ai đứng lên thì 0,45s sau rơi, 3s sau mọc lại */
  private updateCrumbles(dt: number) {
    if (!this.crum.size) return;
    const f = this.f;
    const rv = this.remote.view;
    const lw = this.lv.w;
    const on = (tx: number, ty: number, x: number, y: number, tol: number) =>
      Math.abs(y + H - ty * TILE) < tol && x < (tx + 1) * TILE - 2 && x + W > tx * TILE + 2;
    for (const [i, c] of this.crum) {
      const tx = i % lw,
        ty = Math.floor(i / lw);
      if (c.st === 0) {
        const mine = f.st === FS.Normal && f.grounded && on(tx, ty, f.x, f.y, 1.5);
        const theirs = !!rv && rv.st === FS.Normal && !!rv.g && on(tx, ty, rv.x, rv.y, 3);
        if (mine || theirs) {
          c.st = 1;
          c.t = 0.45;
        }
      } else if (c.st === 1) {
        c.t -= dt;
        if (c.t <= 0) {
          c.st = 2;
          c.t = 3;
          if (this.nearCam(tx * TILE, ty * TILE)) audio.play('crack');
        }
      } else {
        c.t -= dt;
        const blocked = (x: number, y: number) => x < (tx + 1) * TILE && x + W > tx * TILE && y < (ty + 1) * TILE && y + H > ty * TILE;
        if (c.t <= 0 && !(f.st !== FS.Dead && blocked(f.x, f.y)) && !(rv && blocked(rv.x, rv.y))) {
          c.st = 0;
          c.t = 0;
        }
      }
    }
  }

  /** Vị trí hai ếch cho AI kẻ địch */
  private frogInfos(): FrogInfo[] {
    const out: FrogInfo[] = [];
    const f = this.f;
    if (f.st === FS.Normal) out.push({ x: f.x + W / 2, y: f.y + H / 2, feet: f.y + H, facing: f.facing });
    const rv = this.remote.view;
    if (rv && rv.st === FS.Normal && !this.remote.stale) out.push({ x: rv.x + W / 2, y: rv.y + H / 2, feet: rv.y + H, facing: rv.f });
    return out;
  }

  /** Máy khách nhận vị trí kẻ địch từ chủ phòng */
  private onFoeSnap(s: FoeSnap | null) {
    if (!s || this.room.isHost || !this.foes || s.s !== this.seq) return;
    const r = this.foes.applySnap(s);
    if (r.hurt && this.foes.snake) {
      const h = snakeHitBox(this.foes.snake);
      this.sparks((h.x0 + h.x1) / 2, h.y0 + 18);
    }
  }

  /** Chủ phòng gửi vị trí kẻ địch; cả hai máy theo dõi Rắn đổi trạng thái để phát âm thanh */
  private observeFoes(dt: number) {
    const fo = this.foes;
    if (!fo || !fo.any) return;
    if (this.room.isHost) {
      this.foeSendT -= dt;
      if (this.foeSendT <= 0 || (fo.dirty && this.foeSendT < 0.05)) {
        this.room.sendFoes(fo.snapshot(this.seq));
        fo.dirty = false;
        this.foeSendT = 0.1;
      }
    }
    // Ong/Bướm vừa trúng Đạn Ruồi: nổ bụp thành tim
    for (const o of [...fo.bees, ...fo.bflies]) {
      const prev = this.flyerSt.get(o);
      this.flyerSt.set(o, o.st);
      if (prev !== undefined && prev !== BS.Dead && o.st === BS.Dead) {
        for (let n = 0; n < 12; n++) {
          const a = (n / 12) * Math.PI * 2;
          this.particles.push({ x: o.x, y: o.y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120 - 30, life: 0.5, max: 0.5, kind: 'poof', color: '#FFFFFF', size: 4, g: 60 });
        }
        this.hearts(o.x, o.y, 3);
        if (this.nearCam(o.x, o.y)) audio.play('pop');
      }
    }
    const k = fo.snake;
    if (!k) return;
    if (k.st !== this.lastSnakeSt) {
      const prev = this.lastSnakeSt;
      this.lastSnakeSt = k.st;
      const near = this.nearCam(k.x, k.y - 40);
      if (k.st === KS.Rise && prev === KS.Dorm) audio.play('boss');
      else if ((k.st === KS.Charge || k.st === KS.Rage) && near) audio.play('charge');
      if ((k.st === KS.Dying || k.st === KS.Gone) && !this.bossDown) this.onBossDown();
    }
  }

  /** Hạ được Rắn: hàng rào tắt; Final Boss tan thành mưa ruồi thưởng */
  private onBossDown() {
    this.bossDown = true;
    const k = this.foes.snake;
    if (!k) return;
    audio.play('boss');
    haptic('heavy');
    for (let n = 0; n < 24; n++) {
      const a = (n / 24) * Math.PI * 2;
      this.particles.push({ x: k.x, y: k.y - 40, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160 - 40, life: 0.8, max: 0.8, kind: 'spark', color: '#FFE45C', size: 3, g: 120 });
    }
    this.hearts(k.x, k.y - 50, 8);
    if (isBig(k)) {
      // vị trí tính từ phòng Rắn (giống nhau trên hai máy) để chỉ số ruồi khớp nhau
      const n = 12;
      for (let i = 0; i < n; i++) {
        const x = k.ax0 + ((i + 0.5) / n) * (k.ax1 - k.ax0);
        this.lv.flies.push({ x, y: k.y - 26 - (i % 3) * 30, taken: false });
      }
      this.updateFliesHud();
    }
  }

  /** Hiệu ứng gửi kèm trạng thái cho máy người ấy vẽ */
  private fxBits() {
    const f = this.f;
    let b = 0;
    if (f.dizzyT > 0) b |= 1;
    if (this.hasItem(IT.Firefly)) b |= 2;
    if (this.hasItem(IT.Beetle)) b |= 4;
    if (f.floatT > 0) b |= 8;
    if (this.isMale && this.input.aiming && this.input.holding >= SKILL.heavyHold && !f.holding && f.ammo < 0) b |= 16;
    if (f.ammo >= 0) b |= 32;
    if (this.hasItem(IT.Bubble)) b |= 64;
    if (f.floatT > 0 && f.rescueFloat) b |= 128;
    return b;
  }

  private updateStatus() {
    const f = this.f;
    const k = this.foes?.snake;
    const me = this.centerOf(f.st === FS.Eaten && this.remote.view ? this.remote.view : f);
    const nearBoss = !!k && me.x > k.ax0 - 8 * TILE && me.x < k.ax1 + 2 * TILE;
    const st: HudStatus = {
      items: [IT.Beetle, IT.Bubble, IT.Firefly].filter((k) => this.hasItem(k)),
      itemT: this.hasItem(IT.Firefly) ? Math.ceil(f.itemT) : 0,
      skill: this.isMale ? 0 : f.shieldT > 0 ? 2 : f.shieldCd > 0 ? 3 : 1,
      cd: f.shieldCd > 0 ? Math.ceil(f.shieldCd) : 0,
      dizzy: f.dizzyT > 0,
      shots: f.shots,
      prog: f.flyProg,
      spit: f.st === FS.Normal && (f.holding || f.ammo >= 0),
      boss: k && nearBoss && k.st !== KS.Dorm && k.st !== KS.Gone ? { hp: k.hp, max: k.max, armor: k.armor, big: isBig(k) } : null,
    };
    if (st.boss?.armor && !this.armorHinted) {
      this.armorHinted = true;
      this.coachAt = -99;
      this.coachBoss(false);
    }
    const key = JSON.stringify(st);
    if (key !== this.lastStatus) {
      this.lastStatus = key;
      this.hooks.setStatus(st);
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
    for (const it of this.lv.items) if (it.gone > 0) it.gone -= dt;
    this.updateStatus();
    this.updateTutor(dt);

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
          ? L(`Đang ngậm người ấy — bấm ${spitBtn} để nhổ ra`, `Holding your partner — press ${spitBtnEn} to spit them out`)
          : this.f.ammo >= 0
            ? L(`Đang ngậm đạn — bấm ${spitBtn} để nhổ ngược vào kẻ địch`, `Holding a shot — press ${spitBtnEn} to spit it back at an enemy`)
            : this.f.floatT > 0
              ? L('Đang nổi nhờ Bong Bóng Khí — bấm NHẢY lên bờ ngay!', 'Floating on a bubble — press JUMP to get out now!')
              : this.f.dizzyT > 0
                ? L('😵 Mê Muội: trái/phải bị đảo ngược!', '😵 Dizzy: left and right are swapped!')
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
      this.pingT = 5;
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
      ...(this.fxBits() ? { fx: this.fxBits() } : {}),
      ...(f.shieldT > 0 ? { sh: f.shieldId } : {}),
      ...(f.onLift >= 0 && f.grounded ? { ol: f.onLift } : {}),
      s: this.seq,
      t: Math.round(performance.now()),
    };
    const { t: _t, ...rest } = s;
    const key = JSON.stringify(rest);
    const now = performance.now();
    if (key === this.lastSent && !this.dirty && now - this.lastSentAt < 1000) {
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
    g.imageSmoothingQuality = SMOOTH_Q;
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
    // đất + gai (không bao giờ đổi): vẽ sẵn theo từng mảng, mỗi khung chỉ chép vài ảnh
    this.renderTileChunks(g, S, camX, camY, vw);

    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const i = y * lv.w + x;
        const k = lv.tiles[i];
        if (k === T.Solid || k === T.SpikeUp || k === T.SpikeDown) continue;
        else if (k === T.Gate) D.drawGate(g, x, y, lv.chan[i], !this.chanActive[lv.chan[i]]);
        else if (k === T.Bridge) D.drawBridge(g, x, y, lv.chan[i], !!this.chanActive[lv.chan[i]]);
        else if (k === T.Barrier) F.drawBarrier(g, x, y, this.foes.barrierOn, time);
        else if (k === T.Twin) D.drawTwinGate(g, x, y, this.twinT <= 0, time);
        else if (k === T.Love) D.drawLoveBridge(g, x, y, this.loveT, COOP.loveGrace, this.together, time);
        else if (k === T.Crumble) {
          const c = this.crum.get(i);
          F.drawCrumble(g, x, y, c?.st ?? 0, c?.t ?? 0, time);
        }
      }

    // sợi chỉ hồng nối hai ếch khi ở gần Cầu Tình Yêu: hồng = đủ gần, xám = quá xa
    if (this.loves.some((l) => l.x > camX - 200 && l.x < camX + vw + 200)) {
      const pr = this.coopPair();
      if (pr && pr.d > 1) D.drawLoveLink(g, pr.a, pr.b, this.together, time);
    }
    for (const p of lv.pads) if (p.x1 > camX - 40 && p.x0 < camX + vw + 40) D.drawPad(g, p, time);
    for (const l of lv.lifts) if (l.x + l.w > camX - 40 && l.x < camX + vw + 40) D.drawLift(g, l, l.py + (l.y - l.py) * this.alpha, time);
    // chỉ vẽ thứ nằm trong khung nhìn (màn dài hàng trăm ô: vẽ hết thì máy yếu giật)
    const vis = (x: number, y: number) => this.nearCam(x, y);
    for (const p of lv.plates) if (vis(p.x, p.y)) D.drawPlate(g, p, this.chanPressed[p.ch]);
    lv.checkpoints.forEach((c, i) => vis(c.x, c.y) && D.drawCheckpoint(g, c, i <= this.cp, time));
    for (const s of lv.signs) if (vis(s.x, s.y)) D.drawSign(g, s.x, s.y, this.tip === s.text, time);
    D.drawExit(g, lv.exit, time, this.exitT > 0 ? 1 : 0);

    const m = this.mouth();
    const canHook = this.f.st === FS.Normal && !this.f.holding && (this.f.t.st === TS.Idle || this.f.t.st === TS.Hang);
    for (const h of lv.hooks) if (vis(h.x, h.y)) D.drawHook(g, h, time, canHook && Math.hypot(h.x - m.x, h.y - m.y) < this.tongueMax());
    for (const fl of lv.flies) if (!fl.taken && vis(fl.x, fl.y)) D.drawFly(g, fl, time);
    for (const it of lv.items) if (it.gone <= 0 && vis(it.x, it.y)) F.drawItem(g, it.x, it.y, it.kind, time, this.theme);
    const fo = this.foes;
    const k = fo.snake;
    if (k) {
      if (k.floor > 0) F.drawFloorZap(g, k.ax0, k.ax1, k.y, k.floor, time);
      F.drawSnake(g, k, time, this.theme);
    }
    for (const b of fo.bees) if (vis(b.x, b.y)) F.drawBee(g, b, time);
    for (const b of fo.bflies) if (vis(b.x, b.y)) F.drawBfly(g, b, time);

    this.renderParticles(g, true); // bụi nằm sau ếch
    this.renderRemote(g);
    this.renderLocal(g);
    D.drawWater(g, lv, x0, x1, y0, y1, time);
    for (const s of fo.shots) if (vis(s.x, s.y)) F.drawShot(g, s, time, this.theme);
    if (k) F.drawSnakeHp(g, k);
    this.renderParticles(g, false);
    this.renderEmotes(g);
    this.renderAim(g);
    if (this.tut && this.tut.id !== 'move') D.drawTutMark(g, this.tut.x, this.tut.y, time);

    g.setTransform(1, 0, 0, 1, 0, 0);
    if (this.theme === 1) D.drawSnow(g, cv.width, cv.height, camX, camY, S, time);
    this.renderOffscreen(g, S, camX, camY);
  }

  /** mảng ô đã vẽ sẵn: khoá "cx,cy" → canvas (null = mảng trống) */
  private chunks = new Map<string, HTMLCanvasElement | null>();
  private chunkKey = '';
  private chunkPool: HTMLCanvasElement[] = [];

  private renderTileChunks(g: CanvasRenderingContext2D, S: number, camX: number, camY: number, vw: number) {
    const lv = this.lv;
    const N = 8; // ô mỗi cạnh mảng
    const key = `${lv.name}:${lv.w}:${S}:${this.theme}`;
    if (key !== this.chunkKey) {
      for (const c of this.chunks.values()) if (c) this.chunkPool.push(c);
      this.chunks.clear();
      this.chunkKey = key;
    }
    const CW = N * TILE * S;
    const sx = Math.round(camX * S),
      sy = Math.round(camY * S);
    const cx0 = Math.max(0, Math.floor((camX - TILE) / (N * TILE))),
      cx1 = Math.min(Math.ceil(lv.w / N) - 1, Math.floor((camX + vw + TILE) / (N * TILE)));
    const cy0 = Math.max(0, Math.floor((camY - TILE) / (N * TILE))),
      cy1 = Math.min(Math.ceil(lv.h / N) - 1, Math.floor((camY + VIEW_H + TILE) / (N * TILE)));
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const used = new Set<string>();
    for (let cy = cy0; cy <= cy1; cy++)
      for (let cx = cx0; cx <= cx1; cx++) {
        const k = cx + ',' + cy;
        used.add(k);
        let c = this.chunks.get(k);
        // gốc mảng làm tròn về điểm ảnh, chừa viền 1 ô cho phần đất tràn sang mảng bên
        const ox = Math.floor(cx * CW) - Math.ceil(TILE * S),
          oy = Math.floor(cy * CW) - Math.ceil(TILE * S);
        if (c === undefined) {
          c = this.buildChunk(cx * N, cy * N, N, S, ox, oy);
          this.chunks.set(k, c);
        } else {
          // dùng gần đây: đưa xuống cuối hàng (Map giữ thứ tự chèn)
          this.chunks.delete(k);
          this.chunks.set(k, c);
        }
        if (c) g.drawImage(c, ox - sx, oy - sy);
      }
    g.restore();
    // giữ tối đa ~24 mảng; bỏ mảng cũ nhất không còn trong khung nhìn
    if (this.chunks.size > 24)
      for (const [k, c] of this.chunks) {
        if (this.chunks.size <= 24) break;
        if (used.has(k)) continue;
        this.chunks.delete(k);
        if (c) this.chunkPool.push(c);
      }
  }

  private buildChunk(tx0: number, ty0: number, N: number, S: number, ox: number, oy: number): HTMLCanvasElement | null {
    const lv = this.lv;
    const pad = Math.ceil(TILE * S);
    let any = false;
    for (let y = ty0 - 1; y <= ty0 + N && !any; y++)
      for (let x = tx0 - 1; x <= tx0 + N; x++) {
        if (x < 0 || y < 0 || x >= lv.w || y >= lv.h) continue;
        const k = lv.tiles[y * lv.w + x];
        if (k === T.Solid || k === T.SpikeUp || k === T.SpikeDown) {
          any = true;
          break;
        }
      }
    if (!any) return null;
    const c = this.chunkPool.pop() ?? document.createElement('canvas');
    c.width = Math.ceil(N * TILE * S) + pad * 2 + 2;
    c.height = c.width;
    const g = c.getContext('2d')!;
    g.setTransform(S, 0, 0, S, -ox, -oy);
    g.imageSmoothingQuality = SMOOTH_Q;
    for (let y = ty0 - 1; y <= ty0 + N; y++)
      for (let x = tx0 - 1; x <= tx0 + N; x++) {
        if (x < 0 || y < 0 || x >= lv.w || y >= lv.h) continue;
        const i = y * lv.w + x;
        const k = lv.tiles[i];
        if (k === T.Solid) g.drawImage(this.tiles.solid(this.masks[i], (x * 7 + y * 13) % 3 === 0 ? 1 : 0), x * TILE - 0.3, y * TILE - 0.3, TILE + 0.6, TILE + 0.6);
        else if (k === T.SpikeUp) g.drawImage(this.tiles.spikes(false), x * TILE, y * TILE, TILE, TILE);
        else if (k === T.SpikeDown) g.drawImage(this.tiles.spikes(true), x * TILE, y * TILE, TILE, TILE);
      }
    return c;
  }

  private renderLocal(g: CanvasRenderingContext2D) {
    const f = this.f;
    if (f.st === FS.Dead || f.st === FS.Eaten) return;
    const t = f.t;
    const breathe = f.grounded && Math.abs(f.vx) < 5 ? Math.sin(this.time * 3) * 0.02 : 0;
    const walk = f.grounded && Math.abs(f.vx) > 20 ? Math.abs(Math.sin(this.time * 14)) * 1.5 : 0;
    const fat = f.holding || f.ammo >= 0 ? 1 : 0;
    const cx = f.x + W / 2,
      cy = f.y + H / 2;
    if (f.floatT > 0) {
      if (f.rescueFloat) F.drawRescue(g, cx, cy, f.floatT / RESCUE_GRACE, this.time);
      else F.drawFloatBubble(g, cx, cy, f.floatT, this.time);
    }
    const view: D.FrogView = {
      x: f.x + W / 2,
      y: f.y + H - walk,
      facing: f.facing,
      skin: this.mySkin, hat: this.theme === 1,
      open: t.st !== TS.Idle || f.mouthT > 0,
      sx: f.sx * (1 + fat * 0.2 - breathe),
      sy: f.sy * (1 + fat * 0.08 + breathe),
      alpha: f.invT > 0 && Math.floor(this.time * 16) % 2 ? 0.45 : undefined,
    };
    D.drawFrog(g, view);
    this.renderFx(g, cx, f.y, this.fxBits(), f.shieldT, this.mySkin);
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
    // gồng Lưỡi Đạn Nặng
    if (this.isMale && this.input.aiming && !f.holding && f.ammo < 0 && f.st === FS.Normal) {
      const h = this.input.holding;
      if (h > 0.15) F.drawCharge(g, cx, cy, h / SKILL.heavyHold, this.time);
    }
  }

  /** Hiệu ứng trên người ếch: khiên, Mê Muội, Đom Đóm, vật phẩm đang mang */
  private renderFx(g: CanvasRenderingContext2D, cx: number, top: number, fx: number, shieldT: number, skin: number) {
    const cy = top + H / 2;
    if (fx & 2) F.drawZapGuard(g, cx, cy, this.time);
    if (shieldT > 0) F.drawShield(g, cx, cy, shieldT, this.time);
    if (fx & 1) F.drawDizzy(g, cx, top - (skin >= 2 ? 4 : 2), this.time);
    // các vật phẩm người ấy đang mang: xếp chồng bên cạnh đầu
    const badges = [fx & 4 ? IT.Beetle : 0, fx & 64 ? IT.Bubble : 0, fx & 2 ? IT.Firefly : 0].filter(Boolean) as IT[];
    badges.forEach((b, i) => F.drawItem(g, cx + 15, top - 4 - i * 10, b, this.time, this.theme, 0.55));
    if (fx & 32) {
      g.fillStyle = '#FFE45C';
      g.strokeStyle = '#3A2618';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(cx, top - 10 + Math.sin(this.time * 6) * 1.5, 3.2, 0, Math.PI * 2);
      g.fill();
      g.stroke();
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
      const rfx = rv.fx ?? 0;
      const fat = rv.h || f.st === FS.Eaten || rfx & 32 ? 1 : 0;
      if (rfx & 128 && !sp) F.drawRescue(g, x + W / 2, y + H / 2, -1, this.time);
      else if (rfx & 8 && !sp) F.drawFloatBubble(g, x + W / 2, y + H / 2, 3, this.time);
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
      this.renderFx(g, x + W / 2, y, rfx, rv.sh ? 1 : 0, this.theirSkin);
      if (rfx & 16) F.drawCharge(g, x + W / 2, y + H / 2, 1, this.time);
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
    const mouthFull = f.ammo >= 0 || f.holding;
    if ((this.input.aimKind === 'tongue' && mouthFull) || (this.input.aimKind === 'spit' && !mouthFull)) return;
    const m = this.mouth();
    let ang: number | null = this.input.aimAngle;
    if (this.input.mouseAim) {
      const w = this.screenToWorld(this.input.mouseAim.x, this.input.mouseAim.y);
      ang = Math.atan2(w.y - m.y, w.x - m.x);
    }
    if (f.ammo >= 0) {
      const base = ang ?? (f.facing > 0 ? 0 : Math.PI);
      D.drawAim(g, m.x, m.y, this.assistFoe(base, ang !== null), false, 0, 300);
    } else if (f.holding) {
      const sa = ang ?? this.defaultSpitAngle();
      D.drawAim(g, m.x, m.y, this.tugSpitOn(sa) ? this.tugSpitAngle(sa) : sa, true, PHYS.gravity);
    } else {
      const base = ang ?? (f.facing > 0 ? 0 : Math.PI);
      D.drawAim(g, m.x, m.y, this.assist(base, ang !== null), false, 0, this.tongueMax());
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
