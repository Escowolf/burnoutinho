import grass from "@/assets/game/grass.png";
import plant from "@/assets/game/plant.png";
import player from "@/assets/game/player.png";
import props from "@/assets/game/props.png";
import stone from "@/assets/game/stone.png";
import wall from "@/assets/game/wall.png";

export const SHEETS = {
  grass,
  plant,
  player,
  props,
  stone,
  wall,
} as const;
export type SheetName = keyof typeof SHEETS;

export interface Sprite {
  sheet: SheetName;
  x: number;
  y: number;
  w: number;
  h: number;
}

const s = (sheet: SheetName, x: number, y: number, w: number, h: number): Sprite => ({ sheet, x, y, w, h });

export const SPRITES = {
  treeBig: s("plant", 24, 14, 113, 139),
  treeMid: s("plant", 161, 17, 97, 136),
  treeSmall: s("plant", 295, 31, 79, 120),
  bush: s("plant", 216, 185, 47, 42),
  bushRound: s("plant", 346, 190, 40, 35),
  bushSmall: s("plant", 98, 195, 27, 25),
  crates: s("props", 160, 18, 32, 46),
  crate: s("props", 163, 86, 26, 39),
  barrel: s("props", 162, 153, 28, 36),
  pot: s("props", 165, 217, 21, 34),
  chest: s("props", 96, 30, 32, 31),
  statue: s("props", 445, 20, 46, 73),
  tablet: s("props", 227, 9, 26, 52),
  rune: s("props", 270, 29, 5, 26),
  bench: s("props", 292, 19, 56, 41),
  pedestal: s("props", 453, 118, 22, 38),
  pillar: s("props", 352, 174, 32, 77),
  altar: s("props", 353, 269, 94, 72),
  door: s("props", 27, 103, 41, 50),
  rock: s("props", 130, 484, 27, 22),
  rockBig: s("props", 3, 430, 57, 44),
  playerDown: s("player", 6, 14, 21, 44),
  playerUp: s("player", 38, 10, 21, 48),
  playerSide: s("player", 69, 13, 21, 45),
} as const;
export type SpriteName = keyof typeof SPRITES;
