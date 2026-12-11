import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, indexedDBLocalPersistence, signInAnonymously } from 'firebase/auth';
import { Capacitor } from '@capacitor/core';
import {
  getDatabase,
  ref,
  get,
  set,
  update,
  remove,
  push,
  onValue,
  onChildAdded,
  runTransaction,
  onDisconnect,
  goOnline,
  goOffline,
  increment,
  serverTimestamp,
} from 'firebase/database';
import type { Store, Unsub } from './store';

export async function createFirebaseStore(cfg: Record<string, string>): Promise<Store> {
  const app = initializeApp(cfg);
  // Trong app (WebView) không dùng được popup/iframe đăng nhập → khởi tạo tối giản
  const auth = Capacitor.isNativePlatform() ? initializeAuth(app, { persistence: indexedDBLocalPersistence }) : getAuth(app);
  await auth.authStateReady();
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  const db = getDatabase(app);
  const r = (p: string) => ref(db, p);
  let offset = 0;
  let connected = false;
  const waiters = new Set<() => void>();
  // Chưa vào phòng thì chưa kết nối (đỡ chiếm suất trong giới hạn 100 kết nối của gói miễn phí)
  goOffline(db);
  onValue(r('.info/serverTimeOffset'), (s) => (offset = Number(s.val()) || 0));
  onValue(r('.info/connected'), (s) => {
    connected = !!s.val();
    if (connected) for (const w of [...waiters]) w();
  });

  return {
    kind: 'firebase',
    uid: user.uid,
    async get(path) {
      const snap = await get(r(path));
      return snap.exists() ? snap.val() : null;
    },
    set: (path, val) => set(r(path), val),
    update: (path, val) => update(r(path), val),
    remove: (path) => remove(r(path)),
    push(path, val) {
      push(r(path), val).catch((e) => console.warn('push failed', e));
    },
    onValue(path, cb): Unsub {
      return onValue(r(path), (s) => cb(s.exists() ? s.val() : null));
    },
    onChildAdded(path, cb): Unsub {
      return onChildAdded(r(path), (s) => cb(s.key!, s.val()));
    },
    async transaction(path, fn) {
      const res = await runTransaction(r(path), (cur) => fn(cur));
      return { committed: res.committed, value: res.snapshot.val() };
    },
    onDisconnectSet(path, val) {
      onDisconnect(r(path)).set(val);
    },
    cancelOnDisconnect(path) {
      onDisconnect(r(path)).cancel();
    },
    onConnection(cb) {
      return onValue(r('.info/connected'), (s) => cb(!!s.val()));
    },
    connect(on, waitMs = 12000) {
      if (!on) {
        goOffline(db);
        return Promise.resolve(false);
      }
      goOnline(db);
      if (connected) return Promise.resolve(true);
      return new Promise((res) => {
        const done = (ok: boolean) => {
          clearTimeout(t);
          waiters.delete(w);
          res(ok);
        };
        const w = () => done(true);
        const t = setTimeout(() => done(connected), waitMs);
        waiters.add(w);
      });
    },
    serverNow: () => Date.now() + offset,
    log(path, val, inc = [], now = []) {
      const u: Record<string, unknown> = { ...val };
      for (const k of inc) u[k] = increment(1);
      for (const k of now) u[k] = serverTimestamp();
      update(r(path), u).catch((e) => console.warn('stats failed', e));
    },
  };
}
