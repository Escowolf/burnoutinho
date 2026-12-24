import type { ScenarioStyle } from "./content";
import type { SpriteName } from "./sprites";

export const TILE = 32;
export const GROUND_GRASS = 0;
export const GROUND_PAVE = 1;
export const GROUND_STONE = 2;
export const SOLID_NONE = 0;
export const SOLID_OBJECT = 1;
export const SOLID_WALL = 2;

export type PoiKind = "meeting" | "sanctuary" | "portal" | "totem" | "exit";
export interface Poi {
  id: string;
  kind: PoiKind;
  x: number;
  y: number;
  radius: number;
  label: string;
  sub: string;
}
export interface MapObject {
  sprite: SpriteName;
  /** Centro da base, em pixels do mundo. */
  x: number;
  y: number;
  /** Desenhado no chão, abaixo dos personagens. */
  flat: boolean;
}
export type EnemyBehavior = "chase" | "patrol" | "wander";
export interface EnemySpawn {
  x: number;
  y: number;
  behavior: EnemyBehavior;
  speed: number;
}
export interface Point {
  x: number;
  y: number;
}
export interface GameMap {
  w: number;
  h: number;
  ground: Uint8Array;
  solid: Uint8Array;
  objects: MapObject[];
  pois: Poi[];
  enemies: EnemySpawn[];
  fragments: Point[];
  spawn: Point;
  tint: string | null;
}

export const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const center = (tx: number, ty: number): Point => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });

class Builder {
  ground: Uint8Array;
  solid: Uint8Array;
  deco: (SpriteName | null)[];
  objects: MapObject[] = [];
  constructor(
    public w: number,
    public h: number,
    ground: number,
  ) {
    this.ground = new Uint8Array(w * h).fill(ground);
    this.solid = new Uint8Array(w * h);
    this.deco = new Array<SpriteName | null>(w * h).fill(null);
  }
  inside(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }
  i(x: number, y: number) {
    return y * this.w + x;
  }
  isSolid(x: number, y: number) {
    return !this.inside(x, y) || (this.solid[this.i(x, y)] ?? 0) !== SOLID_NONE;
  }
  put(x: number, y: number, sprite: SpriteName) {
    if (!this.inside(x, y)) return;
    this.solid[this.i(x, y)] = SOLID_OBJECT;
    this.deco[this.i(x, y)] = sprite;
  }
  wall(x: number, y: number) {
    if (!this.inside(x, y)) return;
    this.solid[this.i(x, y)] = SOLID_WALL;
    this.deco[this.i(x, y)] = null;
  }
  block(x: number, y: number) {
    if (this.inside(x, y)) this.solid[this.i(x, y)] = SOLID_OBJECT;
  }
  clear(x: number, y: number) {
    if (!this.inside(x, y)) return;
    this.solid[this.i(x, y)] = SOLID_NONE;
    this.deco[this.i(x, y)] = null;
  }
  setGround(x: number, y: number, g: number) {
    if (this.inside(x, y)) this.ground[this.i(x, y)] = g;
  }
  /** Converte os enfeites da grade em objetos desenháveis. */
  finishObjects() {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const sprite = this.deco[this.i(x, y)];
        if (sprite) this.objects.push({ sprite, x: x * TILE + TILE / 2, y: (y + 1) * TILE - 3, flat: false });
      }
  }
  /** Distância em passos a partir de um tile; -1 para tiles inalcançáveis. */
  distances(from: Point) {
    const dist = new Int32Array(this.w * this.h).fill(-1);
    const queue: number[] = [this.i(from.x, from.y)];
    dist[this.i(from.x, from.y)] = 0;
    for (let head = 0; head < queue.length; head++) {
      const cur = queue[head] ?? 0;
      const cx = cur % this.w;
      const cy = (cur - cx) / this.w;
      const d = dist[cur] ?? 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (this.isSolid(nx, ny)) continue;
        const ni = this.i(nx, ny);
        if ((dist[ni] ?? 0) >= 0) continue;
        dist[ni] = d + 1;
        queue.push(ni);
      }
    }
    return dist;
  }
}

export function buildHub(): GameMap {
  const w = 26;
  const h = 17;
  const b = new Builder(w, h, GROUND_GRASS);
  const rand = mulberry32(7);

  for (let x = 0; x < w; x++) {
    b.put(x, 0, x % 3 === 0 ? "treeMid" : x % 3 === 1 ? "bush" : "treeSmall");
    b.put(x, h - 1, x % 2 === 0 ? "bushRound" : "bush");
  }
  for (let y = 1; y < h - 1; y++) {
    b.put(0, y, y % 4 === 2 ? "treeSmall" : "bushRound");
    b.put(w - 1, y, y % 4 === 0 ? "treeSmall" : "bush");
  }

  const pave = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) b.setGround(x, y, GROUND_PAVE);
  };
  pave(3, 8, 23, 9);
  pave(5, 4, 6, 8);
  pave(19, 4, 20, 8);
  pave(22, 10, 23, 13);
  pave(21, 12, 24, 13);

  for (let n = 0; n < 16; n++) {
    const x = 2 + Math.floor(rand() * (w - 4));
    const y = 2 + Math.floor(rand() * (h - 4));
    const free = b.ground[b.i(x, y)] === GROUND_GRASS && !b.isSolid(x, y);
    const nearPlace = (Math.abs(x - 5.5) < 4 && y < 7) || (Math.abs(x - 19.5) < 4 && y < 7) || (x > 19 && y > 9);
    if (free && !nearPlace) b.put(x, y, rand() < 0.5 ? "bushSmall" : rand() < 0.5 ? "rock" : "bushRound");
  }

  // Ponto de encontro: estátua com dois bancos.
  b.block(5, 3);
  b.block(6, 3);
  b.objects.push({ sprite: "statue", x: 6 * TILE, y: 4 * TILE - 3, flat: false });
  b.block(3, 5);
  b.block(4, 5);
  b.objects.push({ sprite: "bench", x: 4 * TILE, y: 6 * TILE - 3, flat: false });
  b.block(7, 5);
  b.block(8, 5);
  b.objects.push({ sprite: "bench", x: 8 * TILE, y: 6 * TILE - 3, flat: false });

  // Santuário: pilar com pedestais.
  b.block(19, 3);
  b.block(20, 3);
  b.objects.push({ sprite: "pillar", x: 20 * TILE, y: 4 * TILE - 3, flat: false });
  b.put(18, 4, "pedestal");
  b.put(21, 4, "pedestal");

  // Portal: círculo de pedra no chão.
  b.objects.push({ sprite: "altar", x: 23 * TILE, y: 13 * TILE + 20, flat: true });

  b.finishObjects();

  return {
    w,
    h,
    ground: b.ground,
    solid: b.solid,
    objects: b.objects,
    pois: [
      { id: "meeting", kind: "meeting", x: 6 * TILE, y: 4 * TILE + 10, radius: 46, label: "ENCONTRO", sub: "Arquétipos" },
      { id: "sanctuary", kind: "sanctuary", x: 20 * TILE, y: 4 * TILE + 10, radius: 46, label: "SANTUÁRIO", sub: "Melhorias" },
      { id: "portal", kind: "portal", x: 23 * TILE, y: 12 * TILE + 16, radius: 46, label: "PORTAL", sub: "Próxima jornada" },
    ],
    enemies: [],
    fragments: [],
    spawn: { x: 13 * TILE, y: 9 * TILE },
    tint: null,
  };
}

const RUN_W = 29;
const RUN_H = 21;

interface StyleConfig {
  ground: number;
  indoor: boolean;
  enemies: { behavior: EnemyBehavior; count: number; speed: number }[];
}

const STYLE: Record<ScenarioStyle, StyleConfig> = {
  maze: { ground: GROUND_STONE, indoor: true, enemies: [{ behavior: "chase", count: 3, speed: 44 }, { behavior: "wander", count: 2, speed: 50 }] },
  forest: { ground: GROUND_GRASS, indoor: false, enemies: [{ behavior: "wander", count: 5, speed: 56 }, { behavior: "chase", count: 1, speed: 40 }] },
  aisles: { ground: GROUND_STONE, indoor: true, enemies: [{ behavior: "patrol", count: 6, speed: 72 }] },
  blocks: { ground: GROUND_PAVE, indoor: true, enemies: [{ behavior: "patrol", count: 7, speed: 92 }] },
  park: { ground: GROUND_GRASS, indoor: false, enemies: [{ behavior: "wander", count: 4, speed: 72 }, { behavior: "chase", count: 2, speed: 48 }] },
};

function carveMaze(b: Builder, rand: () => number) {
  const cols = (RUN_W - 1) / 4;
  const rows = (RUN_H - 1) / 4;
  for (let y = 1; y < RUN_H - 1; y++)
    for (let x = 1; x < RUN_W - 1; x++) if (x % 4 === 0 || y % 4 === 0) b.wall(x, y);
  const open = (cx: number, cy: number, dx: number, dy: number) => {
    for (let k = 1; k <= 3; k++) {
      if (dx !== 0) b.clear((cx + (dx > 0 ? 1 : 0)) * 4, cy * 4 + k);
      else b.clear(cx * 4 + k, (cy + (dy > 0 ? 1 : 0)) * 4);
    }
  };
  const seen = new Set<number>([0]);
  const stack: [number, number][] = [[0, Math.floor(rows / 2)]];
  seen.clear();
  seen.add(Math.floor(rows / 2) * cols);
  while (stack.length > 0) {
    const top = stack[stack.length - 1];
    if (!top) break;
    const [cx, cy] = top;
    const options = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).filter(([dx, dy]) => {
      const nx = cx + dx;
      const ny = cy + dy;
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen.has(ny * cols + nx);
    });
    const pick = options[Math.floor(rand() * options.length)];
    if (!pick) {
      stack.pop();
      continue;
    }
    open(cx, cy, pick[0], pick[1]);
    seen.add((cy + pick[1]) * cols + cx + pick[0]);
    stack.push([cx + pick[0], cy + pick[1]]);
  }
  // Abre atalhos para o labirinto ter mais de um caminho.
  for (let cy = 0; cy < rows; cy++)
    for (let cx = 0; cx < cols; cx++) {
      if (cx < cols - 1 && rand() < 0.3) open(cx, cy, 1, 0);
      if (cy < rows - 1 && rand() < 0.3) open(cx, cy, 0, 1);
    }
}

export function buildRun(style: ScenarioStyle, tint: string | null, seed: number): GameMap {
  const cfg = STYLE[style];
  const rand = mulberry32(seed);
  const b = new Builder(RUN_W, RUN_H, cfg.ground);
  const w = RUN_W;
  const h = RUN_H;
  const spawnTile: Point = { x: 2, y: 10 };

  for (let x = 0; x < w; x++)
    for (const y of [0, h - 1]) {
      if (cfg.indoor) b.wall(x, y);
      else b.put(x, y, y === 0 ? (x % 3 === 0 ? "treeMid" : "bush") : "bushRound");
    }
  for (let y = 1; y < h - 1; y++)
    for (const x of [0, w - 1]) {
      if (cfg.indoor) b.wall(x, y);
      else b.put(x, y, y % 3 === 0 ? "treeSmall" : "bush");
    }

  if (style === "maze") {
    carveMaze(b, rand);
    for (let n = 0; n < 10; n++) {
      const x = 1 + Math.floor(rand() * (w - 2));
      const y = 1 + Math.floor(rand() * (h - 2));
      if (!b.isSolid(x, y) && x % 4 === 2 && y % 4 === 2) b.put(x, y, rand() < 0.5 ? "crates" : "crate");
    }
  } else if (style === "forest") {
    for (let y = 2; y < h - 2; y++)
      for (let x = 2; x < w - 2; x++) {
        const r = rand();
        if (r < 0.07) b.put(x, y, "treeSmall");
        else if (r < 0.13) b.put(x, y, rand() < 0.5 ? "bush" : "bushRound");
        else if (r < 0.16) b.put(x, y, "rock");
      }
  } else if (style === "aisles") {
    for (let x = 4; x <= 24; x += 5) {
      const gap = 4 + Math.floor(rand() * 3);
      const gap2 = 13 + Math.floor(rand() * 3);
      for (let y = 3; y <= h - 4; y++) {
        if (y === 9 || y === 10 || y === 11 || y === gap || y === gap2) continue;
        b.put(x, y, (x + y) % 3 === 0 ? "barrel" : "crates");
        b.put(x + 1, y, (x + y) % 4 === 0 ? "crate" : "crates");
      }
    }
  } else if (style === "blocks") {
    for (let by = 3; by <= 13; by += 5)
      for (let bx = 3; bx <= 23; bx += 5) {
        if (rand() < 0.15) {
          b.put(bx + 1, by + 1, "statue");
          for (let y = by; y < by + 3; y++) for (let x = bx; x < bx + 3; x++) b.setGround(x, y, GROUND_GRASS);
          continue;
        }
        for (let y = by; y < by + 3; y++) for (let x = bx; x < bx + 3; x++) b.wall(x, y);
      }
  } else {
    for (let x = 1; x < w - 1; x++) {
      const mid = Math.round(h / 2 + Math.sin(x / 3.2) * 5);
      for (let y = mid - 1; y <= mid; y++) b.setGround(x, y, GROUND_PAVE);
    }
    for (let y = 2; y < h - 2; y++)
      for (let x = 2; x < w - 2; x++) {
        if (b.ground[b.i(x, y)] !== GROUND_GRASS) continue;
        const r = rand();
        if (r < 0.025) b.put(x, y, "statue");
        else if (r < 0.06) b.put(x, y, "pot");
        else if (r < 0.1) b.put(x, y, "bushRound");
        else if (r < 0.12) b.put(x, y, "pedestal");
      }
  }

  for (let y = spawnTile.y - 1; y <= spawnTile.y + 1; y++)
    for (let x = spawnTile.x - 1; x <= spawnTile.x + 1; x++) b.clear(x, y);

  const dist = b.distances(spawnTile);
  const reachable: Point[] = [];
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) if ((dist[b.i(x, y)] ?? -1) >= 0) reachable.push({ x, y });
  const stepsTo = (p: Point) => dist[b.i(p.x, p.y)] ?? 0;

  // Espalha os pontos importantes: cada novo ponto fica o mais longe possível dos anteriores.
  const chosen: Point[] = [spawnTile];
  const spread = (candidates: Point[]) => {
    let best: Point | null = null;
    let bestScore = -1;
    for (const c of candidates) {
      let nearest = Infinity;
      for (const p of chosen) nearest = Math.min(nearest, Math.hypot(c.x - p.x, c.y - p.y));
      const value = nearest + rand() * 1.5;
      if (value > bestScore) {
        bestScore = value;
        best = c;
      }
    }
    const picked = best ?? spawnTile;
    chosen.push(picked);
    return picked;
  };

  const far = reachable.filter((p) => stepsTo(p) >= 8);
  const pool = far.length >= 12 ? far : reachable;
  const exitTile = spread(pool.filter((p) => p.x > w * 0.6).length > 0 ? pool.filter((p) => p.x > w * 0.6) : pool);
  const pois: Poi[] = [];
  for (let n = 0; n < 3; n++) {
    const t = spread(pool);
    const c = center(t.x, t.y);
    pois.push({ id: `totem-${n}`, kind: "totem", x: c.x, y: c.y, radius: 34, label: "PUZZLE", sub: "" });
  }
  const exitCenter = center(exitTile.x, exitTile.y);
  pois.push({ id: "exit", kind: "exit", x: exitCenter.x, y: exitCenter.y, radius: 36, label: "SAÍDA", sub: "" });

  const fragments: Point[] = [];
  for (let n = 0; n < 6; n++) {
    const t = spread(reachable.filter((p) => stepsTo(p) >= 4));
    fragments.push(center(t.x, t.y));
  }

  const enemies: EnemySpawn[] = [];
  const enemyTiles = reachable.filter((p) => stepsTo(p) >= 10);
  for (const group of cfg.enemies)
    for (let n = 0; n < group.count; n++) {
      const t = enemyTiles[Math.floor(rand() * enemyTiles.length)];
      if (!t) continue;
      const c = center(t.x, t.y);
      enemies.push({ x: c.x, y: c.y, behavior: group.behavior, speed: group.speed });
    }

  b.finishObjects();
  const spawn = center(spawnTile.x, spawnTile.y);
  return { w, h, ground: b.ground, solid: b.solid, objects: b.objects, pois, enemies, fragments, spawn, tint };
}
