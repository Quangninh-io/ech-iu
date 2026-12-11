import './style.css';
import { firebaseConfigFromEnv, type Store } from './net/store';
import { createLocalStore } from './net/localStore';
import { Room, RoomError, type Meta } from './net/room';
import { logLevel } from './net/stats';
import { Game, resetTutor, type HudStatus, type TutorView } from './game/game';
import { Input } from './game/input';
import { audio } from './game/audio';
import { loadSprites, SKIN_URLS } from './game/sprites';
import { LEVELS } from './game/levels';
import { SKINS, THEMES, MAX_LIVES, SKILL } from './game/constants';
import { initAds, rewardedAvailable, showRewarded, showInterstitialNow } from './ads';
import { initNative, isNative, platform, shareRoom, onBackButton, exitApp, hapticsOn, setHaptics, haptic, appVersion, openUrl, PRIVACY_URL, TERMS_URL, SUPPORT_URL } from './native';
import { L, tr, appName, getLang, setLang, applyDocLang } from './i18n';

/** Chỉ Android cho app tự thoát (iOS: Apple không cho, người dùng vuốt lên để đóng) */
const canQuit = isNative && platform === 'android';

const ui = document.getElementById('ui')!;
const canvas = document.getElementById('game') as HTMLCanvasElement;
let store: Store;
let room: Room | null = null;
let game: Game | null = null;
let input: Input | null = null;
let unsubRoom: (() => void) | null = null;
let selectedLevel = 0;
let clearTimer = 0;
let lastPhaseKey = '';
/** lượt chơi màn (seq) đã ghi thống kê vào màn */
let statSeq = -1;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => ui.querySelector<T>(sel)!;

const getName = () => localStorage.getItem('echiu-name') || '';
const unlocked = () => Math.min(LEVELS.length - 1, Number(localStorage.getItem('echiu-unlocked') || 0));
const unlock = (lvl: number) => {
  if (lvl > unlocked()) localStorage.setItem('echiu-unlocked', String(Math.min(LEVELS.length - 1, lvl)));
};

const skinName = (i: number) => {
  const s = SKINS[i] ?? SKINS[0];
  return L(s.name, s.en);
};

/** Xem quảng cáo nhận thưởng lúc hết mạng thì hồi bấy nhiêu mạng */
const REVIVE_LIVES = 3;

/** Vai trò của nhân vật khi đánh Boss */
const roleText = (i: number) =>
  SKINS[i]?.male
    ? L('💪 <b>Ếch Nam</b>: giữ LƯỠI 0,7s bắn Lưỡi Đạn Nặng, nuốt đạn nhổ ngược', '💪 <b>Boy</b>: hold TONGUE 0.7s for a Heavy Tongue, swallow shots and spit them back')
    : L('🪷 <b>Ếch Nữ</b>: lưỡi dài hơn, nút KHIÊN chặn đòn cho cả hai', '🪷 <b>Girl</b>: longer tongue, SHIELD blocks a hit for both of you');

function toast(msg: string) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  // gắn vào body: các màn (sảnh...) vẽ lại ui.innerHTML không xoá mất thông báo
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

// ======================= Khởi động =======================
async function boot() {
  ui.innerHTML = `<div class="screen"><div class="card"><div class="logo"><div class="heart">💚</div></div><p>${L('Đang tải...', 'Loading...')}</p></div></div>`;
  applyDocLang();
  initNative();
  initAds();
  onBackButton(handleBack);
  window.addEventListener('pointerdown', () => audio.unlock(), { capture: true });
  window.addEventListener('keydown', () => audio.unlock(), { capture: true });
  await loadSprites();
  // bản dev: thêm ?local để thử 2 tab không cần Firebase
  const forceLocal = import.meta.env.DEV && new URLSearchParams(location.search).has('local');
  const cfg = forceLocal ? null : firebaseConfigFromEnv();
  if (cfg) {
    try {
      const { createFirebaseStore } = await import('./net/firebaseStore');
      store = await createFirebaseStore(cfg);
    } catch (e) {
      console.error(e);
      ui.innerHTML = `<div class="screen"><div class="card"><h2>${L('Không kết nối được máy chủ 😢', 'Could not connect to the server 😢')}</h2>
        <p class="note">${esc(String((e as Error)?.message || e))}</p>
        <button class="btn" onclick="location.reload()">${L('Thử lại', 'Try again')}</button></div></div>`;
      return;
    }
  } else {
    store = createLocalStore();
  }
  window.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize);
  resize();

  // Tự vào lại phòng khi tải lại trang
  const params = new URLSearchParams(location.search);
  const urlRoom = params.get('room');
  const last = sessionStorage.getItem('echiu-room');
  if (last && getName() && (!urlRoom || urlRoom.toUpperCase() === last)) {
    try {
      await enterRoom(await Room.join(store, last, getName()));
      return;
    } catch {
      sessionStorage.removeItem('echiu-room');
    }
  }
  showHome(urlRoom || '');
}

/**
 * Tỉ lệ độ phân giải canvas (1 = nét nhất). Máy vẽ không kịp thì game báo "slow" → hạ dần.
 * Nhớ theo phiên bản trình duyệt/WebView: WebView cập nhật (có thể nhanh hơn) thì thử lại từ đầu.
 */
// 'echiu-rs' cũ hạ quá tay (vài lần khựng là hạ, xuống tới ~50% → mờ hẳn): bỏ giá trị đã lưu, dùng khoá mới
const RS_KEY = 'echiu-rs2';
localStorage.removeItem('echiu-rs');
let renderScale = (() => {
  try {
    const v = JSON.parse(localStorage.getItem(RS_KEY) || 'null');
    if (v && v.ua === navigator.userAgent && v.s > 0) return v.s as number;
  } catch {}
  return 1;
})();
function lowerRes() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  // mỗi lần hạ 15%, không thấp hơn 70% và ~1,5 điểm ảnh thật / điểm CSS (kẻo mờ)
  const next = Math.max(0.7, 1.5 / dpr, renderScale * 0.85);
  if (next >= renderScale - 0.01) return;
  renderScale = next;
  localStorage.setItem(RS_KEY, JSON.stringify({ ua: navigator.userAgent, s: renderScale }));
  resize();
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5) * renderScale;
  const w = window.innerWidth,
    h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
}

// ======================= Trang chủ =======================
function showHome(prefillCode = '', error = '') {
  document.body.classList.remove('in-game');
  const local = store.kind === 'local';
  ui.innerHTML = `
  <div class="screen"><div class="card lobby">
    <div class="col">
    <div class="logo"><img src="${SKIN_URLS[0]}" alt=""><div class="heart">💗</div><img src="${SKIN_URLS[1]}" alt="" style="scale:-1 1"></div>
    <h1>${appName()}</h1>
    <p class="sub">${L('Lè lưỡi, nuốt nhau, nhổ nhau về tới đích 💕', 'Stick out your tongue, swallow and spit each other to the finish 💕')}</p>
    ${isNative ? '' : `<p class="note">${L('Chơi tốt nhất trên điện thoại xoay ngang. Máy tính: ← → / A D để đi, Space để nhảy, giữ chuột để ngắm lưỡi, E để bật Khiên, F để bắn Đạn Ruồi.', 'Best on a phone held sideways. Computer: ← → / A D to move, Space to jump, hold the mouse to aim the tongue, E for Shield, F to shoot Fly Bullets.')}</p>`}
    </div>
    <div class="col">
    ${
      local
        ? `<div class="banner">${L('⚠️ Chưa cấu hình Firebase — đang ở <b>chế độ thử</b>: mở 2 tab trên cùng trình duyệt để chơi với nhau.', '⚠️ Firebase is not set up — <b>test mode</b>: open 2 tabs in the same browser to play together.')}</div>`
        : ''
    }
    <label class="field" for="name">${L('Tên của bạn', 'Your name')}</label>
    <input id="name" class="text" maxlength="16" placeholder="${L('VD: Bé Ếch', 'e.g. Froggy')}" value="${esc(getName())}" autocomplete="nickname">
    <button class="btn" id="create">🏠 ${L('Tạo phòng mới', 'Create a room')}</button>
    <div class="row" style="margin-top:4px">
      <input id="code" class="text code" maxlength="4" placeholder="${L('MÃ', 'CODE')}" value="${esc(prefillCode.toUpperCase())}" autocomplete="off" style="margin-top:12px">
      <button class="btn green" id="join">${L('Vào phòng', 'Join')}</button>
    </div>
    <p class="error" id="err">${esc(error)}</p>
    </div>
  </div><div class="corner-group"><button class="corner-guide" id="guide">📖 ${L('Hướng dẫn', 'How to play')}</button><button class="corner-guide" id="settings">⚙️ ${L('Cài đặt', 'Settings')}</button></div>${canQuit ? `<button class="corner-quit" id="quit">✖️ ${L('Thoát', 'Quit')}</button>` : ''}</div>`;
  ui.querySelector<HTMLButtonElement>('#quit')?.addEventListener('click', confirmQuit);
  $('#guide').onclick = () => showGuide();
  // đổi ngôn ngữ trong Cài đặt: vẽ lại màn hình chính, giữ tên và mã đang gõ
  $('#settings').onclick = () =>
    showSettings(() => {
      const keepName = ui.querySelector<HTMLInputElement>('#name')?.value ?? '';
      const keepCode = ui.querySelector<HTMLInputElement>('#code')?.value ?? prefillCode;
      if (keepName.trim()) localStorage.setItem('echiu-name', keepName.trim());
      showHome(keepCode);
    });
  const nameEl = $<HTMLInputElement>('#name');
  const codeEl = $<HTMLInputElement>('#code');
  const err = $('#err');
  const needName = () => {
    const n = nameEl.value.trim();
    if (!n) {
      err.textContent = L('Nhập tên trước nhé', 'Enter your name first');
      nameEl.focus();
      return null;
    }
    localStorage.setItem('echiu-name', n);
    return n;
  };
  const busy = (b: boolean) => ui.querySelectorAll<HTMLButtonElement>('button').forEach((x) => (x.disabled = b));
  $('#create').onclick = async () => {
    const n = needName();
    if (!n) return;
    busy(true);
    try {
      await enterRoom(await Room.create(store, n));
    } catch (e) {
      err.textContent = e instanceof RoomError ? e.message : L('Lỗi kết nối, thử lại nhé', 'Connection error, please try again');
      console.error(e);
      busy(false);
    }
  };
  const join = async () => {
    const n = needName();
    if (!n) return;
    busy(true);
    try {
      await enterRoom(await Room.join(store, codeEl.value, n));
    } catch (e) {
      err.textContent = e instanceof RoomError ? e.message : L('Lỗi kết nối, thử lại nhé', 'Connection error, please try again');
      console.error(e);
      busy(false);
    }
  };
  $('#join').onclick = join;
  codeEl.onkeydown = (e) => {
    if (e.key === 'Enter') join();
  };
  codeEl.oninput = () => (codeEl.value = codeEl.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
}

// ======================= Phòng =======================
async function enterRoom(r: Room) {
  room = r;
  sessionStorage.setItem('echiu-room', r.code);
  if (!isNative) {
    const url = new URL(location.href);
    url.searchParams.set('room', r.code);
    history.replaceState(null, '', url);
  }
  selectedLevel = Math.min(unlocked(), LEVELS.length - 1);
  lastPhaseKey = '';
  unsubRoom = r.onChange(onRoomChange);
  onRoomChange();
}

async function leaveRoom() {
  stopGame();
  unsubRoom?.();
  unsubRoom = null;
  const r = room;
  room = null;
  sessionStorage.removeItem('echiu-room');
  const url = new URL(location.href);
  url.searchParams.delete('room');
  history.replaceState(null, '', url);
  await r?.leave();
  showHome();
}

function onRoomChange() {
  const r = room;
  if (!r) return;
  const m = r.meta;
  if (!m) return;
  if (m.phase === 'lobby') {
    stopGame();
    showLobby(r, m);
    return;
  }
  // đang chơi
  const names: [string, string] = [r.players[0]?.name || L('Ếch 1', 'Frog 1'), r.players[1]?.name || L('Ếch 2', 'Frog 2')];
  if (!game) startGame(r, m, names);
  const g = game!;
  g.skins = m.skins;
  g.theme = m.theme ?? 0;
  g.names = names;
  if (g.seq !== m.seq) g.load(m.level, m.seq);
  g.setPhase(m.phase === 'play' ? 'play' : m.phase === 'clear' ? 'clear' : m.phase === 'lose' ? 'lose' : 'end');
  renderLives(m.lives ?? MAX_LIVES);
  $('#lvl-name').textContent = `${m.level + 1}. ${tr(LEVELS[m.level].name)}`;

  const key = `${m.phase}:${m.seq}`;
  if (key !== lastPhaseKey) {
    lastPhaseKey = key;
    renderPhaseOverlay(r, m);
    // thống kê: mỗi lượt chơi màn (seq) tính 1 lần vào màn; hồi mạng chơi tiếp không tính lại
    if (m.phase === 'play' && m.seq !== statSeq) {
      statSeq = m.seq;
      logLevel(r.store, 'start', m.level);
    } else if (m.phase === 'clear' || m.phase === 'lose') logLevel(r.store, m.phase, m.level);
  }
  const partner = r.partner;
  const off = $('#offline');
  if (off) off.style.display = !partner || !partner.online ? 'flex' : 'none';
}

// ======================= Sảnh chờ =======================
let lastMySkin: number | null = null;
let pickingSkin = false;
const sexTag = (i: number) => (SKINS[i]?.male ? L('Nam', 'Boy') : L('Nữ', 'Girl'));

function showLobby(r: Room, m: Meta) {
  document.body.classList.remove('in-game');
  const me = r.slot;
  const sameSex = !!SKINS[m.skins[0]]?.male === !!SKINS[m.skins[1]]?.male;
  const both = r.players[0]?.online && r.players[1]?.online && !sameSex;
  // người ấy chọn vai trùng giới → nhân vật của mình được tự đổi sang bản khác giới
  if (lastMySkin !== null && m.skins[me] !== lastMySkin && !pickingSkin)
    toast(L(`Người ấy chọn vai ${sexTag(m.skins[1 - me])} nên bạn được đổi sang ${skinName(m.skins[me])} (${sexTag(m.skins[me])}) 💞`, `Your partner picked a ${sexTag(m.skins[1 - me])} so you became ${skinName(m.skins[me])} (${sexTag(m.skins[me])}) 💞`));
  lastMySkin = m.skins[me];
  const slotCard = (s: 0 | 1) => {
    const p = r.players[s];
    const on = !!p?.online;
    const skin = m.skins[s];
    return `<div class="player ${on ? '' : 'empty'}">
      <div class="dot ${on ? 'on' : ''}"></div>
      <img src="${SKIN_URLS[skin]}" alt="" ${s === 1 ? 'style="transform:scaleX(-1)"' : ''}>
      <div class="pname">${on ? esc(p!.name) : L('Đang chờ...', 'Waiting...')}</div>
      <div class="ptag">${s === me ? L('Bạn', 'You') : L('Người ấy', 'Partner')} · ${skinName(skin)}</div>
    </div>`;
  };
  const maxLv = Math.max(unlocked(), m.level);
  const levelBtns = LEVELS.map(
    (_, i) => `<button data-lv="${i}" class="${i === selectedLevel ? 'sel' : ''}" ${i > maxLv || !r.isHost ? 'disabled' : ''}>${i + 1}</button>`,
  ).join('');
  ui.innerHTML = `
  <div class="screen"><div class="card lobby">
    <div class="col">
      <p style="margin:0;font-weight:700">${L('Mã phòng', 'Room code')}</p>
      <div class="room-code">${r.code}</div>
      <button class="btn small light" id="share">📨 ${L('Gửi link cho người ấy', 'Send link to your partner')}</button>
      <div class="players">${slotCard(0)}${slotCard(1)}</div>
      <div class="skin-pick" aria-label="${L('Chọn nhân vật', 'Choose character')}">${SKINS.map(
        (_, i) => {
          const taken = m.skins[1 - me] === i;
          return `<button data-skin="${i}" class="${m.skins[me] === i ? 'sel' : taken ? 'taken' : ''}" ${taken ? 'disabled' : ''} title="${skinName(i)}${taken ? ' · ' + L('Người ấy đã chọn', 'Taken by partner') : ''}"><img src="${SKIN_URLS[i]}" alt="${skinName(i)}"><span class="sex ${SKINS[i].male ? 'm' : 'f'}">${sexTag(i)}</span>${taken ? '<span class="lock">🔒</span>' : ''}</button>`;
        },
      ).join('')}</div>
      <p class="note role">${roleText(m.skins[me])}</p>
    </div>
    <div class="col">
      <p style="margin:0;font-weight:700">${L('Chọn màn', 'Choose level')}</p>
      <div class="levels">${levelBtns}</div>
      <div class="level-name">${L('Màn', 'Level')} ${selectedLevel + 1}: ${esc(tr(LEVELS[selectedLevel].name))}</div>
      <div class="theme-pick">${THEMES.map(
        (t, i) => `<button data-theme="${i}" class="${(m.theme ?? 0) === i ? 'sel' : ''}" ${r.isHost ? '' : 'disabled'}>${t.icon} ${L(t.name, t.en)}</button>`,
      ).join('')}</div>
      ${
        r.isHost
          ? `<button class="btn green" id="start" ${both ? '' : 'disabled'}>${both ? L('▶ Bắt đầu chơi', '▶ Start') : L('Chờ người ấy vào phòng...', 'Waiting for your partner...')}</button>`
          : `<p class="note" style="font-weight:700">${L('Chờ chủ phòng bấm bắt đầu...', 'Waiting for the host to start...')}</p>`
      }
      <button class="btn small light" id="leave">${L('Rời phòng', 'Leave room')}</button>
    </div>
  </div><button class="corner-guide" id="guide">📖 ${L('Hướng dẫn', 'How to play')}</button></div>`;
  $('#share').onclick = async () => {
    if ((await shareRoom(r.code)) === 'copied') toast(L('Đã sao chép link!', 'Link copied!'));
  };
  ui.querySelectorAll<HTMLButtonElement>('.skin-pick button').forEach((b) => {
    b.onclick = async () => {
      if (b.disabled || b.classList.contains('sel')) return;
      const skin = Number(b.dataset.skin);
      const swap = !!SKINS[skin]?.male === !!SKINS[m.skins[1 - me]]?.male;
      pickingSkin = true;
      const ok = await r.setSkin(skin).finally(() => (pickingSkin = false));
      if (!ok) toast(L('Người ấy đã chọn nhân vật này rồi', 'Your partner already picked this one'));
      else if (swap) toast(L(`Người ấy được đổi sang ${skinName(m.skins[1 - me] ^ 1)} để đủ 1 Nam 1 Nữ`, `Your partner became ${skinName(m.skins[1 - me] ^ 1)} so you are one Boy + one Girl`));
    };
  });
  ui.querySelectorAll<HTMLButtonElement>('.theme-pick button').forEach((b) => {
    b.onclick = () => r.setMeta({ theme: Number(b.dataset.theme) });
  });
  ui.querySelectorAll<HTMLButtonElement>('.levels button').forEach((b) => {
    b.onclick = () => {
      selectedLevel = Number(b.dataset.lv);
      showLobby(r, m);
    };
  });
  const start = ui.querySelector<HTMLButtonElement>('#start');
  if (start)
    start.onclick = () => {
      goFullscreen();
      r.goLevel(selectedLevel, 'play');
    };
  $('#leave').onclick = leaveRoom;
  $('#guide').onclick = () => showGuide();
}

function goFullscreen() {
  const el = document.documentElement as any;
  if (isNative || !matchMedia('(pointer: coarse)').matches) return;
  const p = el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.();
  Promise.resolve(p)
    .then(() => (screen.orientation as any)?.lock?.('landscape'))
    .catch(() => {});
}

// ======================= Trong game =======================
function startGame(r: Room, m: Meta, names: [string, string]) {
  document.body.classList.add('in-game');
  if (new URLSearchParams(location.search).has('touch')) document.body.classList.add('show-touch');
  ui.innerHTML = `
  <div class="hud">
    <div class="pill" id="lvl-name"></div>
    <div class="pill">🪰 <span id="flies">0/0</span></div>
    <div class="pill lives" id="lives" aria-label="${L('Số mạng', 'Lives')}"></div>
    <div class="pill item-pill hide" id="item-pill"></div>
    <div class="spacer"></div>
    <div class="ping" id="ping"></div>
    <button class="icon-btn" id="emote-btn" aria-label="${L('Biểu cảm', 'Emotes')}">💕</button>
    <button class="icon-btn" id="pause-btn" aria-label="${L('Tạm dừng', 'Pause')}">⏸</button>
  </div>
  <div class="boss-bar hide" id="boss-bar"><div class="bname" id="boss-name"></div><div class="bar"><div id="boss-fill"></div></div></div>
  <div class="tip hide" id="tip"></div>
  <div class="tutor hide" id="tutor"><b class="tut-badge">💡 ${L('Lần đầu gặp', 'First time')}</b><span id="tutor-text"></span><button id="tutor-x" aria-label="${L('Đã hiểu', 'Got it')}">✕</button></div>
  <div class="emote-bar hide" id="emotes">
    ${['❤️', '😘', '😆', '😤', '🆘'].map((e) => `<button class="icon-btn" data-e="${e}">${e}</button>`).join('')}
  </div>
  <div class="controls">
    <div id="tut-hand" class="hide">👆</div>
    <div id="pad-move"><div class="arrow l">◀</div><div class="arrow r">▶</div></div>
    <div class="act" id="btn-tongue"><div id="tongue-knob">👅<span>${L('LƯỠI', 'TONGUE')}</span></div></div>
    <div class="act hide" id="btn-spit"><div id="spit-knob">💨<span>${L('NHỔ', 'SPIT')}</span></div></div>
    <div class="act" id="btn-jump">⤒<span>${L('NHẢY', 'JUMP')}</span></div>
    <div class="act hide" id="btn-skill">🪷<span>${L('KHIÊN', 'SHIELD')}</span><b class="cd"></b></div>
    <div class="act empty" id="btn-shoot">🪰<span>${L('BẮN', 'SHOOT')}</span><b class="cd"></b><i class="prog"></i></div>
  </div>
  <div id="phase-overlay"></div>
  <div class="overlay" id="offline" style="display:none"><div class="card">
    <div class="big-emoji">📡</div><h2>${L('Người ấy mất kết nối', 'Your partner disconnected')}</h2>
    <p class="note">${L('Đang chờ người ấy quay lại phòng', 'Waiting for your partner to return to room')} <b>${r.code}</b>...</p>
    <button class="btn small light" id="off-leave">${L('Rời phòng', 'Leave room')}</button>
  </div></div>
  <div id="pause-overlay"></div>`;

  input = new Input();
  input.attach(ui, canvas);
  let tipText: string | null = null;
  let bellyText: string | null = null;
  let coachText: string | null = null;
  let coachTimer = 0;
  const tipEl = $('#tip');
  let tutorOn: TutorView | null = null;
  const tutorEl = $('#tutor');
  const handEl = $('#tut-hand');
  /** nút cần bấm nhấp nháy + bàn tay minh hoạ kéo ngắm. Đang ngậm thì "nút LƯỠI" trong mẹo là nút NHỔ */
  applyTutorButtons = () => {
    const t = tutorOn;
    const spitOn = !ui.querySelector('#btn-spit')?.classList.contains('hide');
    const which = t?.btn === 'tongue' && spitOn ? 'spit' : t?.btn;
    ui.querySelectorAll('.tut-pulse').forEach((e) => e.classList.remove('tut-pulse'));
    if (which) ui.querySelector(which === 'move' ? '#pad-move' : `#btn-${which}`)?.classList.add('tut-pulse');
    const btn = ui.querySelector<HTMLElement>(spitOn ? '#btn-spit' : '#btn-tongue');
    const aim = t?.aim;
    handEl.classList.toggle('hide', aim == null || !btn || btn.offsetParent === null);
    if (aim != null && btn) {
      const r = btn.getBoundingClientRect();
      handEl.style.left = `${r.left + r.width / 2}px`;
      handEl.style.top = `${r.top + r.height / 2}px`;
      handEl.style.setProperty('--dx', `${Math.cos(aim) * 46}px`);
      handEl.style.setProperty('--dy', `${Math.sin(aim) * 46}px`);
    }
  };
  const showTip = () => {
    // mẹo lần đầu thay chỗ biển gợi ý; lúc đang trong miệng / có gợi ý đánh Rắn thì nhường chỗ
    const urgent = !!(bellyText || coachText);
    tutorEl.classList.toggle('hide', !tutorOn || urgent);
    const t = bellyText || coachText || (tutorOn ? null : tipText);
    tipEl.classList.toggle('hide', !t);
    tipEl.classList.toggle('belly', !!bellyText);
    tipEl.classList.toggle('coach', !bellyText && !!coachText);
    if (t) tipEl.textContent = t;
  };
  game = new Game(
    canvas,
    r,
    input,
    {
      setTip: (t) => {
        tipText = t ? tr(t) : null;
        showTip();
      },
      setInBelly: (t) => {
        bellyText = t;
        showTip();
      },
      tutor: (t) => {
        tutorOn = t;
        if (t) $('#tutor-text').textContent = t.text;
        applyTutorButtons();
        showTip();
      },
      coach: (t, sec) => {
        coachText = t;
        clearTimeout(coachTimer);
        coachTimer = window.setTimeout(() => {
          coachText = null;
          if (tipEl.isConnected) showTip();
        }, sec * 1000);
        showTip();
      },
      slow: lowerRes,
      setFlies: (a, b) => ($('#flies').textContent = `${a}/${b}`),
      setPing: (ms) => ($('#ping').textContent = ms === null ? '' : `${ms}ms${room?.direct ? ' ⚡' : ''}`),
      onExitReady: () => onExitReady(),
      onDie: () => {
        const rr = room;
        if (rr?.meta) rr.loseLife(rr.meta.seq);
      },
      setStatus: renderStatus,
      flash: (id) => {
        const el = ui.querySelector<HTMLElement>(`#btn-${id}`);
        if (!el) return;
        el.classList.remove('flash');
        void el.offsetWidth;
        el.classList.add('flash');
      },
    },
    m.skins,
    names,
    m.theme ?? 0,
  );
  game.start();
  if (import.meta.env.DEV) (window as any).__game = game;

  const emotes = $('#emotes');
  $('#emote-btn').onclick = () => emotes.classList.toggle('hide');
  emotes.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
    b.onclick = () => {
      game?.emote(b.dataset.e!);
      emotes.classList.add('hide');
    };
  });
  $('#pause-btn').onclick = showPause;
  $('#tutor-x').onclick = () => game?.skipTutor();
  $('#off-leave').onclick = leaveRoom;
}

function stopGame() {
  clearTimeout(clearTimer);
  game?.destroy();
  game = null;
  input?.detach();
  input = null;
  shownLives = -1;
  document.body.classList.remove('in-game', 'boss-on');
}

/** Chủ phòng: cả hai đã vào đích */
async function onExitReady() {
  const r = room;
  if (!r || !r.meta || !r.isHost) return;
  const m = r.meta;
  await r.store.transaction(`rooms/${r.code}/meta`, (cur: Meta | null) => {
    if (!cur || cur.seq !== m.seq || cur.phase !== 'play') return undefined;
    return { ...cur, phase: 'clear' };
  });
  clearTimeout(clearTimer);
  clearTimer = window.setTimeout(() => {
    if (!room || !room.meta || room.meta.seq !== m.seq) return;
    if (m.level + 1 < LEVELS.length) room.goLevel(m.level + 1, 'play', m.seq);
    else room.setMeta({ phase: 'end' });
  }, 3000);
}

const ITEM_ICON = ['', '🪲', '🫧', '✨'];
const itemName = (k: number) =>
  [
    '',
    L('Bọ Cánh Cứng', 'Beetle'),
    L('Bong Bóng Khí', 'Air Bubble'),
    L('Đom Đóm', 'Firefly'),
  ][k] ?? '';

/** Vật phẩm đang mang, nút Khiên, máu Rắn */
let applyTutorButtons = () => {};

function renderStatus(s: HudStatus) {
  const spit = ui.querySelector<HTMLElement>('#btn-spit');
  if (spit && spit.classList.contains('hide') === s.spit) {
    spit.classList.toggle('hide', !s.spit);
    ui.querySelector('.controls')?.classList.toggle('mouth-full', s.spit);
    applyTutorButtons();
  }
  const item = ui.querySelector<HTMLElement>('#item-pill');
  if (item) {
    item.classList.toggle('hide', !s.items.length);
    // 1 món: hiện tên; nhiều món: chỉ hiện biểu tượng cho gọn
    item.textContent = s.items
      .map((k) => `${ITEM_ICON[k]}${s.items.length === 1 ? ` ${itemName(k)}` : ''}${k === 3 && s.itemT ? ` ${s.itemT}s` : ''}`)
      .join('  ');
  }
  const btn = ui.querySelector<HTMLElement>('#btn-skill');
  if (btn) {
    btn.classList.toggle('hide', s.skill === 0);
    btn.classList.toggle('cooling', s.skill === 3);
    btn.classList.toggle('active', s.skill === 2);
    const cd = btn.querySelector<HTMLElement>('.cd');
    if (cd) cd.textContent = s.skill === 3 ? String(s.cd) : '';
  }
  const sh = ui.querySelector<HTMLElement>('#btn-shoot');
  if (sh) {
    sh.classList.toggle('empty', s.shots === 0);
    const n = sh.querySelector<HTMLElement>('.cd');
    if (n) n.textContent = String(s.shots);
    // vạch tích ruồi cho viên kế tiếp
    const pr = sh.querySelector<HTMLElement>('.prog');
    if (pr) pr.style.setProperty('--p', String(s.prog / SKILL.fliesPerShot));
  }
  const bar = ui.querySelector<HTMLElement>('#boss-bar');
  if (bar) {
    bar.classList.toggle('hide', !s.boss);
    document.body.classList.toggle('boss-on', !!s.boss);
    if (s.boss) {
      bar.classList.toggle('armor', s.boss.armor);
      $('#boss-name').textContent = `⚡ ${s.boss.big ? L('Rắn Điện 3 Đầu', 'Three-Headed Volt Snake') : L('Rắn Điện', 'Volt Snake')} ${s.boss.hp}/${s.boss.max}${s.boss.armor ? ' 🛡' : ''}`;
      $('#boss-fill').style.width = `${(100 * s.boss.hp) / s.boss.max}%`;
    }
  }
}

/** Thanh mạng: tim đỏ = còn, tim trắng = đã mất; rung lên khi vừa mất mạng */
let shownLives = -1;
function renderLives(n: number) {
  const el = ui.querySelector<HTMLElement>('#lives');
  if (!el) return;
  if (n === shownLives && el.childElementCount) return;
  const lost = shownLives > n && shownLives !== -1;
  shownLives = n;
  el.innerHTML = Array.from({ length: MAX_LIVES }, (_, i) => `<span class="${i < n ? '' : 'gone'}">${i < n ? '❤️' : '🤍'}</span>`).join('');
  if (lost) {
    el.classList.remove('hit');
    void el.offsetWidth;
    el.classList.add('hit');
  }
}

function renderPhaseOverlay(r: Room, m: Meta) {
  const el = $('#phase-overlay');
  if (!el) return;
  if (m.phase === 'play') {
    el.innerHTML = '';
    return;
  }
  const flies = $('#flies').textContent;
  if (m.phase === 'clear') {
    unlock(m.level + 1);
    el.innerHTML = `<div class="overlay clear"><div class="card">
      <div class="big-emoji">🎉</div><h2>${L(`Qua màn ${m.level + 1}!`, `Level ${m.level + 1} cleared!`)}</h2>
      <p style="margin:0;font-weight:700">🪰 ${L('Ruồi', 'Flies')}: ${flies}</p>
      <p class="note">${m.level + 1 < LEVELS.length ? L('Chuẩn bị sang màn tiếp theo...', 'Get ready for the next level...') : L('Sắp về tới nhà rồi...', 'Almost home...')}</p>
      <div class="progress"><div></div></div>
    </div></div>`;
    return;
  }
  if (m.phase === 'lose') {
    // 2 lựa chọn: xem quảng cáo nhận thưởng để hồi mạng chơi tiếp tại chỗ (mỗi lượt chơi màn chỉ 1 lần),
    // hoặc chơi lại / về sảnh (phải xem 1 quảng cáo xen kẽ — chỗ duy nhất có quảng cáo xen kẽ)
    const canRevive = rewardedAvailable && !m.revived;
    const adTag = rewardedAvailable ? ` <small>${L('(có quảng cáo)', '(ad)')}</small>` : '';
    el.innerHTML = `<div class="overlay"><div class="card">
      <div class="big-emoji">💔</div><h2>${L('Hết mạng rồi!', 'Out of lives!')}</h2>
      <p class="sub" style="margin-top:0">${L(`Hai bạn đã dùng hết ${MAX_LIVES} mạng ở màn ${m.level + 1}.`, `You two used all ${MAX_LIVES} lives on level ${m.level + 1}.`)}</p>
      ${canRevive ? `<button class="btn green" id="lose-revive">📺 ${L(`Xem quảng cáo, hồi ${REVIVE_LIVES} mạng chơi tiếp`, `Watch an ad: +${REVIVE_LIVES} lives, keep going`)}</button>` : ''}
      ${
        r.isHost
          ? `<button class="btn ${canRevive ? 'small light' : 'green'}" id="lose-retry">🔁 ${L('Chơi lại màn này', 'Retry this level')}${adTag}</button><button class="btn small light" id="lose-lobby">🏠 ${L('Về sảnh chọn màn', 'Back to lobby')}${adTag}</button>`
          : `<p class="note">${L('Hoặc chờ chủ phòng chọn chơi lại...', 'Or wait for the host to retry...')}</p>`
      }
      <button class="btn small light" id="lose-leave">🚪 ${L('Rời phòng', 'Leave room')}</button>
    </div></div>`;
    const btns = () => el.querySelectorAll<HTMLButtonElement>('button');
    const busy = (on: boolean) => btns().forEach((b) => (b.disabled = on && b.id !== 'lose-leave'));
    /** còn đang ở đúng màn thua này không (người ấy có thể đã hồi mạng / chơi lại trong lúc mình xem quảng cáo) */
    const stillLost = () => r.meta?.phase === 'lose' && r.meta.seq === m.seq;
    const revive = el.querySelector<HTMLButtonElement>('#lose-revive');
    if (revive)
      revive.onclick = async () => {
        busy(true);
        const label = revive.innerHTML;
        revive.textContent = L('Đang tải quảng cáo...', 'Loading ad...');
        const ok = await showRewarded();
        if (ok && stillLost()) await r.revive(m.seq, REVIVE_LIVES);
        else if (!ok && stillLost()) {
          toast(L('Chưa xem hết quảng cáo hoặc chưa có quảng cáo, thử lại sau nhé', 'The ad was not finished or is not available, please try again'));
          revive.innerHTML = label;
          busy(false);
        }
      };
    const afterAd = (go: () => void) => async () => {
      busy(true);
      await showInterstitialNow();
      if (stillLost()) go();
    };
    const retry = el.querySelector<HTMLButtonElement>('#lose-retry');
    if (retry) retry.onclick = afterAd(() => r.goLevel(m.level, 'play'));
    const lobby = el.querySelector<HTMLButtonElement>('#lose-lobby');
    if (lobby) lobby.onclick = afterAd(() => r.setMeta({ phase: 'lobby' }));
    el.querySelector<HTMLButtonElement>('#lose-leave')!.onclick = leaveRoom;
    audio.play('die');
    return;
  }
  if (m.phase === 'end') {
    unlock(LEVELS.length - 1);
    el.innerHTML = `<div class="overlay clear"><div class="card">
      <div class="logo"><img src="${SKIN_URLS[m.skins[0]]}" alt=""><div class="heart">💗</div><img src="${SKIN_URLS[m.skins[1]]}" alt="" style="scale:-1 1"></div>
      <h2>${L('Hai bạn đã về tới nhà!', 'You made it home together!')}</h2>
      <p class="sub">${L('Cảm ơn vì đã lè lưỡi kéo nhau đi hết chặng đường 💕', 'Thanks for tongue-pulling each other all the way 💕')}</p>
      ${
        r.isHost
          ? `<button class="btn green" id="again">${L('Chơi lại từ đầu', 'Play again from the start')}</button><button class="btn small light" id="lobby">${L('Về sảnh chọn màn', 'Back to lobby')}</button>`
          : `<p class="note">${L('Chờ chủ phòng chọn chơi tiếp...', 'Waiting for the host...')}</p>`
      }
      <button class="btn small light" id="end-leave">${L('Rời phòng', 'Leave room')}</button>
    </div></div>`;
    const again = el.querySelector<HTMLButtonElement>('#again');
    if (again) again.onclick = () => r.goLevel(0, 'play');
    const lobby = el.querySelector<HTMLButtonElement>('#lobby');
    if (lobby) lobby.onclick = () => r.setMeta({ phase: 'lobby' });
    el.querySelector<HTMLButtonElement>('#end-leave')!.onclick = leaveRoom;
  }
}

function showPause() {
  const r = room;
  if (!r || !r.meta) return;
  const el = $('#pause-overlay');
  el.innerHTML = `<div class="overlay"><div class="card pause-card">
    <h2>${L('Tạm nghỉ', 'Paused')}</h2>
    <p class="note" style="margin-top:0">${L('Phòng', 'Room')} <b>${r.code}</b> · ${L('Game vẫn chạy bên người ấy', 'The game keeps running for your partner')}</p>
    <button class="btn green" id="p-resume">▶ ${L('Chơi tiếp', 'Resume')}</button>
    <div class="pause-grid">
    <button class="btn small light" id="p-respawn">📍 ${L('Về điểm hồi sinh', 'Back to checkpoint')}</button>
    <button class="btn small light" id="p-restart">🔁 ${L('Chơi lại màn (cả hai)', 'Restart level (both)')}</button>
    <button class="btn small light" id="p-lobby">🏠 ${L('Về sảnh chọn màn', 'Back to lobby')}</button>
    <button class="btn small light" id="p-guide">📖 ${L('Hướng dẫn chơi', 'How to play')}</button>
    <button class="btn small light" id="p-settings">⚙️ ${L('Cài đặt', 'Settings')}</button>
    <button class="btn small light" id="p-leave">🚪 ${L('Rời phòng', 'Leave room')}</button>
    ${canQuit ? `<button class="btn small light" id="p-quit">✖️ ${L('Thoát game', 'Quit game')}</button>` : ''}
    </div>
  </div></div>`;
  el.querySelector<HTMLButtonElement>('#p-quit')?.addEventListener('click', () => {
    el.innerHTML = '';
    confirmQuit();
  });
  const close = () => (el.innerHTML = '');
  el.querySelector<HTMLButtonElement>('#p-resume')!.onclick = close;
  el.querySelector<HTMLButtonElement>('#p-respawn')!.onclick = () => {
    game?.selfRespawn();
    close();
  };
  el.querySelector<HTMLButtonElement>('#p-restart')!.onclick = () => {
    if (r.meta) r.goLevel(r.meta.level, 'play');
    close();
  };
  el.querySelector<HTMLButtonElement>('#p-lobby')!.onclick = () => {
    r.setMeta({ phase: 'lobby' });
    close();
  };
  el.querySelector<HTMLButtonElement>('#p-settings')!.onclick = () => showSettings();
  el.querySelector<HTMLButtonElement>('#p-leave')!.onclick = leaveRoom;
  el.querySelector<HTMLButtonElement>('#p-guide')!.onclick = () => showGuide();
}

// ======================= Cài đặt =======================
/**
 * Âm lượng nhạc / tiếng, rung, ngôn ngữ và các trang chính sách.
 * onLang: có thì hiện chọn ngôn ngữ (chỉ ở màn hình chính, đang chơi thì không đổi được) và gọi để vẽ lại màn hình.
 */
function showSettings(onLang?: () => void) {
  document.querySelector('.settings-overlay')?.remove();
  const el = document.createElement('div');
  el.className = 'overlay settings-overlay';
  const pct = (v: number) => Math.round(v * 100);
  const link = (url: string, text: string) => `<a class="btn small light" href="${url}" target="_blank" rel="noopener" data-url="${url}">${text}</a>`;
  el.innerHTML = `<div class="card settings-card">
    <h2>⚙️ ${L('Cài đặt', 'Settings')}</h2>
    <div class="set-row"><span>🎵 ${L('Nhạc nền', 'Music')}</span><input type="range" id="s-music" min="0" max="100" step="5" value="${pct(audio.musicVol)}"><b id="s-music-v">${pct(audio.musicVol)}%</b></div>
    <div class="set-row"><span>🔊 ${L('Âm thanh', 'Sound effects')}</span><input type="range" id="s-sfx" min="0" max="100" step="5" value="${pct(audio.sfxVol)}"><b id="s-sfx-v">${pct(audio.sfxVol)}%</b></div>
    <div class="set-row"><span>📳 ${L('Rung', 'Vibration')}</span><button class="switch ${hapticsOn() ? 'on' : ''}" id="s-haptic" role="switch" aria-checked="${hapticsOn()}"><i></i></button></div>
    ${
      onLang
        ? `<div class="set-row"><span>🌐 ${L('Ngôn ngữ', 'Language')}</span><div class="seg">${(['vi', 'en'] as const)
            .map((l) => `<button data-lang="${l}" class="${getLang() === l ? 'sel' : ''}">${l === 'vi' ? '🇻🇳 Tiếng Việt' : '🇬🇧 English'}</button>`)
            .join('')}</div></div>`
        : ''
    }
    <div class="set-links">
      ${link(PRIVACY_URL, `🔒 ${L('Chính sách quyền riêng tư', 'Privacy Policy')}`)}
      ${link(TERMS_URL, `📄 ${L('Điều khoản sử dụng', 'Terms of Use')}`)}
      ${link(SUPPORT_URL, `💬 ${L('Hỗ trợ', 'Support')}`)}
    </div>
    <p class="note set-ver" id="s-ver"></p>
    <button class="btn green small" id="s-close">${L('Xong', 'Done')}</button>
  </div>`;
  document.body.appendChild(el);
  appVersion().then((v) => {
    const e = el.querySelector('#s-ver');
    if (e) e.textContent = `${appName()} · ${L('Phiên bản', 'Version')} ${v}`;
  });
  const slider = (id: string, set: (v: number) => void, after?: () => void) => {
    const inp = el.querySelector<HTMLInputElement>(`#${id}`)!;
    const out = el.querySelector<HTMLElement>(`#${id}-v`)!;
    inp.oninput = () => {
      set(Number(inp.value) / 100);
      out.textContent = `${inp.value}%`;
    };
    if (after) inp.onchange = after;
  };
  slider('s-music', (v) => audio.setMusicVol(v));
  // thả tay thì kêu thử 1 tiếng để nghe mức to nhỏ
  slider('s-sfx', (v) => audio.setSfxVol(v), () => audio.play('pop'));
  const sw = el.querySelector<HTMLButtonElement>('#s-haptic')!;
  sw.onclick = () => {
    const on = !hapticsOn();
    setHaptics(on);
    sw.classList.toggle('on', on);
    sw.setAttribute('aria-checked', String(on));
    if (on) haptic('medium');
  };
  el.querySelectorAll<HTMLButtonElement>('.seg button').forEach((b) => {
    b.onclick = () => {
      if (b.dataset.lang === getLang()) return;
      setLang(b.dataset.lang as 'vi' | 'en');
      onLang?.();
      showSettings(onLang);
    };
  });
  el.querySelectorAll<HTMLAnchorElement>('.set-links a').forEach((a) => {
    a.onclick = (e) => {
      e.preventDefault();
      openUrl(a.dataset.url!);
    };
  });
  el.querySelector<HTMLButtonElement>('#s-close')!.onclick = () => el.remove();
  el.onclick = (e) => e.target === el && el.remove();
}

// ======================= Hướng dẫn chơi =======================
const guideTabs = (): { icon: string; title: string; body: string }[] => {
  const touch = isNative || matchMedia('(pointer: coarse)').matches;
  const boy = `<img class="g-av" src="${SKIN_URLS[0]}" alt=""><img class="g-av" src="${SKIN_URLS[2]}" alt="">`;
  const girl = `<img class="g-av" src="${SKIN_URLS[1]}" alt=""><img class="g-av" src="${SKIN_URLS[3]}" alt="">`;
  return [
    {
      icon: '🎮',
      title: L('Điều khiển', 'Controls'),
      body: L(
        `<p>🎯 <b>Mục tiêu:</b> cả hai ếch cùng vào <b>bông sen</b> ở cuối màn. Hai bạn dùng chung 5 mạng.</p>
        <ul>
          <li>◀ ▶ đi · <b>NHẢY</b>: giữ lâu nhảy cao, chạm nhanh nhảy thấp (khi trần có gai).</li>
          ${touch
            ? `<li>👅 <b>Chạm nhanh nút LƯỠI</b>: lè lưỡi thẳng về phía trước, lưỡi tự hút vào mục tiêu gần đó.</li>
          <li>👅 <b>Ngắm lưỡi:</b> đặt ngón tay lên nút LƯỠI, <b>giữ rồi kéo</b> ngón tay về hướng muốn bắn (như cần gạt: kéo lên = bắn lên, kéo chéo = bắn chéo), có vạch ngắm hiện ra. <b>Thả tay</b> là lưỡi bay đi.</li>`
            : `<li>👅 <b>Giữ chuột trái</b> để ngắm (lưỡi bay về phía con trỏ), thả ra để bắn. Phím <b>J</b>: lè lưỡi thẳng phía trước.</li>`}
          <li>Lưỡi trúng <b>người ấy</b> = nuốt vào miệng; ${touch ? 'nút <b>NHỔ 💨</b> hiện ra cạnh nút LƯỠI: bấm (hoặc giữ kéo ngắm) để' : 'bấm lưỡi lần nữa để'} <b>nhổ</b> người ấy đi xa / lên cao. Người trong miệng bấm NHẢY để thoát.</li>
          <li>Lưỡi trúng <b>bông hoa</b> = treo người đu qua; bấm NHẢY để buông.</li>
          <li>🪰 Ruồi: chạm vào hoặc <b>lè lưỡi đớp</b>. <b>BẮN</b>${touch ? '' : ' (phím F)'}: cứ ăn 2 ruồi được 1 viên Đạn Ruồi, tự ngắm và hạ gục Ong/Bướm.</li>
        </ul>`,
        `<p>🎯 <b>Goal:</b> both frogs reach the <b>lotus</b> at the end. You share 5 lives.</p>
        <ul>
          <li>◀ ▶ move · <b>JUMP</b>: hold for a high jump, tap for a low one (under ceiling spikes).</li>
          ${touch
            ? `<li>👅 <b>Tap TONGUE</b>: tongue shoots straight ahead and snaps to a nearby target.</li>
          <li>👅 <b>Aiming:</b> put your finger on TONGUE, <b>hold and drag</b> toward where you want it to go (like a joystick: drag up = shoot up, diagonal = diagonal); an aim line appears. <b>Release</b> to shoot.</li>`
            : `<li>👅 <b>Hold the left mouse button</b> to aim (toward the cursor), release to shoot. <b>J</b>: straight ahead.</li>`}
          <li>Tongue hits <b>your partner</b> = swallow them; ${touch ? 'a <b>SPIT 💨</b> button appears next to TONGUE: press it (or hold-drag to aim) to' : 'use the tongue again to'} <b>spit</b> them far / high. The one inside presses JUMP to get out.</li>
          <li>Tongue hits a <b>flower</b> = swing on it; JUMP to let go.</li>
          <li>🪰 Flies: touch them or <b>lick them</b>. <b>SHOOT</b>${touch ? '' : ' (F key)'}: every 2 flies = 1 Fly Bullet that auto-aims and knocks out Bees/Butterflies.</li>
        </ul>`,
      ),
    },
    {
      icon: '🐸',
      title: L('Nam & Nữ', 'Boy & Girl'),
      body: L(
        `<p>Mỗi phòng luôn có <b>1 Ếch Nam + 1 Ếch Nữ</b>, mỗi bên một bộ kỹ năng riêng và cần nhau để thắng Rắn.</p>
        <table class="g-table">
          <tr><th>${boy}<br>💪 Ếch Nam<br><small>Ếch xanh · Tròn trai</small></th><th>${girl}<br>🪷 Ếch Nữ<br><small>Ếch hồng · Tròn gái</small></th></tr>
          <tr><td><b>Lưỡi Đạn Nặng:</b> giữ nút LƯỠI tới khi quanh ếch hiện <b>vòng cam đầy</b> (0,7 giây) rồi thả → 2 sát thương, <b>phá Giáp Điện</b>.</td>
              <td><b>Lưỡi dài hơn 30%</b>, thu về nhanh: với tới hoa, ruồi, Rắn từ xa hơn. Trúng Rắn làm Rắn tụ điện chậm lại 1,5 giây.</td></tr>
          <tr><td><b>Nuốt đạn:</b> lè lưỡi trúng <b>kim Ong</b> hoặc <b>cầu sét</b> của Rắn để ngậm, rồi nhổ ngược vào kẻ địch (xem tab Nuốt kim).</td>
              <td><b>Khiên Bông Sen 🪷</b> (nút KHIÊN${touch ? '' : ' / phím E'}): 2 giây chặn 1 đòn cho mình và người ấy đứng sát bên; chữa Mê Muội. Hồi 8 giây.</td></tr>
          <tr><td colspan="2">💞 <b>Combo Đạn Tình Yêu:</b> Ếch Nữ bật Khiên → Ếch Nam nuốt Ếch Nữ → nhổ thẳng vào Rắn = <b>3 sát thương</b>, xuyên giáp, không mất mạng.</td></tr>
        </table>`,
        `<p>Every room has <b>1 Boy frog + 1 Girl frog</b>. Each has their own skills, and you need both to beat the Snake.</p>
        <table class="g-table">
          <tr><th>${boy}<br>💪 Boy<br><small>Green Frog · Round Boy</small></th><th>${girl}<br>🪷 Girl<br><small>Pink Frog · Round Girl</small></th></tr>
          <tr><td><b>Heavy Tongue:</b> hold TONGUE until a <b>full orange ring</b> shows around the frog (0.7s), then release → 2 damage, <b>breaks Electric Armor</b>.</td>
              <td><b>30% longer tongue</b>, retracts faster: reaches flowers, flies and the Snake from further away. Hitting the Snake slows its charge for 1.5s.</td></tr>
          <tr><td><b>Swallow shots:</b> lick a <b>bee needle</b> or the Snake's <b>electric ball</b> to hold it, then spit it back (see the Swallow tab).</td>
              <td><b>Lotus Shield 🪷</b> (SHIELD button${touch ? '' : ' / E key'}): for 2s blocks one hit for you and a partner standing close; cures Dizzy. 8s cooldown.</td></tr>
          <tr><td colspan="2">💞 <b>Love Bullet combo:</b> Girl turns on Shield → Boy swallows Girl → spits her straight at the Snake = <b>3 damage</b>, pierces armor, no life lost.</td></tr>
        </table>`,
      ),
    },
    {
      icon: '💉',
      title: L('Nuốt kim', 'Swallow'),
      body: L(
        `<p>Chỉ <b>Ếch Nam</b> nuốt được đạn của kẻ địch:</p>
        <ol>
          <li>Thấy <b>kim Ong</b> 🐝 hoặc <b>cầu sét tròn</b> ⚡ của Rắn bay tới → <b>lè lưỡi thẳng vào nó</b> (ngắm như bình thường).</li>
          <li>Ếch <b>phồng má</b>, dòng chữ báo "Đang ngậm đạn" → đạn đang nằm trong miệng, không làm bạn mất mạng.</li>
          <li>Bấm (hoặc giữ kéo ngắm) <b>${touch ? 'NHỔ 💨' : 'LƯỠI'}</b> về phía kẻ địch để <b>nhổ ngược</b>:
            <ul><li>Trúng Rắn: 1 sát thương + choáng 2 giây, <b>xuyên Giáp Điện</b>.</li><li>Trúng Ong/Bướm: choáng 3 giây.</li></ul></li>
        </ol>
        <p>⚠️ Không nuốt được: tia điện thẳng, cột sét, sét từ trần, phấn Bướm → phải <b>nhảy né</b> hoặc để Ếch Nữ bật Khiên.</p>
        <p>💡 Mẹo: đứng yên đối diện Ong, khi nó <b>phồng má đỏ</b> là sắp phi kim, chuẩn bị lè lưỡi.</p>`,
        `<p>Only the <b>Boy</b> can swallow enemy shots:</p>
        <ol>
          <li>When a <b>bee needle</b> 🐝 or the Snake's <b>round electric ball</b> ⚡ flies at you → <b>lick it</b> (aim as usual).</li>
          <li>The frog's <b>cheeks puff up</b> and "Holding a shot" shows → it's in your mouth and can't hurt you.</li>
          <li>Press (or hold-drag to aim) <b>${touch ? 'SPIT 💨' : 'TONGUE'}</b> toward an enemy to <b>spit it back</b>:
            <ul><li>Snake: 1 damage + 2s stun, <b>pierces Electric Armor</b>.</li><li>Bee/Butterfly: 3s stun.</li></ul></li>
        </ol>
        <p>⚠️ Can't be swallowed: straight bolts, lightning pillars, ceiling strikes, butterfly pollen → <b>jump away</b> or use the Girl's Shield.</p>
        <p>💡 Tip: face the bee; when its <b>cheeks turn red</b> it's about to fire, get your tongue ready.</p>`,
      ),
    },
    {
      icon: '🐍',
      title: L('Đánh Rắn', 'Snake'),
      body: L(
        `<p>Rắn Điện chặn đường bằng hàng rào điện ở cuối màn 3–10. <b>Lè lưỡi trúng đầu/thân Rắn</b> để trừ máu. Rắn <b>sáng lên 0,8 giây</b> trước mỗi đòn → đó là lúc nhảy né.</p>
        <p>🛡️ <b>Rắn có Giáp Điện</b> (màn 6 và pha đầu trận cuối): quanh Rắn có <b>vòng điện xanh</b>, thanh máu màu xanh, đánh thường chỉ kêu <b>"keng"</b>. Lưỡi thường và Đạn Ruồi <b>không xuyên</b>. Có 3 cách phá giáp:</p>
        <ol>
          <li>💪 <b>Lưỡi Đạn Nặng</b> (Ếch Nam): giữ LƯỠI tới khi vòng cam đầy rồi thả vào Rắn.</li>
          <li>💉 <b>Nhổ ngược</b> (Ếch Nam): nuốt cầu sét Rắn ném ra rồi nhổ lại vào nó.</li>
          <li>💞 <b>Combo Đạn Tình Yêu</b>: Ếch Nữ bật KHIÊN → Ếch Nam nuốt Ếch Nữ → nhổ thẳng vào Rắn (3 sát thương).</li>
        </ol>
        <p>Giáp vỡ thì <b>mọc lại sau 6 giây</b> → cả hai đánh dồn ngay (Ếch Nữ lè lưỡi làm Rắn chậm lại, Ếch Nam bắn Lưỡi Đạn Nặng tiếp).</p>
        <p>🔥 Trận cuối pha 3 Rắn <b>cuồng nộ</b>: không đánh được, chỉ né. Khi nó <b>choáng (sao quay trên đầu)</b> thì xông vào đánh.</p>
        <p>📏 Từ màn 8 Rắn <b>vươn dài cổ</b> bắn tia chéo từ trên cao, hoặc <b>thu ngắn người</b> rồi phóng tia sát đất → nhảy qua.</p>`,
        `<p>The Electric Snake blocks the way with an electric fence at the end of levels 3–10. <b>Lick its head/body</b> to damage it. It <b>glows for 0.8s</b> before every attack → that's your cue to dodge.</p>
        <p>🛡️ <b>Electric Armor</b> (level 6 and the first phase of the final fight): a <b>blue electric ring</b> surrounds the Snake, its HP bar turns blue, normal hits just go <b>"clink"</b>. Normal licks and Fly Bullets <b>can't pierce</b> it. 3 ways to break it:</p>
        <ol>
          <li>💪 <b>Heavy Tongue</b> (Boy): hold TONGUE until the orange ring is full, release at the Snake.</li>
          <li>💉 <b>Spit back</b> (Boy): swallow the Snake's electric ball and spit it back.</li>
          <li>💞 <b>Love Bullet combo</b>: Girl turns on SHIELD → Boy swallows Girl → spits her at the Snake (3 damage).</li>
        </ol>
        <p>The armor <b>grows back after 6s</b> → both attack right away (Girl licks to slow it, Boy keeps firing Heavy Tongues).</p>
        <p>🔥 Final phase 3: the Snake <b>rages</b> and can't be hurt, just dodge. When it's <b>stunned (stars over its head)</b>, rush in.</p>
        <p>📏 From level 8 it <b>stretches its neck</b> to fire diagonal bolts from above, or <b>shrinks down</b> to fire bolts along the ground → jump over them.</p>`,
      ),
    },
    {
      icon: '💞',
      title: L('Đi cùng nhau', 'Together'),
      body: L(
        `<ul>
          <li>🚪 <b>Cổng Đôi</b> (cột đá hồng 2 trái tim): chỉ mở khi <b>cả hai</b> đứng gần cổng.</li>
          <li>🌉 <b>Cầu / Bậc / Lá Tình Yêu</b> (màu hồng): chỉ hiện khi hai bạn <b>đứng gần nhau</b> (dưới 5 ô). Sợi chỉ nối hai ếch: <b>hồng</b> là đủ gần, <b>xám</b> là quá xa → chờ nhau!</li>
          <li>🪵 <b>Nút gỗ</b>: một người đứng giữ để cổng mở / cầu hiện cho người kia đi qua.</li>
          <li>🧗 Không với tới chỗ cao: nhảy lên đầu người ấy, hoặc nuốt rồi nhổ người ấy lên.</li>
          <li>🌊 <b>Sông / bãi gai rộng</b> (6 ô, không lá sen): <b>một mình nhảy không qua</b>, ở đây <b>lưỡi đớp người ấy ngắn</b> (bám hoa vẫn dài như thường). Nuốt người ấy rồi <b>nhổ ngang</b> sang bờ kia. Rồi bạn còn lại lấy đà <b>nhảy về phía</b> người ấy: rơi xuống sông / gai sẽ <b>chới với</b> 1,3 giây, người ấy đứng mép bờ <b>lè lưỡi liên tục</b> để vớt lên (chậm là mất mạng!).</li>
          <li>🛗 <b>Vùng bục</b> (màn 5+, ván gỗ lên xuống có ray chấm): bục cách nhau 5 ô, <b>một mình nhảy không tới</b>. Ở đây <b>lưỡi dài gấp rưỡi</b>: nuốt người ấy rồi <b>nhổ ngang</b> → người ấy bay đáp đúng bục kế tiếp. Người ấy lè lưỡi với sang nuốt bạn rồi nhổ bạn sang bục sau: <b>nhảy cóc</b> thay phiên tới hết vùng.</li>
          <li>🦋 Trúng phấn Bướm bị <b>Mê Muội</b> (đảo trái/phải): nhờ người ấy nuốt vào, hoặc Ếch Nữ bật Khiên.</li>
          <li>🆘 <b>Rơi xuống nước / gai</b>: chưa chết ngay, ếch <b>chới với 1,3 giây</b>. Người ấy lè lưỡi trúng là vớt lên được!</li>
          <li>🪲🫧✨ Vật phẩm: Bọ Cánh Cứng đỡ 1 đòn, Bong Bóng Khí nổi trên nước 3 giây, Đom Đóm chống điện 6 giây.</li>
        </ul>`,
        `<ul>
          <li>🚪 <b>Twin Gate</b> (pink stone pillar with 2 hearts): opens only when <b>both</b> frogs are near it.</li>
          <li>🌉 <b>Love Bridge / Steps / Pads</b> (pink): only appear while you <b>stay close</b> (under 5 tiles). The thread between you: <b>pink</b> = close enough, <b>grey</b> = too far → wait for each other!</li>
          <li>🪵 <b>Wooden button</b>: one stands on it to keep the gate open / bridge up for the other.</li>
          <li>🧗 Can't reach a ledge: jump on your partner's head, or swallow and spit them up.</li>
          <li>🌊 <b>Wide rivers / spike fields</b> (6 tiles, no lily pads): <b>too wide to jump alone</b>, and tongues are <b>short</b> for grabbing each other here (still full length for flowers). Swallow your partner and <b>spit them sideways</b> to the far bank. Then the other <b>runs and jumps toward</b> them: falling into the water / spikes, you <b>struggle</b> for 1.3s while your partner stands at the edge and <b>keeps licking</b> to fish you out (too slow and you lose a life!).</li>
          <li>🛗 <b>Platform zones</b> (level 5+, boards moving on a dotted rail): platforms are 5 tiles apart, <b>too far to jump alone</b>. Here tongues are <b>1.5× longer</b>: swallow your partner and <b>spit them sideways</b> → they land right on the next platform. They reach over, swallow you and spit you onto the one after: <b>leapfrog</b> to the end.</li>
          <li>🦋 Butterfly pollen makes you <b>Dizzy</b> (left/right swapped): get swallowed by your partner, or use the Girl's Shield.</li>
          <li>🆘 <b>Fell into water / spikes</b>: not dead yet, you <b>struggle for 1.3s</b>. If your partner licks you in time, you're saved!</li>
          <li>🪲🫧✨ Items: Beetle blocks 1 hit, Air Bubble floats you on water for 3s, Firefly blocks electricity for 6s.</li>
        </ul>`,
      ),
    },
  ];
};

function showGuide(tab = 0) {
  localStorage.setItem('echiu-guide', '1');
  document.querySelector('.guide-overlay')?.remove();
  const tabs = guideTabs();
  const el = document.createElement('div');
  el.className = 'overlay guide-overlay';
  el.innerHTML = `<div class="card guide-card">
    <div class="g-tabs">${tabs.map((t, i) => `<button data-t="${i}" class="${i === tab ? 'sel' : ''}">${t.icon} ${t.title}</button>`).join('')}</div>
    <div class="g-body">${tabs[tab].body}</div>
    <div class="g-foot">
      <button class="btn small light" id="g-tut">💡 ${L('Bật lại mẹo lần đầu', 'Show first-time tips again')}</button>
      <button class="btn green small" id="g-close">${L('Đã hiểu 👍', 'Got it 👍')}</button>
    </div>
  </div>`;
  document.body.appendChild(el);
  el.querySelectorAll<HTMLButtonElement>('.g-tabs button').forEach((b) => (b.onclick = () => showGuide(Number(b.dataset.t))));
  el.querySelector<HTMLButtonElement>('#g-close')!.onclick = () => el.remove();
  el.querySelector<HTMLButtonElement>('#g-tut')!.onclick = () => {
    resetTutor();
    game?.reloadTutor();
    toast(L('Đã bật lại: gặp thứ gì lần đầu sẽ có mẹo tại chỗ 💡', 'Done: first-time tips will show again 💡'));
  };
  el.onclick = (e) => e.target === el && el.remove();
}

/** Hỏi lại trước khi thoát app (đang trong phòng thì rời phòng trước để người ấy biết) */
function confirmQuit() {
  if (!canQuit || ui.querySelector('.quit-confirm')) return;
  const el = document.createElement('div');
  el.className = 'overlay quit-confirm';
  el.innerHTML = `<div class="card">
    <div class="big-emoji">🐸</div>
    <h2>${L('Thoát game?', 'Quit the game?')}</h2>
    ${room ? `<p class="note" style="margin-top:0">${L(`Bạn sẽ rời phòng <b>${room.code}</b>, người ấy sẽ thấy bạn mất kết nối.`, `You will leave room <b>${room.code}</b> and your partner will see you disconnected.`)}</p>` : ''}
    <button class="btn" id="q-yes">✖️ ${L('Thoát', 'Quit')}</button>
    <button class="btn small light" id="q-no">${L('Ở lại chơi tiếp', 'Keep playing')}</button>
  </div>`;
  ui.appendChild(el);
  el.querySelector<HTMLButtonElement>('#q-no')!.onclick = () => el.remove();
  el.querySelector<HTMLButtonElement>('#q-yes')!.onclick = async () => {
    el.remove();
    if (room) await leaveRoom().catch(() => {});
    exitApp();
  };
}

/** Nút Back Android: đóng lớp phủ → tạm dừng → rời phòng → hỏi thoát app */
function handleBack() {
  const st = document.querySelector('.settings-overlay');
  if (st) {
    st.remove();
    return;
  }
  const gd = document.querySelector('.guide-overlay');
  if (gd) {
    gd.remove();
    return;
  }
  const q = ui.querySelector('.quit-confirm');
  if (q) {
    q.remove();
    return;
  }
  const pause = ui.querySelector('#pause-overlay');
  if (pause && pause.innerHTML) {
    pause.innerHTML = '';
    return;
  }
  if (game) {
    showPause();
    return;
  }
  if (room) {
    leaveRoom();
    return;
  }
  confirmQuit();
}

boot();
