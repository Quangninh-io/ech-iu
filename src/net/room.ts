import type { Store, Unsub } from './store';
import { MAX_LIVES } from '../game/constants';
import { L } from '../i18n';
import type { FoeSnap } from '../game/foes';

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
  fx?: number; // hiệu ứng (bit): 1 mê muội, 2 đom đóm, 4 bọ cánh cứng, 8 đang nổi bong bóng, 16 gồng lưỡi đủ lực, 32 ngậm đạn, 64 có bong bóng
  sh?: number; // mã Khiên Bông Sen đang bật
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
  | { k: 'pong'; s: number; t: number }
  /** đạn mới: [id, loại, x, y, vx, vy, y1] */
  | { k: 'shot'; s: number; l: number[][] }
  | { k: 'gone'; s: number; id: number }
  /** máy khách đánh trúng kẻ địch: w 'b' Ong | 'm' Bướm | 'k' Rắn */
  | { k: 'fhit'; s: number; w: string; i: number; h: string }
  | { k: 'item'; s: number; i: number };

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
      await store.remove(`rooms/${code}/foe`);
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

  /** Chủ phòng gửi vị trí kẻ địch */
  sendFoes(f: FoeSnap) {
    this.store.set(`${this.base}/foe`, f).catch(() => {});
  }

  onFoes(cb: (f: FoeSnap | null) => void): Unsub {
    return this.store.onValue(`${this.base}/foe`, cb);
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
