export const TILE = 32;
/** Chiều cao vùng nhìn (đơn vị thế giới). Màn hình ngang điện thoại ~ 11 ô. */
export const VIEW_H = 352;

export const FROG_W = 24;
export const FROG_H = 26;

export const PHYS = {
  gravity: 1700,
  maxFall: 900,
  run: 165,
  runHold: 140,
  accelGround: 1900,
  accelAir: 1150,
  friction: 2200,
  airFriction: 260,
  jump: 540,
  jumpHold: 470,
  jumpCut: 240,
  coyote: 0.09,
  buffer: 0.13,
};

export const TONGUE = {
  max: 165,
  // lưỡi nhanh: thè ra / thu về nhanh, bấm liên tục được (xem fire(): đang thu về vẫn bắn tiếp)
  out: 1450,
  back: 1900,
  reel: 1050,
  pull: 640,
  spit: 720,
  /** đầu lưỡi cách tâm người ấy bấy nhiêu px là đớp được (chạm vào mép người là dính) */
  grabRadius: 20,
  hookRadius: 16,
};

/** Cổng đóng lại sau khi rời nút bao lâu (giây). */
export const GATE_DELAY = 0.35;

export const SEND_INTERVAL = 1 / 15;
export const INTERP_DELAY = 120;

/** Trạng thái ếch */
export enum FS {
  Normal = 0,
  Pulled = 1,
  Eaten = 2,
  Dead = 3,
}

/** Trạng thái lưỡi */
export enum TS {
  Idle = 0,
  Out = 1,
  Back = 2,
  Reel = 3,
  Pull = 4,
  Hang = 5,
}

/**
 * mouth: chỗ lưỡi thè ra (so với tâm-đáy, khi quay mặt sang phải).
 * male: nhóm Ếch Nam (Chủ công & Phá giáp) — còn lại là nhóm Ếch Nữ (Bắn tỉa & Tạo khiên).
 */
export const SKINS = [
  { id: 'green', name: 'Ếch xanh', en: 'Green Frog', color: '#5CB85C', dark: '#3E8E41', mouth: { x: 4, y: -20 }, male: true },
  { id: 'pink', name: 'Ếch hồng', en: 'Pink Frog', color: '#FBB4CD', dark: '#E06D97', mouth: { x: 4, y: -20 }, male: false },
  { id: 'round-boy', name: 'Cà chua trai', en: 'Tomato Boy', color: '#E53E32', dark: '#BA251E', mouth: { x: 2, y: -13 }, male: true },
  { id: 'round-girl', name: 'Cà chua gái', en: 'Tomato Girl', color: '#EE4B3E', dark: '#E05688', mouth: { x: 2, y: -13 }, male: false },
];

/** Kỹ năng riêng */
export const SKILL = {
  /** giữ nút LƯỠI bao lâu thì thành Lưỡi Đạn Nặng (Ếch Nam) */
  heavyHold: 0.7,
  /** Lưỡi Tơ Tầm Xa (Ếch Nữ): dài hơn, thu về nhanh hơn */
  femaleReach: 1.3,
  femaleBack: 1.4,
  /** Khiên Bông Sen */
  shieldTime: 2,
  shieldCd: 8,
  shieldRadius: 54,
  /** tốc độ đạn Ếch Nam nhổ ngược */
  reflSpeed: 430,
  /** Mê Muội (đảo phím) */
  dizzy: 3,
  /** vật phẩm */
  fireflyTime: 6,
  floatTime: 3,
  itemRespawn: 10,
  /** Đạn Ruồi: ăn bấy nhiêu ruồi được 1 viên, mang tối đa, tốc độ bay */
  fliesPerShot: 2,
  maxShots: 9,
  flyShotSpeed: 470,
};

/** Chướng ngại phải đi cùng nhau (màn 6+) */
export const COOP = {
  /** Cầu Tình Yêu hiện khi hai ếch cách nhau dưới bấy nhiêu px, tách xa thì còn `loveGrace` giây */
  loveR: 5 * 32,
  loveGrace: 1.2,
  /** Cổng Đôi mở khi cả hai ở trong vùng quanh cổng (ngang/dọc), mở thêm `twinGrace` giây */
  twinDx: 3.5 * 32,
  twinDy: 4 * 32,
  twinGrace: 1.5,
};

/** Số mạng chung của hai người cho mỗi màn */
export const MAX_LIVES = 5;

/** Nền: 0 thường, 1 Giáng sinh */
export const THEMES = [
  { id: 'normal', name: 'Thường', en: 'Classic', icon: '🌿' },
  { id: 'xmas', name: 'Giáng sinh', en: 'Christmas', icon: '🎄' },
];
