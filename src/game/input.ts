/**
 * Điều khiển: cảm ứng (nút ◀ ▶, NHẢY, LƯỠI kéo để ngắm) + bàn phím/chuột trên máy tính.
 */
export interface FireCmd {
  /** Góc ngắm (radian, hệ toạ độ màn hình) hoặc null = bắn mặc định */
  angle: number | null;
  /** Toạ độ màn hình (chuột) — game tự đổi ra góc */
  screen?: { x: number; y: number };
  /** giữ nút bao lâu trước khi thả (giây) — Ếch Nam giữ đủ lâu thành Lưỡi Đạn Nặng */
  held: number;
}

export class Input {
  left = false;
  right = false;
  jumpHeld = false;
  private jumpQueued = false;
  private fireQueue: FireCmd[] = [];
  private skillQueued = false;
  /** lúc bắt đầu giữ nút lưỡi (ms), 0 = không giữ */
  private holdStart = 0;
  private keys = new Set<string>();
  private padLeft = false;
  private padRight = false;

  /** Đang giữ nút lưỡi để ngắm */
  aiming = false;
  aimAngle: number | null = null;
  /** Ngắm bằng chuột: toạ độ màn hình */
  mouseAim: { x: number; y: number } | null = null;
  enabled = true;

  private cleanup: (() => void)[] = [];

  attach(root: HTMLElement, canvas: HTMLCanvasElement) {
    const on = <K extends keyof HTMLElementEventMap>(
      el: HTMLElement | Window,
      ev: K,
      fn: (e: HTMLElementEventMap[K]) => void,
      opts?: AddEventListenerOptions,
    ) => {
      el.addEventListener(ev, fn as EventListener, opts);
      this.cleanup.push(() => el.removeEventListener(ev, fn as EventListener, opts));
    };

    // ---- Bàn phím ----
    on(window, 'keydown', (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'z') {
        this.jumpQueued = true;
        e.preventDefault();
      }
      if (k === 'j' || k === 'x' || k === 'k') this.holdStart = performance.now();
      if (k === 'e' || k === 'l' || k === 'shift' || k === 'c') this.skillQueued = true;
      this.syncKeys();
    });
    on(window, 'keyup', (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      this.keys.delete(k);
      if ((k === 'j' || k === 'x' || k === 'k') && this.holdStart) this.fireQueue.push({ angle: null, held: this.takeHold() });
      this.syncKeys();
    });
    on(window, 'blur', () => {
      this.keys.clear();
      this.padLeft = this.padRight = false;
      this.syncKeys();
    });

    // ---- Chuột trên canvas: giữ chuột để ngắm, thả ra để bắn ----
    on(canvas, 'pointerdown', (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      this.mouseAim = { x: e.clientX, y: e.clientY };
      this.aiming = true;
      this.holdStart = performance.now();
    });
    on(window, 'pointermove', (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && this.mouseAim) this.mouseAim = { x: e.clientX, y: e.clientY };
    });
    on(window, 'pointerup', (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !this.mouseAim) return;
      this.fireQueue.push({ angle: null, screen: { x: e.clientX, y: e.clientY }, held: this.takeHold() });
      this.mouseAim = null;
      this.aiming = false;
    });

    // ---- Nút cảm ứng ----
    const pad = root.querySelector<HTMLElement>('#pad-move');
    const jump = root.querySelector<HTMLElement>('#btn-jump');
    const tongue = root.querySelector<HTMLElement>('#btn-tongue');
    const knob = root.querySelector<HTMLElement>('#tongue-knob');
    const skill = root.querySelector<HTMLElement>('#btn-skill');

    if (skill) {
      on(skill, 'pointerdown', (e: PointerEvent) => {
        e.preventDefault();
        this.skillQueued = true;
        skill.classList.add('down');
      });
      const up = () => skill.classList.remove('down');
      on(skill, 'pointerup', up);
      on(skill, 'pointercancel', up);
    }

    if (pad) {
      const pointers = new Map<number, number>();
      const update = () => {
        this.padLeft = [...pointers.values()].some((v) => v < 0);
        this.padRight = [...pointers.values()].some((v) => v > 0);
        pad.dataset.dir = this.padLeft && !this.padRight ? 'l' : this.padRight && !this.padLeft ? 'r' : '';
        this.syncKeys();
      };
      const dirOf = (e: PointerEvent) => {
        const r = pad.getBoundingClientRect();
        return e.clientX < r.left + r.width / 2 ? -1 : 1;
      };
      on(pad, 'pointerdown', (e: PointerEvent) => {
        e.preventDefault();
        pad.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, dirOf(e));
        update();
      });
      on(pad, 'pointermove', (e: PointerEvent) => {
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, dirOf(e));
        update();
      });
      const end = (e: PointerEvent) => {
        pointers.delete(e.pointerId);
        update();
      };
      on(pad, 'pointerup', end);
      on(pad, 'pointercancel', end);
      on(pad, 'lostpointercapture', end);
    }

    if (jump) {
      const ids = new Set<number>();
      on(jump, 'pointerdown', (e: PointerEvent) => {
        e.preventDefault();
        jump.setPointerCapture(e.pointerId);
        ids.add(e.pointerId);
        this.jumpQueued = true;
        this.jumpHeldTouch = true;
        jump.classList.add('down');
        this.syncKeys();
      });
      const end = (e: PointerEvent) => {
        ids.delete(e.pointerId);
        if (ids.size === 0) {
          this.jumpHeldTouch = false;
          jump.classList.remove('down');
          this.syncKeys();
        }
      };
      on(jump, 'pointerup', end);
      on(jump, 'pointercancel', end);
    }

    if (tongue) {
      let id = -1;
      let sx = 0,
        sy = 0,
        dragged = false;
      const setKnob = (dx: number, dy: number) => {
        if (!knob) return;
        const d = Math.hypot(dx, dy);
        const max = 34;
        const k = d > max ? max / d : 1;
        knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      };
      on(tongue, 'pointerdown', (e: PointerEvent) => {
        e.preventDefault();
        if (id !== -1) return;
        id = e.pointerId;
        tongue.setPointerCapture(id);
        sx = e.clientX;
        sy = e.clientY;
        dragged = false;
        this.aiming = true;
        this.aimAngle = null;
        this.holdStart = performance.now();
        tongue.classList.add('down');
      });
      on(tongue, 'pointermove', (e: PointerEvent) => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - sx,
          dy = e.clientY - sy;
        if (Math.hypot(dx, dy) > 14) dragged = true;
        if (dragged) this.aimAngle = Math.atan2(dy, dx);
        setKnob(dx, dy);
      });
      const end = (e: PointerEvent, cancel: boolean) => {
        if (e.pointerId !== id) return;
        id = -1;
        const held = this.takeHold();
        if (!cancel) this.fireQueue.push({ angle: dragged ? this.aimAngle : null, held });
        this.aiming = false;
        this.aimAngle = null;
        setKnob(0, 0);
        tongue.classList.remove('down');
      };
      on(tongue, 'pointerup', (e: PointerEvent) => end(e, false));
      on(tongue, 'pointercancel', (e: PointerEvent) => end(e, true));
    }
  }

  private jumpHeldTouch = false;

  private takeHold() {
    const h = this.holdStart ? (performance.now() - this.holdStart) / 1000 : 0;
    this.holdStart = 0;
    return h;
  }

  /** Đang giữ nút lưỡi được bao lâu (giây) */
  get holding() {
    return this.holdStart ? (performance.now() - this.holdStart) / 1000 : 0;
  }

  consumeSkill() {
    const s = this.skillQueued && this.enabled;
    this.skillQueued = false;
    return s;
  }

  private syncKeys() {
    const k = this.keys;
    this.left = this.padLeft || k.has('arrowleft') || k.has('a');
    this.right = this.padRight || k.has('arrowright') || k.has('d');
    this.jumpHeld = this.jumpHeldTouch || k.has(' ') || k.has('arrowup') || k.has('w') || k.has('z');
  }

  consumeJump() {
    const j = this.jumpQueued && this.enabled;
    this.jumpQueued = false;
    return j;
  }

  consumeFire(): FireCmd | null {
    const f = this.fireQueue.shift() ?? null;
    return this.enabled ? f : null;
  }

  clearQueued() {
    this.jumpQueued = false;
    this.skillQueued = false;
    this.fireQueue = [];
  }

  detach() {
    for (const c of this.cleanup) c();
    this.cleanup = [];
  }
}
