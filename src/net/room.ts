import type { Store, Unsub } from './store';
import { P2PLink } from './p2p';
import { MAX_LIVES, SKINS } from '../game/constants';
import { L } from '../i18n';
import type { FoeSnap } from '../game/foes';

const skinMale = (i: number) => !!SKINS[i]?.male;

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
  /** đã xem quảng cáo hồi mạng ở lượt chơi màn này chưa (mỗi lượt chỉ 1 lần) */
  revived?: boolean;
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
  fx?: number; // hiệu ứng (bit): 1 mê muội, 2 đom đóm, 4 bọ cánh cứng, 8 đang nổi bong bóng, 16 gồng lưỡi đủ lực, 32 ngậm đạn, 64 có bong bóng, 128 rơi xuống nước / gai đang chới với chờ vớt
  sh?: number; // mã Khiên Bông Sen đang bật
  ol?: number; // đang đứng trên bục di chuyển số mấy
  s: number; // seq màn
  t: number; // giờ máy gửi (ms)
}

export type NetEvent =
  | { k: 'grab'; s: number }
  /** vùng bục: lưỡi trúng người ấy → người ấy bay tới (tx, ty) trong T giây (không bị nuốt) */
  | { k: 'tug'; s: number; tx: number; ty: number; T: number }
  | { k: 'nograb'; s: number }
  | {
      k: 'spit';
      s: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      /** vùng bục: thời gian bay parabol tới bục kế tiếp */
      T?: number;
      /** vùng bục: đích (x trái của ếch), bục đích (-1 = chỗ đứng cố định ở mặt ty), giờ máy chủ lúc nhổ (ms)
       *  → máy nhận tự tính lại đường bay theo bục trên máy mình, trừ phần bị trễ do mạng */
      tx?: number;
      ty?: number;
      li?: number;
      at?: number;
    }
  | { k: 'escape'; s: number }
  | { k: 'drop'; s: number }
  | { k: 'fly'; s: number; i: number }
  | { k: 'cp'; s: number; i: number }
  | { k: 'emote'; s: number; e: string }
  | { k: 'ping'; s: number; t: number }
  | { k: 'pong'; s: number; t: number }
  /** đạn mới: [id, loại, x, y, vx, vy, y1] */
  | { k: 'shot'; s: number; l: number[][] }
  | { k: 'gone'; s: number; id: number }
  /** máy khách đánh trúng kẻ địch: w 'b' Ong | 'm' Bướm | 'k' Rắn */
  | { k: 'fhit'; s: number; w: string; i: number; h: string }
  | { k: 'item'; s: number; i: number };

/**
 * Nén gói gửi qua mạng thành 1 chuỗi số ngăn bởi dấu phẩy (bỏ tên trường) — Firebase tính tiền theo
 * số byte tải về, tên khóa JSON chiếm hơn nửa gói. Vẫn đọc được gói dạng object của bản cũ.
 */
// thêm trường mới thì nối vào CUỐI để bản cũ vẫn đọc đúng các trường cũ
const NS_KEYS = ['x', 'y', 'vx', 'vy', 'f', 'st', 'ts', 'ta', 'tl', 'h', 'g', 'op', 'ox', 'fx', 'sh', 's', 't', 'ol'] as const;
const NS_OPT = new Set(['op', 'ox', 'fx', 'sh', 'ol']);
export const packState = (s: NetState) => NS_KEYS.map((k) => (s[k] === undefined ? '' : String(s[k]))).join(',');
export function unpackState(v: unknown): NetState | null {
  if (!v) return null;
  if (typeof v !== 'string') return v as NetState;
  const a = v.split(',');
  const o: Record<string, number> = {};
  NS_KEYS.forEach((k, i) => {
    if (a[i] === undefined || a[i] === '') {
      if (!NS_OPT.has(k)) o[k] = 0;
    } else o[k] = Number(a[i]);
  });
  return o as unknown as NetState;
}
const numList = (t: string) => (t ? t.split(',').map(Number) : undefined);
export const packFoes = (f: FoeSnap) => [f.s, f.b?.join(',') ?? '', f.m?.join(',') ?? '', f.k?.join(',') ?? ''].join('|');
export function unpackFoes(v: unknown): FoeSnap | null {
  if (!v) return null;
  if (typeof v !== 'string') return v as FoeSnap;
  const [s, b, m, k] = v.split('|');
  const o: FoeSnap = { s: Number(s) };
  const B = numList(b ?? ''), M = numList(m ?? ''), K = numList(k ?? '');
  if (B) o.b = B;
  if (M) o.m = M;
  if (K) o.k = K;
  return o;
}

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const genCode = () => Array.from({ length: 4 }, () => CODE_CHARS[(Math.random() * CODE_CHARS.length) | 0]).join('');

export class RoomError extends Error {}

/** Mở kết nối máy chủ trước khi vào phòng; không thông (mất mạng / máy chủ quá tải) thì báo lỗi rõ ràng */
async function connectOrThrow(store: Store) {
  if (await store.connect(true)) return;
  store.connect(false);
  throw new RoomError(
    L('Không kết nối được máy chủ (mạng yếu hoặc đang quá đông). Thử lại sau ít phút nhé!', 'Could not reach the server (weak network or too busy). Please try again in a few minutes!'),
  );
}

/** Lỗi khi tạo/vào phòng thì đóng kết nối lại */
async function orDisconnect<T>(store: Store, f: () => Promise<T>): Promise<T> {
  try {
    return await f();
  } catch (e) {
    store.connect(false);
    throw e;
  }
}

export class Room {
  meta: Meta | null = null;
  players: [PlayerInfo | null, PlayerInfo | null] = [null, null];
  private subs: Unsub[] = [];
  private listeners = new Set<() => void>();
  private base: string;
  /** kết nối thẳng 2 máy (WebRTC); chưa thông thì gửi qua Firebase */
  private link: P2PLink | null = null;
  private stateCbs = new Set<(s: NetState | null) => void>();
  private foeCbs = new Set<(f: FoeSnap | null) => void>();
  private evCbs = new Set<(e: NetEvent) => void>();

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
  /** đang nối thẳng với máy người ấy (không qua Firebase) */
  get direct() {
    return !!this.link?.up;
  }

  static async create(store: Store, name: string): Promise<Room> {
    await connectOrThrow(store);
    return orDisconnect(store, () => Room.doCreate(store, name));
  }

  private static async doCreate(store: Store, name: string): Promise<Room> {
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
      await store.remove(`rooms/${code}/foe`);
      await store.remove(`rooms/${code}/rtc`);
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
    await connectOrThrow(store);
    return orDisconnect(store, () => Room.doJoin(store, code, name));
  }

  private static async doJoin(store: Store, code: string, name: string): Promise<Room> {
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
    // đã nối thẳng: xoá lời mời/trả lời (vài KB) cho gọn kho dữ liệu
    this.link = new P2PLink(this.store, this.base, this.isHost, (d) => this.onDirect(d), () => {
      if (this.isHost) this.store.remove(`${this.base}/rtc`).catch(() => {});
    });
    this.subs.push(
      this.store.onValue(`${this.base}/meta`, (m) => {
        this.meta = m;
        this.emit();
      }),
      this.store.onValue(`${this.base}/players`, (p) => {
        const P = p || {};
        this.players = [P[0] ?? null, P[1] ?? null];
        const pt = this.players[this.partnerSlot];
        this.link?.partner(pt?.online ? pt.uid : null);
        this.emit();
      }),
    );
  }

  /** Gói nhận qua kênh thẳng: ký tự đầu cho biết loại */
  private onDirect(d: string) {
    const body = d.slice(1);
    try {
      if (d[0] === 's') {
        const s = unpackState(body);
        for (const cb of this.stateCbs) cb(s);
      } else if (d[0] === 'f') {
        const f = unpackFoes(body);
        for (const cb of this.foeCbs) cb(f);
      } else if (d[0] === 'e') {
        const e = JSON.parse(body) as NetEvent;
        for (const cb of this.evCbs) cb(e);
      }
    } catch (e) {
      console.warn('p2p msg', e);
    }
  }

  private emit() {
    for (const l of this.listeners) l();
  }

  onChange(cb: () => void): Unsub {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  /**
   * Mỗi người tự chọn nhân vật của mình; nhân vật người kia đang dùng thì không chọn được.
   * Phòng luôn 1 Nam 1 Nữ (cần đủ Lưỡi Đạn Nặng + Khiên mới phá được Giáp Điện): chọn trùng giới
   * với người ấy thì người ấy tự đổi sang bản khác giới cùng kiểu (0↔1 Ếch xanh/hồng, 2↔3 Cà chua trai/gái).
   */
  async setSkin(skin: number) {
    const res = await this.store.transaction(`${this.base}/meta/skins`, (cur) => {
      const a = [cur?.[0] ?? 0, cur?.[1] ?? 1];
      if (a[this.partnerSlot] === skin || a[this.slot] === skin) return undefined;
      a[this.slot] = skin;
      if (skinMale(a[this.partnerSlot]) === skinMale(skin)) a[this.partnerSlot] ^= 1;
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
      return { ...cur, level, phase, seq: (cur.seq || 0) + 1, lives: MAX_LIVES, revived: false };
    });
  }

  /** Hết mạng → một người xem quảng cáo nhận thưởng: hồi `lives` mạng, chơi tiếp tại chỗ (không về đầu màn).
   *  Mỗi lượt chơi một màn chỉ hồi được 1 lần (chơi lại / sang màn mới thì được lại). */
  async revive(seq: number, lives: number) {
    const res = await this.store.transaction(`${this.base}/meta`, (cur: Meta | null) => {
      if (!cur || cur.seq !== seq || cur.phase !== 'lose' || cur.revived) return undefined;
      return { ...cur, lives, phase: 'play', revived: true };
    });
    return res.committed;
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
    const p = packState(s);
    if (this.link?.send(true, 's' + p)) return;
    this.store.set(`${this.base}/state/${this.slot}`, p).catch(() => {});
  }

  onPartnerState(cb: (s: NetState | null) => void): Unsub {
    this.stateCbs.add(cb);
    const u = this.store.onValue(`${this.base}/state/${this.partnerSlot}`, (v) => cb(unpackState(v)));
    return () => {
      u();
      this.stateCbs.delete(cb);
    };
  }

  /** Chủ phòng gửi vị trí kẻ địch */
  sendFoes(f: FoeSnap) {
    const p = packFoes(f);
    if (this.link?.send(true, 'f' + p)) return;
    this.store.set(`${this.base}/foe`, p).catch(() => {});
  }

  onFoes(cb: (f: FoeSnap | null) => void): Unsub {
    this.foeCbs.add(cb);
    const u = this.store.onValue(`${this.base}/foe`, (v) => cb(unpackFoes(v)));
    return () => {
      u();
      this.foeCbs.delete(cb);
    };
  }

  sendEvent(e: NetEvent) {
    if (this.link?.send(false, 'e' + JSON.stringify(e))) return;
    this.store.push(`${this.base}/ev/${this.partnerSlot}`, e);
  }

  onEvent(cb: (e: NetEvent) => void): Unsub {
    this.evCbs.add(cb);
    const u = this.store.onChildAdded(`${this.base}/ev/${this.slot}`, (k, v) => {
      this.store.remove(`${this.base}/ev/${this.slot}/${k}`);
      if (v) cb(v as NetEvent);
    });
    return () => {
      u();
      this.evCbs.delete(cb);
    };
  }

  async leave() {
    for (const u of this.subs) u();
    this.subs = [];
    this.listeners.clear();
    this.link?.close();
    this.link = null;
    const path = `${this.base}/players/${this.slot}/online`;
    this.store.cancelOnDisconnect(path);
    // người cuối cùng rời phòng thì xoá hẳn phòng cho gọn kho dữ liệu
    if (!this.partner?.online) await this.store.remove(this.base).catch(() => {});
    else await this.store.set(path, false).catch(() => {});
    await this.store.connect(false);
  }
}
