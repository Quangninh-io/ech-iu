import type { Store, Unsub } from './store';

/**
 * Kết nối thẳng 2 máy bằng WebRTC (DataChannel). Firebase chỉ dùng để trao đổi "địa chỉ" (SDP) lúc đầu:
 * chủ phòng ghi lời mời vào rooms/<mã>/rtc/o, khách ghi trả lời vào rooms/<mã>/rtc/a.
 * Không nối thẳng được (mạng chặn) thì Room tự gửi qua Firebase như cũ — không cần máy chủ TURN.
 */
const ICE_SERVERS: RTCIceServer[] = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
/** Chờ gom địa chỉ mạng tối đa bấy nhiêu ms rồi gửi luôn những gì đã có */
const GATHER_MS = 2500;
/** Sau bấy nhiêu ms mà chưa thông thì coi như thất bại */
const CONNECT_MS = 15000;
const MAX_TRIES = 4;

const newId = () => Math.random().toString(36).slice(2, 10);

function iceDone(pc: RTCPeerConnection): Promise<void> {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((res) => {
    const t = setTimeout(done, GATHER_MS);
    function done() {
      clearTimeout(t);
      pc.removeEventListener('icegatheringstatechange', check);
      res();
    }
    function check() {
      if (pc.iceGatheringState === 'complete') done();
    }
    pc.addEventListener('icegatheringstatechange', check);
  });
}

export class P2PLink {
  private pc: RTCPeerConnection | null = null;
  /** kênh nhanh: không thứ tự, mất gói thì bỏ (vị trí ếch, kẻ địch) */
  private fast: RTCDataChannel | null = null;
  /** kênh chắc chắn: đúng thứ tự, không mất (sự kiện) */
  private rel: RTCDataChannel | null = null;
  private subs: Unsub[] = [];
  private id = '';
  private tries = 0;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private partnerUid: string | null = null;
  private dead = false;
  up = false;

  constructor(
    private store: Store,
    private base: string,
    private host: boolean,
    private onMsg: (data: string) => void,
    private onConnected?: () => void,
  ) {
    if (typeof RTCPeerConnection === 'undefined') {
      this.dead = true;
      return;
    }
    if (host) this.subs.push(store.onValue(`${base}/rtc/a`, (a) => this.gotAnswer(a)));
    else this.subs.push(store.onValue(`${base}/rtc/o`, (o) => this.gotOffer(o)));
  }

  /** Room báo người ấy đang online (uid) hay rời đi (null) */
  partner(uid: string | null) {
    if (this.dead || uid === this.partnerUid) return;
    this.partnerUid = uid;
    this.tries = 0;
    // khách chỉ chờ lời mời; lời mời có thể tới trước cả tin "người ấy online" nên đừng huỷ nó
    if (!this.host) {
      if (!uid) this.reset();
      return;
    }
    this.reset();
    if (uid) this.offer();
  }

  /** Gửi qua kênh thẳng; trả false nếu chưa/không thông (khi đó Room gửi qua Firebase) */
  send(fast: boolean, data: string): boolean {
    const ch = fast ? this.fast : this.rel;
    if (!this.up || !ch || ch.readyState !== 'open') return false;
    // kênh nhanh bị nghẽn thì bỏ gói này, gói sau sẽ mới hơn
    if (fast && ch.bufferedAmount > 32768) return true;
    try {
      ch.send(data);
      return true;
    } catch {
      return false;
    }
  }

  close() {
    this.dead = true;
    for (const u of this.subs) u();
    this.subs = [];
    this.reset();
  }

  // ---------- chủ phòng ----------
  private async offer() {
    const id = newId();
    const pc = this.newPc();
    this.id = id;
    this.setupChannel(pc.createDataChannel('f', { ordered: false, maxRetransmits: 2 }));
    this.setupChannel(pc.createDataChannel('r'));
    try {
      await pc.setLocalDescription(await pc.createOffer());
      await iceDone(pc);
      if (this.pc !== pc) return;
      await this.store.set(`${this.base}/rtc/o`, { id, to: this.partnerUid, sdp: pc.localDescription!.sdp });
    } catch (e) {
      console.warn('p2p offer', e);
      if (this.pc === pc) this.fail();
      return;
    }
    this.timers.push(
      setTimeout(() => {
        if (this.pc === pc && !this.up) this.fail();
      }, CONNECT_MS),
    );
  }

  private async gotAnswer(a: { id?: string; sdp?: string } | null) {
    const pc = this.pc;
    if (!a || !pc || a.id !== this.id || !a.sdp || pc.signalingState !== 'have-local-offer') return;
    try {
      await pc.setRemoteDescription({ type: 'answer', sdp: a.sdp });
    } catch (e) {
      console.warn('p2p answer', e);
      if (this.pc === pc) this.fail();
    }
  }

  // ---------- khách ----------
  private async gotOffer(o: { id?: string; to?: string; sdp?: string } | null) {
    if (this.dead || !o || !o.sdp || !o.id || o.to !== this.store.uid || o.id === this.id) return;
    const pc = this.newPc();
    this.id = o.id;
    pc.ondatachannel = (e) => this.setupChannel(e.channel);
    try {
      await pc.setRemoteDescription({ type: 'offer', sdp: o.sdp });
      await pc.setLocalDescription(await pc.createAnswer());
      await iceDone(pc);
      if (this.pc !== pc) return;
      await this.store.set(`${this.base}/rtc/a`, { id: o.id, sdp: pc.localDescription!.sdp });
    } catch (e) {
      console.warn('p2p reply', e);
      if (this.pc === pc) this.reset();
    }
  }

  // ---------- chung ----------
  private newPc() {
    this.reset();
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    this.pc = pc;
    pc.oniceconnectionstatechange = () => {
      if (this.pc !== pc) return;
      if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'closed') this.fail();
      else this.check();
    };
    return pc;
  }

  private setupChannel(ch: RTCDataChannel) {
    const pc = this.pc;
    if (ch.label === 'f') this.fast = ch;
    else this.rel = ch;
    ch.onopen = () => this.check();
    ch.onclose = () => {
      if (this.pc === pc) this.fail();
    };
    ch.onmessage = (e) => {
      if (typeof e.data === 'string') this.onMsg(e.data);
    };
  }

  private check() {
    const pc = this.pc;
    const ice = pc?.iceConnectionState;
    const ok =
      !!pc &&
      (ice === 'connected' || ice === 'completed') &&
      this.fast?.readyState === 'open' &&
      this.rel?.readyState === 'open';
    if (ok) this.tries = 0;
    if (ok && !this.up) this.onConnected?.();
    this.up = ok;
  }

  /** Mất kết nối thẳng: chủ phòng thử lại vài lần, thưa dần */
  private fail() {
    this.reset();
    if (this.dead || !this.host || !this.partnerUid || this.tries >= MAX_TRIES) return;
    this.tries++;
    this.timers.push(setTimeout(() => this.offer(), 2000 * this.tries));
  }

  private reset() {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
    const pc = this.pc;
    this.pc = null;
    this.up = false;
    for (const ch of [this.fast, this.rel]) {
      if (!ch) continue;
      ch.onopen = ch.onclose = ch.onmessage = null;
      try {
        ch.close();
      } catch {}
    }
    this.fast = this.rel = null;
    if (pc) {
      pc.oniceconnectionstatechange = null;
      pc.ondatachannel = null;
      try {
        pc.close();
      } catch {}
    }
  }
}
