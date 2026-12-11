// Báo cáo người chơi từ Firebase (nhánh stats/, xem src/net/stats.ts).
// Chạy: npm run stats   (cần đã đăng nhập firebase CLI: firebase login)
import { execFileSync } from 'node:child_process';

const project = process.argv[2] || 'echgame-2e791';
const raw = execFileSync('firebase', ['database:get', '/stats', '--project', project], { encoding: 'utf8', maxBuffer: 1 << 28 });
const s = JSON.parse(raw || 'null') || {};
const players = Object.values(s.players || {});
const levels = s.levels || {};
const days = s.days || {};
const LEVELS = 10;

const fmt = (t) => (t ? new Date(t).toLocaleString('vi-VN') : '-');
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '-');
const DAY = 86400e3;
const now = Date.now();

console.log(`\n🐸 Ếch Iu — thống kê (${new Date().toLocaleString('vi-VN')})\n`);
console.log(`Tổng số người chơi: ${players.length}`);
const by = {};
for (const p of players) by[p.p || '?'] = (by[p.p || '?'] || 0) + 1;
console.log(`  theo nền tảng: ${Object.entries(by).map(([k, v]) => `${k} ${v}`).join(', ') || '-'}`);
console.log(`  mới trong 24 giờ: ${players.filter((p) => p.f > now - DAY).length}, 7 ngày: ${players.filter((p) => p.f > now - 7 * DAY).length}`);
console.log(`  chơi trong 24 giờ: ${players.filter((p) => p.l > now - DAY).length}, 7 ngày: ${players.filter((p) => p.l > now - 7 * DAY).length}`);
console.log(`  đã phá đảo (qua màn ${LEVELS}): ${players.filter((p) => (p.c || 0) >= LEVELS).length}`);

console.log('\nSố người chơi mỗi ngày (14 ngày gần nhất):');
for (const d of Object.keys(days).sort().slice(-14))
  console.log(`  ${d.slice(6, 8)}/${d.slice(4, 6)}/${d.slice(0, 4)}: ${Object.keys(days[d]).length}`);

console.log('\nTừng màn:');
console.log('  Màn | Người đã vào | Người đã qua | Đang kẹt ở màn này | Lượt vào | Lượt qua | Lượt hết mạng | Tỉ lệ qua');
for (let n = 1; n <= LEVELS; n++) {
  const reached = players.filter((p) => (p.r || 0) >= n).length;
  const cleared = players.filter((p) => (p.c || 0) >= n).length;
  // kẹt: đã qua tới màn n-1 nhưng chưa qua màn n
  const stuck = players.filter((p) => (p.c || 0) === n - 1 && (p.r || 0) >= n).length;
  const L = levels[n] || {};
  const row = [n, reached, cleared, stuck, L.start || 0, L.clear || 0, L.lose || 0, pct(L.clear || 0, L.start || 0)];
  console.log('  ' + row.map((v, i) => String(v).padStart(i ? [12, 12, 18, 8, 8, 13, 9][i - 1] : 3)).join(' | '));
}

const recent = [...players].sort((a, b) => (b.l || 0) - (a.l || 0)).slice(0, 10);
console.log('\n10 người chơi gần nhất:');
for (const p of recent) console.log(`  ${fmt(p.l)}  ${(p.p || '?').padEnd(8)} ${p.v || ''}  qua tới màn ${p.c || 0}, đã vào màn ${p.r || 0}`);
console.log('');
