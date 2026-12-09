import './style.css';
import { firebaseConfigFromEnv, type Store } from './net/store';
import { createLocalStore } from './net/localStore';
import { Room, RoomError, type Meta } from './net/room';
import { Game, type HudStatus } from './game/game';
import { Input } from './game/input';
import { audio } from './game/audio';
import { loadSprites, SKIN_URLS } from './game/sprites';
import { LEVELS } from './game/levels';
import { SKINS, THEMES, MAX_LIVES } from './game/constants';
import { initNative, isNative, platform, shareRoom, onBackButton, exitApp } from './native';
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

/** Vai trò của nhân vật khi đánh Boss */
const roleText = (i: number) =>
  SKINS[i]?.male
    ? L('💪 <b>Ếch Nam</b>: giữ LƯỠI 0,7s bắn Lưỡi Đạn Nặng, nuốt đạn nhổ ngược', '💪 <b>Boy</b>: hold TONGUE 0.7s for a Heavy Tongue, swallow shots and spit them back')
    : L('🪷 <b>Ếch Nữ</b>: lưỡi dài hơn, nút KHIÊN chặn đòn cho cả hai', '🪷 <b>Girl</b>: longer tongue, SHIELD blocks a hit for both of you');

function toast(msg: string) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  ui.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

// ======================= Khởi động =======================
async function boot() {
  ui.innerHTML = `<div class="screen"><div class="card"><div class="logo"><div class="heart">💚</div></div><p>${L('Đang tải...', 'Loading...')}</p></div></div>`;
  applyDocLang();
  initNative();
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

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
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
    <div class="logo"><img src="${SKIN_URLS[0]}" alt=""><div class="heart">💗</div><img src="${SKIN_URLS[1]}" alt="" style="transform:scaleX(-1)"></div>
    <h1>${appName()}</h1>
    <p class="sub">${L('Lè lưỡi, nuốt nhau, nhổ nhau về tới đích 💕', 'Stick out your tongue, swallow and spit each other to the finish 💕')}</p>
    ${isNative ? '' : `<p class="note">${L('Chơi tốt nhất trên điện thoại xoay ngang. Máy tính: ← → / A D để đi, Space để nhảy, giữ chuột để ngắm lưỡi, E để bật Khiên.', 'Best on a phone held sideways. Computer: ← → / A D to move, Space to jump, hold the mouse to aim the tongue, E for Shield.')}</p>`}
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
  </div>${canQuit ? `<button class="corner-quit" id="quit">✖️ ${L('Thoát', 'Quit')}</button>` : ''}
  <div class="lang-pick">${(['vi', 'en'] as const)
    .map((l) => `<button data-lang="${l}" class="${getLang() === l ? 'sel' : ''}">${l === 'vi' ? '🇻🇳 VI' : '🇬🇧 EN'}</button>`)
    .join('')}</div></div>`;
  ui.querySelector<HTMLButtonElement>('#quit')?.addEventListener('click', confirmQuit);
  ui.querySelectorAll<HTMLButtonElement>('.lang-pick button').forEach((b) => {
    b.onclick = () => {
      const keepName = ui.querySelector<HTMLInputElement>('#name')?.value ?? '';
      const keepCode = ui.querySelector<HTMLInputElement>('#code')?.value ?? prefillCode;
      setLang(b.dataset.lang as 'vi' | 'en');
      if (keepName.trim()) localStorage.setItem('echiu-name', keepName.trim());
      showHome(keepCode);
    };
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
  }
  const partner = r.partner;
  const off = $('#offline');
  if (off) off.style.display = !partner || !partner.online ? 'flex' : 'none';
}

// ======================= Sảnh chờ =======================
function showLobby(r: Room, m: Meta) {
  document.body.classList.remove('in-game');
  const me = r.slot;
  const both = r.players[0]?.online && r.players[1]?.online;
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
          return `<button data-skin="${i}" class="${m.skins[me] === i ? 'sel' : taken ? 'taken' : ''}" ${taken ? 'disabled' : ''} title="${skinName(i)}${taken ? ' · ' + L('Người ấy đã chọn', 'Taken by partner') : ''}"><img src="${SKIN_URLS[i]}" alt="${skinName(i)}">${taken ? '<span class="lock">🔒</span>' : ''}</button>`;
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
  </div></div>`;
  $('#share').onclick = async () => {
    if ((await shareRoom(r.code)) === 'copied') toast(L('Đã sao chép link!', 'Link copied!'));
  };
  ui.querySelectorAll<HTMLButtonElement>('.skin-pick button').forEach((b) => {
    b.onclick = async () => {
      if (b.disabled || b.classList.contains('sel')) return;
      if (!(await r.setSkin(Number(b.dataset.skin)))) toast(L('Người ấy đã chọn nhân vật này rồi', 'Your partner already picked this one'));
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
  <div class="emote-bar hide" id="emotes">
    ${['❤️', '😘', '😆', '😤', '🆘'].map((e) => `<button class="icon-btn" data-e="${e}">${e}</button>`).join('')}
  </div>
  <div class="controls">
    <div id="pad-move"><div class="arrow l">◀</div><div class="arrow r">▶</div></div>
    <div class="act" id="btn-tongue"><div id="tongue-knob">👅<span>${L('LƯỠI', 'TONGUE')}</span></div></div>
    <div class="act" id="btn-jump">⤒<span>${L('NHẢY', 'JUMP')}</span></div>
    <div class="act hide" id="btn-skill">🪷<span>${L('KHIÊN', 'SHIELD')}</span><b class="cd"></b></div>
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
  const tipEl = $('#tip');
  const showTip = () => {
    const t = bellyText || tipText;
    tipEl.classList.toggle('hide', !t);
    tipEl.classList.toggle('belly', !!bellyText);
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
      setFlies: (a, b) => ($('#flies').textContent = `${a}/${b}`),
      setPing: (ms) => ($('#ping').textContent = ms === null ? '' : `${ms}ms`),
      onExitReady: () => onExitReady(),
      onDie: () => {
        const rr = room;
        if (rr?.meta) rr.loseLife(rr.meta.seq);
      },
      setStatus: renderStatus,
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
function renderStatus(s: HudStatus) {
  const item = ui.querySelector<HTMLElement>('#item-pill');
  if (item) {
    item.classList.toggle('hide', !s.item);
    item.textContent = s.item ? `${ITEM_ICON[s.item]} ${itemName(s.item)}${s.itemT ? ` ${s.itemT}s` : ''}` : '';
  }
  const btn = ui.querySelector<HTMLElement>('#btn-skill');
  if (btn) {
    btn.classList.toggle('hide', s.skill === 0);
    btn.classList.toggle('cooling', s.skill === 3);
    btn.classList.toggle('active', s.skill === 2);
    const cd = btn.querySelector<HTMLElement>('.cd');
    if (cd) cd.textContent = s.skill === 3 ? String(s.cd) : '';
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
    el.innerHTML = `<div class="overlay"><div class="card">
      <div class="big-emoji">💔</div><h2>${L('Hết mạng rồi!', 'Out of lives!')}</h2>
      <p class="sub" style="margin-top:0">${L(`Hai bạn đã dùng hết ${MAX_LIVES} mạng ở màn ${m.level + 1}. Thử lại nhé!`, `You two used all ${MAX_LIVES} lives on level ${m.level + 1}. Try again!`)}</p>
      ${
        r.isHost
          ? `<button class="btn green" id="lose-retry">🔁 ${L('Chơi lại màn này', 'Retry this level')}</button><button class="btn small light" id="lose-lobby">🏠 ${L('Về sảnh chọn màn', 'Back to lobby')}</button>`
          : `<p class="note">${L('Chờ chủ phòng chọn chơi lại...', 'Waiting for the host...')}</p>`
      }
      <button class="btn small light" id="lose-leave">🚪 ${L('Rời phòng', 'Leave room')}</button>
    </div></div>`;
    const retry = el.querySelector<HTMLButtonElement>('#lose-retry');
    if (retry) retry.onclick = () => r.goLevel(m.level, 'play');
    const lobby = el.querySelector<HTMLButtonElement>('#lose-lobby');
    if (lobby) lobby.onclick = () => r.setMeta({ phase: 'lobby' });
    el.querySelector<HTMLButtonElement>('#lose-leave')!.onclick = leaveRoom;
    audio.play('die');
    return;
  }
  if (m.phase === 'end') {
    unlock(LEVELS.length - 1);
    el.innerHTML = `<div class="overlay clear"><div class="card">
      <div class="logo"><img src="${SKIN_URLS[m.skins[0]]}" alt=""><div class="heart">💗</div><img src="${SKIN_URLS[m.skins[1]]}" alt="" style="transform:scaleX(-1)"></div>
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
    <button class="btn small light" id="p-sound">${audio.muted ? L('🔇 Bật âm thanh', '🔇 Sound on') : L('🔊 Tắt âm thanh', '🔊 Sound off')}</button>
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
  el.querySelector<HTMLButtonElement>('#p-sound')!.onclick = () => {
    audio.setMuted(!audio.muted);
    showPause();
  };
  el.querySelector<HTMLButtonElement>('#p-leave')!.onclick = leaveRoom;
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
