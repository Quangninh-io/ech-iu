import type { Store } from './store';
import { platform, appVersion } from '../native';

/**
 * Thống kê người chơi trên Firebase Realtime Database (nhánh `stats/`, chỉ ghi, app không đọc được).
 * Mỗi máy tự ghi cho người chơi của mình (uid ẩn danh):
 *  - stats/players/{uid}: p nền tảng, v phiên bản, f lần đầu chơi, l lần chơi gần nhất,
 *    r màn cao nhất đã vào, c màn cao nhất đã qua, n tổng số lần qua màn
 *  - stats/levels/{màn}: start / clear / lose — số lượt vào màn, qua màn, hết mạng (mỗi người tính riêng)
 *  - stats/days/{yyyymmdd}/{uid}: true — ai chơi trong ngày
 * Màn đánh số từ 1. Xem báo cáo: `npm run stats`.
 */

type Rec = { uid: string; r: number; c: number };
const KEY = 'echiu-stats';

function loadRec(uid: string): Rec | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    return v && v.uid === uid ? v : null;
  } catch {
    return null;
  }
}

let version = '';
appVersion().then((v) => (version = v.slice(0, 20)));

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
};

/** level: chỉ số màn (từ 0) */
export function logLevel(store: Store, ev: 'start' | 'clear' | 'lose', level: number) {
  if (store.kind !== 'firebase') return;
  const uid = store.uid;
  const n = level + 1;
  const old = loadRec(uid);
  const rec: Rec = old ?? { uid, r: 0, c: 0 };
  const me = `players/${uid}`;
  const val: Record<string, string | number | boolean> = {
    [`${me}/p`]: platform,
    [`days/${today()}/${uid}`]: true,
  };
  if (version) val[`${me}/v`] = version;
  const inc = [`levels/${n}/${ev}`];
  const now = [`${me}/l`];
  if (!old) now.push(`${me}/f`);
  if (n > rec.r) val[`${me}/r`] = rec.r = n;
  if (ev === 'clear') {
    inc.push(`${me}/n`);
    if (n > rec.c) val[`${me}/c`] = rec.c = n;
  }
  store.log('stats', val, inc, now);
  try {
    localStorage.setItem(KEY, JSON.stringify(rec));
  } catch {}
}
