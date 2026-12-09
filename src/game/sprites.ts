import greenUrl from '../assets/frog-green.svg';
import beigeUrl from '../assets/frog-beige.svg';
import greenOpenUrl from '../assets/frog-green-open.svg';
import beigeOpenUrl from '../assets/frog-beige-open.svg';
import boyUrl from '../assets/round-boy.svg';
import boyOpenUrl from '../assets/round-boy-open.svg';
import girlUrl from '../assets/round-girl.svg';
import girlOpenUrl from '../assets/round-girl-open.svg';
import snowmanUrl from '../assets/xmas/snowman.svg';
import treeUrl from '../assets/xmas/tree.svg';
import caneUrl from '../assets/xmas/cane.svg';
import gingerUrl from '../assets/xmas/ginger.svg';
import mugUrl from '../assets/xmas/mug.svg';
import penguinUrl from '../assets/xmas/penguin.svg';
import snakeUrl from '../assets/foe/snake.svg';
import snakeZapUrl from '../assets/foe/snake-zap.svg';
import snake3Url from '../assets/foe/snake3.svg';
import snake3ZapUrl from '../assets/foe/snake3-zap.svg';

/** Sprite ếch vẽ từ Figma. Đơn vị: 1 đơn vị SVG = 0.667 px thế giới. */
export interface FrogSprite {
  img: HTMLCanvasElement;
  w: number; // kích thước trong thế giới
  h: number;
  /** Hướng mặt tự nhiên của hình: 1 = phải, -1 = trái */
  natural: 1 | -1;
}

export interface SkinSprites {
  idle: FrogSprite;
  open: FrogSprite;
}

const UNIT = 0.667;
const RASTER = 4; // độ phân giải raster so với kích thước thế giới (đủ nét cho màn hình 3x)

function load(url: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = url;
  });
}

async function make(url: string, vbW: number, vbH: number, natural: 1 | -1, scale = 1): Promise<FrogSprite> {
  const img = await load(url);
  const w = vbW * UNIT * scale;
  const h = vbH * UNIT * scale;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * RASTER);
  c.height = Math.ceil(h * RASTER);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return { img: c, w, h, natural };
}

export let SPRITES: SkinSprites[] = [];
/** đồ trang trí nền Giáng sinh (kích thước theo thế giới) */
export let XMAS: FrogSprite[] = [];

/** Rắn Điện: một đầu (màn 3–9) và ba đầu (Final Boss). ax/ay: điểm đáy tổ (tỉ lệ theo khung hình) */
export interface BossSprite {
  calm: FrogSprite;
  zap: FrogSprite;
  ax: number;
  ay: number;
}
export let SNAKE: BossSprite | null = null;
export let SNAKE3: BossSprite | null = null;

export async function loadSprites() {
  const [g, b, go, bo, rb, rbo, rg, rgo] = await Promise.all([
    make(greenUrl, 54, 51, 1),
    make(beigeUrl, 55, 53, 1),
    make(greenOpenUrl, 57, 55, -1),
    make(beigeOpenUrl, 57, 55, -1),
    make(boyUrl, 54, 52, 1),
    make(boyOpenUrl, 54, 52, 1),
    make(girlUrl, 54, 52, 1),
    make(girlOpenUrl, 54, 52, 1),
  ]);
  SPRITES = [
    { idle: g, open: go },
    { idle: b, open: bo },
    { idle: rb, open: rbo },
    { idle: rg, open: rgo },
  ];
  const [k1, k1z, k3, k3z] = await Promise.all([
    make(snakeUrl, 116, 100, -1, 1.3),
    make(snakeZapUrl, 116, 100, -1, 1.3),
    make(snake3Url, 156, 112, -1, 1.2),
    make(snake3ZapUrl, 156, 112, -1, 1.2),
  ]);
  SNAKE = { calm: k1, zap: k1z, ax: 62 / 116, ay: 95 / 100 };
  SNAKE3 = { calm: k3, zap: k3z, ax: 0.5, ay: 106 / 112 };
  XMAS = await Promise.all([
    make(snowmanUrl, 44, 50, 1),
    make(treeUrl, 36, 50, 1),
    make(caneUrl, 44, 30, 1),
    make(gingerUrl, 40, 40, 1),
    make(mugUrl, 42, 40, 1),
    make(penguinUrl, 40, 44, 1),
  ]);
}

export const SKIN_URLS = [greenUrl, beigeUrl, boyUrl, girlUrl];
export const SKIN_OPEN_URLS = [greenOpenUrl, beigeOpenUrl, boyOpenUrl, girlOpenUrl];
