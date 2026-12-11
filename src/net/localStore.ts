import type { Store, Unsub } from './store';

/**
 * Bản "giả Firebase" chạy giữa các tab cùng trình duyệt bằng BroadcastChannel.
 * Chỉ dùng để thử game khi chưa cấu hình Firebase (mở 2 tab cạnh nhau).
 */
type Msg =
  | { op: 'set'; path: string; val: any; from: string }
  | { op: 'hello'; from: string }
  | { op: 'snapshot'; tree: any; from: string };

const split = (p: string) => p.split('/').filter(Boolean);
const clone = (v: any) => (v === undefined || v === null ? null : JSON.parse(JSON.stringify(v)));

function getAt(tree: any, path: string) {
  let cur = tree;
  for (const k of split(path)) {
    if (cur == null || typeof cur !== 'object') return null;
    cur = cur[k];
  }
  return cur ?? null;
}

function setAt(tree: any, path: string, val: any) {
  const keys = split(path);
  let cur = tree;
  for (let i = 0; i < keys.length - 1; i++) {
    if (cur[keys[i]] == null || typeof cur[keys[i]] !== 'object') cur[keys[i]] = {};
    cur = cur[keys[i]];
  }
  const last = keys[keys.length - 1];
  if (val === null || val === undefined) delete cur[last];
  else cur[last] = clone(val);
}

let pushCounter = 0;
function pushKey() {
  pushCounter++;
  return Date.now().toString(36).padStart(9, '0') + pushCounter.toString(36).padStart(4, '0') + Math.random().toString(36).slice(2, 6);
}

export function createLocalStore(): Store {
  let uid = sessionStorage.getItem('echiu-local-uid');
  if (!uid) {
    uid = 'L' + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem('echiu-local-uid', uid);
  }
  const me = uid;
  const tree: any = {};
  const ch = new BroadcastChannel('echiu-local-db');
  const valueSubs = new Set<{ path: string; cb: (v: any) => void; last: string }>();
  const childSubs = new Set<{ path: string; cb: (k: string, v: any) => void; seen: Set<string> }>();
  const disconnectWrites = new Map<string, any>();

  const related = (a: string, b: string) => {
    const A = split(a).join('/');
    const B = split(b).join('/');
    return A === B || A.startsWith(B + '/') || B.startsWith(A + '/') || A === '' || B === '';
  };

  function notify(path: string) {
    for (const s of valueSubs) {
      if (!related(path, s.path)) continue;
      const v = getAt(tree, s.path);
      const json = JSON.stringify(v);
      if (json === s.last) continue;
      s.last = json;
      queueMicrotask(() => s.cb(clone(v)));
    }
    for (const s of childSubs) {
      if (!related(path, s.path)) continue;
      const obj = getAt(tree, s.path) || {};
      const keys = Object.keys(obj).sort();
      for (const k of keys) {
        if (s.seen.has(k)) continue;
        s.seen.add(k);
        const v = clone(obj[k]);
        queueMicrotask(() => s.cb(k, v));
      }
      for (const k of [...s.seen]) if (!(k in obj)) s.seen.delete(k);
    }
  }

  function applySet(path: string, val: any, broadcast: boolean) {
    setAt(tree, path, val);
    if (broadcast) ch.postMessage({ op: 'set', path, val: clone(val), from: me } satisfies Msg);
    notify(path);
  }

  ch.onmessage = (e: MessageEvent<Msg>) => {
    const m = e.data;
    if (m.from === me) return;
    if (m.op === 'set') applySet(m.path, m.val, false);
    else if (m.op === 'hello') ch.postMessage({ op: 'snapshot', tree: clone(tree), from: me } satisfies Msg);
    else if (m.op === 'snapshot') {
      // Hợp nhất: giữ dữ liệu của mình, thêm phần còn thiếu
      const merge = (dst: any, src: any) => {
        for (const k of Object.keys(src || {})) {
          if (dst[k] && typeof dst[k] === 'object' && typeof src[k] === 'object') merge(dst[k], src[k]);
          else if (!(k in dst)) dst[k] = src[k];
        }
      };
      merge(tree, m.tree);
      notify('');
    }
  };
  ch.postMessage({ op: 'hello', from: me } satisfies Msg);

  window.addEventListener('pagehide', () => {
    for (const [p, v] of disconnectWrites) applySet(p, v, true);
  });

  const store: Store = {
    kind: 'local',
    uid: me,
    async get(path) {
      await new Promise((r) => setTimeout(r, 30));
      return clone(getAt(tree, path));
    },
    async set(path, val) {
      applySet(path, val, true);
    },
    async update(path, val) {
      for (const [k, v] of Object.entries(val)) applySet(path + '/' + k, v, true);
    },
    async remove(path) {
      applySet(path, null, true);
    },
    push(path, val) {
      applySet(path + '/' + pushKey(), val, true);
    },
    onValue(path, cb): Unsub {
      const s = { path, cb, last: '\u0000' };
      valueSubs.add(s);
      notify(path);
      return () => valueSubs.delete(s);
    },
    onChildAdded(path, cb): Unsub {
      const s = { path, cb, seen: new Set<string>() };
      childSubs.add(s);
      notify(path);
      return () => childSubs.delete(s);
    },
    async transaction(path, fn) {
      await new Promise((r) => setTimeout(r, 30));
      const res = fn(clone(getAt(tree, path)));
      if (res === undefined) return { committed: false, value: getAt(tree, path) };
      applySet(path, res, true);
      return { committed: true, value: clone(res) };
    },
    onDisconnectSet(path, val) {
      disconnectWrites.set(path, val);
    },
    cancelOnDisconnect(path) {
      disconnectWrites.delete(path);
    },
    log() {},
    onConnection(cb) {
      queueMicrotask(() => cb(true));
      return () => {};
    },
    connect: async () => true,
    serverNow: () => Date.now(),
  };
  return store;
}
