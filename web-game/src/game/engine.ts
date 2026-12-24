import {
  GROUND_GRASS,
  GROUND_PAVE,
  SOLID_NONE,
  SOLID_WALL,
  TILE,
  type EnemyBehavior,
  type GameMap,
  type Poi,
} from "./maps";
import { SHEETS, SPRITES, type SheetName, type Sprite } from "./sprites";

export interface EngineEvents {
  onNear: (poi: Poi | null) => void;
  onFragment: () => void;
  onHit: () => void;
  onAction: () => void;
  onFocus: () => void;
}

interface Enemy {
  x: number;
  y: number;
  vx: number;
  vy: number;
  speed: number;
  behavior: EnemyBehavior;
  timer: number;
  phase: number;
}
interface Fragment {
  x: number;
  y: number;
  taken: boolean;
}
type Facing = "down" | "up" | "left" | "right";

const PLAYER_SPEED = 112;
const MOVE_KEYS: Record<string, [number, number]> = {
  w: [0, -1],
  arrowup: [0, -1],
  s: [0, 1],
  arrowdown: [0, 1],
  a: [-1, 0],
  arrowleft: [-1, 0],
  d: [1, 0],
  arrowright: [1, 0],
};
const hash = (x: number, y: number) => (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0;

export class Engine {
  private ctx: CanvasRenderingContext2D;
  private images = new Map<SheetName, HTMLImageElement>();
  private map: GameMap | null = null;
  private player = { x: 0, y: 0, facing: "down" as Facing, moving: false };
  private playerName = "Neri";
  private playerHue = 0;
  private knock = { x: 0, y: 0 };
  private enemies: Enemy[] = [];
  private fragments: Fragment[] = [];
  private solved = new Set<string>();
  private exitOpen = false;
  private near: string | null = null;
  private keys = new Set<string>();
  private stick = { active: false, id: -1, ox: 0, oy: 0, dx: 0, dy: 0 };
  private paused = false;
  private slow = 0;
  private invulnerable = 0;
  private flash = 0;
  private time = 0;
  private last = 0;
  private frame = 0;
  private scale = 2;
  private camX = 0;
  private camY = 0;
  private cssW = 1;
  private cssH = 1;
  private observer: ResizeObserver;
  private destroyed = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private events: EngineEvents,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponível");
    this.ctx = ctx;
    for (const [name, url] of Object.entries(SHEETS) as [SheetName, string][]) {
      const img = new Image();
      img.src = url;
      this.images.set(name, img);
    }
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("pointercancel", this.onPointerUp);
    this.frame = requestAnimationFrame(this.tick);
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointercancel", this.onPointerUp);
  }

  loadMap(map: GameMap) {
    this.map = map;
    this.player = { x: map.spawn.x, y: map.spawn.y, facing: "down", moving: false };
    this.knock = { x: 0, y: 0 };
    this.enemies = map.enemies.map((e, n) => {
      const dir = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const)[n % 4] ?? [1, 0];
      return { x: e.x, y: e.y, vx: dir[0], vy: dir[1], speed: e.speed, behavior: e.behavior, timer: 0, phase: n * 1.7 };
    });
    this.fragments = map.fragments.map((f) => ({ ...f, taken: false }));
    this.solved.clear();
    this.exitOpen = false;
    this.slow = 0;
    this.invulnerable = 0;
    this.flash = 0;
    this.setNear(null);
  }

  setPlayerAppearance(name: string, hue: number) {
    this.playerName = name.trim().slice(0, 18) || "Neri";
    this.playerHue = hue;
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) this.releaseInput();
  }
  slowEnemies(seconds: number) {
    this.slow = seconds;
  }
  markSolved(id: string) {
    this.solved.add(id);
    this.near = null;
  }
  openExit() {
    this.exitOpen = true;
  }
  /** Usado nas verificações automáticas do jogo. */
  teleport(x: number, y: number) {
    this.player.x = x;
    this.player.y = y;
  }
  snapshot() {
    return {
      player: { x: this.player.x, y: this.player.y },
      pois: this.map?.pois ?? [],
      fragments: this.fragments.filter((f) => !f.taken).map((f) => ({ x: f.x, y: f.y })),
      enemies: this.enemies.map((e) => ({ x: e.x, y: e.y })),
    };
  }

  private releaseInput() {
    this.keys.clear();
    this.stick.active = false;
    this.stick.dx = 0;
    this.stick.dy = 0;
  }

  private onKeyDown = (event: KeyboardEvent) => {
    const target = event.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
    const key = event.key.toLowerCase();
    if (MOVE_KEYS[key]) {
      event.preventDefault();
      if (!this.paused) this.keys.add(key);
    } else if (key === "e" && !event.repeat) this.events.onAction();
    else if (key === "f" && !event.repeat) this.events.onFocus();
  };
  private onKeyUp = (event: KeyboardEvent) => {
    this.keys.delete(event.key.toLowerCase());
  };
  private onBlur = () => this.releaseInput();

  private onPointerDown = (event: PointerEvent) => {
    if (this.paused || this.stick.active) return;
    this.canvas.setPointerCapture(event.pointerId);
    const rect = this.canvas.getBoundingClientRect();
    this.stick = { active: true, id: event.pointerId, ox: event.clientX - rect.left, oy: event.clientY - rect.top, dx: 0, dy: 0 };
  };
  private onPointerMove = (event: PointerEvent) => {
    if (!this.stick.active || event.pointerId !== this.stick.id) return;
    const rect = this.canvas.getBoundingClientRect();
    this.stick.dx = event.clientX - rect.left - this.stick.ox;
    this.stick.dy = event.clientY - rect.top - this.stick.oy;
  };
  private onPointerUp = (event: PointerEvent) => {
    if (event.pointerId !== this.stick.id) return;
    this.stick.active = false;
    this.stick.dx = 0;
    this.stick.dy = 0;
  };

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.cssW = Math.max(1, rect.width);
    this.cssH = Math.max(1, rect.height);
    this.canvas.width = Math.round(this.cssW * dpr);
    this.canvas.height = Math.round(this.cssH * dpr);
    const smallest = Math.min(this.cssW, this.cssH);
    const zoom = this.cssW < 520 ? 1.5 : smallest < 900 ? 2 : 3;
    this.scale = zoom * dpr;
  }

  private solidAt(tx: number, ty: number) {
    const m = this.map;
    if (!m || tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
    return (m.solid[ty * m.w + tx] ?? 0) !== SOLID_NONE;
  }
  private blocked(x: number, y: number, hw: number, hh: number) {
    const x0 = Math.floor((x - hw) / TILE);
    const x1 = Math.floor((x + hw) / TILE);
    const y0 = Math.floor((y - hh) / TILE);
    const y1 = Math.floor((y + hh) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (this.solidAt(tx, ty)) return true;
    return false;
  }
  /** Move em cada eixo separadamente; devolve quais eixos bateram em algo. */
  private move(body: { x: number; y: number }, dx: number, dy: number, hw: number, hh: number) {
    let hitX = false;
    let hitY = false;
    if (dx !== 0) {
      if (this.blocked(body.x + dx, body.y, hw, hh)) hitX = true;
      else body.x += dx;
    }
    if (dy !== 0) {
      if (this.blocked(body.x, body.y + dy, hw, hh)) hitY = true;
      else body.y += dy;
    }
    return { hitX, hitY };
  }

  private setNear(poi: Poi | null) {
    const id = poi?.id ?? null;
    if (id === this.near) return;
    this.near = id;
    this.events.onNear(poi);
  }

  private poiActive(poi: Poi) {
    if (poi.kind === "totem") return !this.solved.has(poi.id);
    if (poi.kind === "exit") return this.exitOpen;
    return true;
  }

  private update(dt: number) {
    const m = this.map;
    if (!m) return;
    this.time += dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.paused) return;
    if (this.invulnerable > 0) this.invulnerable -= dt;
    if (this.slow > 0) this.slow -= dt;

    let ix = 0;
    let iy = 0;
    for (const key of this.keys) {
      const dir = MOVE_KEYS[key];
      if (dir) {
        ix += dir[0];
        iy += dir[1];
      }
    }
    if (ix === 0 && iy === 0 && this.stick.active) {
      const len = Math.hypot(this.stick.dx, this.stick.dy);
      if (len > 8) {
        const power = Math.min(1, len / 44);
        ix = (this.stick.dx / len) * power;
        iy = (this.stick.dy / len) * power;
      }
    }
    const len = Math.hypot(ix, iy);
    const p = this.player;
    p.moving = len > 0.05;
    if (p.moving) {
      const norm = Math.max(1, len);
      if (Math.abs(ix) > Math.abs(iy)) p.facing = ix > 0 ? "right" : "left";
      else p.facing = iy > 0 ? "down" : "up";
      this.move(p, (ix / norm) * PLAYER_SPEED * dt, (iy / norm) * PLAYER_SPEED * dt, 7, 5);
    }
    if (Math.abs(this.knock.x) + Math.abs(this.knock.y) > 1) {
      this.move(p, this.knock.x * dt, this.knock.y * dt, 7, 5);
      this.knock.x *= Math.pow(0.002, dt);
      this.knock.y *= Math.pow(0.002, dt);
    }

    const slowFactor = this.slow > 0 ? 0.25 : 1;
    for (const e of this.enemies) {
      const step = e.speed * slowFactor * dt;
      e.timer -= dt;
      if (e.behavior === "chase" && e.timer <= 0) {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const before = { x: e.x, y: e.y };
        this.move(e, (dx / d) * step, (dy / d) * step, 8, 8);
        if (Math.hypot(e.x - before.x, e.y - before.y) < step * 0.3) {
          // Travou em um obstáculo: contorna por um instante.
          const angle = Math.random() * Math.PI * 2;
          e.vx = Math.cos(angle);
          e.vy = Math.sin(angle);
          e.timer = 0.7;
        }
      } else {
        if (e.behavior === "wander" && e.timer <= 0) {
          const angle = Math.random() * Math.PI * 2;
          e.vx = Math.cos(angle);
          e.vy = Math.sin(angle);
          e.timer = 1 + Math.random() * 1.5;
        }
        const { hitX, hitY } = this.move(e, e.vx * step, e.vy * step, 8, 8);
        if (hitX) e.vx = -e.vx;
        if (hitY) e.vy = -e.vy;
      }
      if (this.invulnerable <= 0 && Math.hypot(p.x - e.x, p.y - e.y) < 17) {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        this.knock = { x: (dx / d) * 260, y: (dy / d) * 260 };
        this.invulnerable = 1.5;
        this.flash = 0.35;
        this.events.onHit();
      }
    }

    for (const f of this.fragments) {
      if (!f.taken && Math.hypot(p.x - f.x, p.y - f.y) < 18) {
        f.taken = true;
        this.events.onFragment();
      }
    }

    let nearest: Poi | null = null;
    let nearestDist = Infinity;
    for (const poi of m.pois) {
      if (!this.poiActive(poi)) continue;
      const d = Math.hypot(p.x - poi.x, p.y - poi.y);
      if (d < poi.radius && d < nearestDist) {
        nearest = poi;
        nearestDist = d;
      }
    }
    this.setNear(nearest);
  }

  private tick = (now: number) => {
    if (this.destroyed) return;
    const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0);
    this.last = now;
    this.update(dt);
    this.render();
    this.frame = requestAnimationFrame(this.tick);
  };

  // --- Desenho -------------------------------------------------------------
  private X(x: number) {
    return Math.round((x - this.camX) * this.scale);
  }
  private Y(y: number) {
    return Math.round((y - this.camY) * this.scale);
  }
  private blit(sheet: SheetName, sx: number, sy: number, sw: number, sh: number, wx: number, wy: number, ww: number, wh: number, flip = false) {
    const img = this.images.get(sheet);
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const x0 = this.X(wx);
    const y0 = this.Y(wy);
    const x1 = this.X(wx + ww);
    const y1 = this.Y(wy + wh);
    if (flip) {
      this.ctx.save();
      this.ctx.translate(x1, y0);
      this.ctx.scale(-1, 1);
      this.ctx.drawImage(img, sx, sy, sw, sh, 0, 0, x1 - x0, y1 - y0);
      this.ctx.restore();
    } else this.ctx.drawImage(img, sx, sy, sw, sh, x0, y0, x1 - x0, y1 - y0);
  }
  private sprite(sp: Sprite, baseX: number, baseY: number, flip = false) {
    this.blit(sp.sheet, sp.x, sp.y, sp.w, sp.h, baseX - sp.w / 2, baseY - sp.h, sp.w, sp.h, flip);
  }
  private shadow(x: number, y: number, rx: number, ry: number) {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(this.X(x), this.Y(y), rx * this.scale, ry * this.scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  private label(text: string, x: number, y: number, size: number, color: string) {
    const ctx = this.ctx;
    ctx.font = `700 ${Math.round(size * this.scale)}px "Pixelify Sans", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(2, this.scale * 1.5);
    ctx.strokeStyle = "rgba(20,22,38,0.9)";
    ctx.strokeText(text, this.X(x), this.Y(y));
    ctx.fillStyle = color;
    ctx.fillText(text, this.X(x), this.Y(y));
  }

  private drawGround(m: GameMap, viewW: number, viewH: number) {
    const ctx = this.ctx;
    const x0 = Math.max(0, Math.floor(this.camX / TILE));
    const y0 = Math.max(0, Math.floor(this.camY / TILE));
    const x1 = Math.min(m.w - 1, Math.floor((this.camX + viewW) / TILE));
    const y1 = Math.min(m.h - 1, Math.floor((this.camY + viewH) / TILE));
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) {
        const idx = ty * m.w + tx;
        const h = hash(tx, ty);
        const g = m.ground[idx] ?? GROUND_GRASS;
        if (g === GROUND_GRASS) {
          const fancy = h % 100 < 10;
          this.blit("grass", ((fancy ? 4 : 0) + ((h >>> 8) & 3)) * 32, ((h >>> 10) & 3) * 32, 32, 32, tx * TILE, ty * TILE, TILE, TILE);
        } else if (g === GROUND_PAVE) {
          this.blit("grass", ((h >>> 8) & 1) * 32, 128 + ((h >>> 9) & 1) * 32, 32, 32, tx * TILE, ty * TILE, TILE, TILE);
        } else this.blit("stone", 32, 32, 32, 32, tx * TILE, ty * TILE, TILE, TILE);

        if ((m.solid[idx] ?? 0) === SOLID_WALL) {
          const south = ty + 1 < m.h && (m.solid[idx + m.w] ?? 0) === SOLID_WALL;
          if (south) {
            ctx.fillStyle = "#57534b";
            ctx.fillRect(this.X(tx * TILE), this.Y(ty * TILE), this.X((tx + 1) * TILE) - this.X(tx * TILE), this.Y((ty + 1) * TILE) - this.Y(ty * TILE));
            ctx.fillStyle = "rgba(255,255,255,0.10)";
            ctx.fillRect(this.X(tx * TILE + 3), this.Y(ty * TILE + 3), this.X(tx * TILE + 29) - this.X(tx * TILE + 3), this.Y(ty * TILE + 29) - this.Y(ty * TILE + 3));
          } else this.blit("wall", 32 + (tx % 4) * 32, 192, 32, 32, tx * TILE, ty * TILE, TILE, TILE);
        }
      }
  }

  private drawEnemy(e: Enemy) {
    const ctx = this.ctx;
    const s = this.scale;
    const bob = Math.sin(this.time * 6 + e.phase) * 1.5;
    this.shadow(e.x, e.y + 8, 8, 3);
    const cx = this.X(e.x);
    const cy = this.Y(e.y - 4 + bob);
    const slowed = this.slow > 0;
    ctx.fillStyle = slowed ? "#4d6fb8" : "#3a1f3f";
    ctx.beginPath();
    ctx.arc(cx, cy, 10 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = slowed ? "#9cc0ff" : "#ff5a35";
    ctx.beginPath();
    ctx.arc(cx, cy, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff5d5";
    ctx.fillRect(cx - 1.5 * s, cy - 6 * s, 3 * s, 7 * s);
    ctx.fillRect(cx - 1.5 * s, cy + 3 * s, 3 * s, 3 * s);
    ctx.fillStyle = "#231a2c";
    ctx.fillRect(cx - 6 * s, cy - 3 * s, 3 * s, 2 * s);
    ctx.fillRect(cx + 3 * s, cy - 3 * s, 3 * s, 2 * s);
  }

  private drawPlayer() {
    const p = this.player;
    if (this.invulnerable > 0 && Math.floor(this.time * 14) % 2 === 0) return;
    const bob = p.moving ? Math.abs(Math.sin(this.time * 12)) * 2 : 0;
    this.shadow(p.x, p.y + 5, 9, 3.5);
    const sp = p.facing === "down" ? SPRITES.playerDown : p.facing === "up" ? SPRITES.playerUp : SPRITES.playerSide;
    this.ctx.save();
    this.ctx.filter = `hue-rotate(${this.playerHue}deg)`;
    this.sprite(sp, p.x, p.y + 6 - bob, p.facing === "right");
    this.ctx.restore();
    this.label(this.playerName, p.x, p.y - sp.h - 4 - bob, 8, "#fff5d5");
  }

  private drawPoi(poi: Poi) {
    const ctx = this.ctx;
    const s = this.scale;
    const pulse = 0.5 + Math.sin(this.time * 3) * 0.5;
    if (poi.kind === "totem") {
      const done = this.solved.has(poi.id);
      this.shadow(poi.x, poi.y + 12, 12, 4);
      this.sprite(SPRITES.tablet, poi.x, poi.y + 14);
      ctx.globalAlpha = done ? 1 : 0.35 + pulse * 0.5;
      this.sprite(SPRITES.rune, poi.x, poi.y - 2);
      ctx.globalAlpha = 1;
      if (done) this.label("✓", poi.x, poi.y - 46, 12, "#8ee384");
      else this.label("!", poi.x, poi.y - 46 - pulse * 3, 14, "#ffc845");
    } else if (poi.kind === "exit") {
      ctx.globalAlpha = this.exitOpen ? 1 : 0.45;
      this.sprite(SPRITES.door, poi.x, poi.y + 14);
      ctx.globalAlpha = 1;
      if (this.exitOpen) {
        const glow = ctx.createRadialGradient(this.X(poi.x), this.Y(poi.y - 8), 0, this.X(poi.x), this.Y(poi.y - 8), 34 * s);
        glow.addColorStop(0, `rgba(255,200,69,${0.35 + pulse * 0.25})`);
        glow.addColorStop(1, "rgba(255,200,69,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(this.X(poi.x - 36), this.Y(poi.y - 44), 72 * s, 72 * s);
        this.label("SAÍDA", poi.x, poi.y - 46 - pulse * 2, 9, "#ffc845");
      }
    }
  }

  private render() {
    const ctx = this.ctx;
    const m = this.map;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#1a1d2e";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    if (!m) return;
    const s = this.scale;
    const viewW = this.canvas.width / s;
    const viewH = this.canvas.height / s;
    const mapW = m.w * TILE;
    const mapH = m.h * TILE;
    this.camX = mapW <= viewW ? (mapW - viewW) / 2 : Math.max(0, Math.min(mapW - viewW, this.player.x - viewW / 2));
    this.camY = mapH <= viewH ? (mapH - viewH) / 2 : Math.max(0, Math.min(mapH - viewH, this.player.y - viewH / 2));

    this.drawGround(m, viewW, viewH);

    for (const o of m.objects) if (o.flat) this.sprite(SPRITES[o.sprite], o.x, o.y);
    for (const poi of m.pois) {
      if (poi.kind !== "portal") continue;
      const pulse = 0.5 + Math.sin(this.time * 2.6) * 0.5;
      const r = (30 + pulse * 10) * s;
      const glow = ctx.createRadialGradient(this.X(poi.x), this.Y(poi.y), 0, this.X(poi.x), this.Y(poi.y), r);
      glow.addColorStop(0, "rgba(255,225,150,0.95)");
      glow.addColorStop(0.45, `rgba(255,120,55,${0.55 + pulse * 0.25})`);
      glow.addColorStop(1, "rgba(255,90,53,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(this.X(poi.x), this.Y(poi.y), r, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const f of this.fragments) {
      if (f.taken) continue;
      const bob = Math.sin(this.time * 4 + f.x) * 2;
      this.shadow(f.x, f.y + 8, 5, 2);
      const cx = this.X(f.x);
      const cy = this.Y(f.y - 4 + bob);
      ctx.fillStyle = "rgba(255,200,69,0.25)";
      ctx.beginPath();
      ctx.arc(cx, cy, 11 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffc845";
      ctx.beginPath();
      ctx.moveTo(cx, cy - 7 * s);
      ctx.lineTo(cx + 5 * s, cy);
      ctx.lineTo(cx, cy + 7 * s);
      ctx.lineTo(cx - 5 * s, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff5d5";
      ctx.fillRect(cx - s, cy - 4 * s, 2 * s, 3 * s);
    }

    type Drawable = { y: number; draw: () => void };
    const list: Drawable[] = [];
    const p = this.player;
    for (const o of m.objects) {
      if (o.flat) continue;
      const sp = SPRITES[o.sprite];
      if (o.x + sp.w / 2 < this.camX || o.x - sp.w / 2 > this.camX + viewW || o.y < this.camY || o.y - sp.h > this.camY + viewH) continue;
      const hides = sp.h > 60 && p.y < o.y - 6 && p.y > o.y - sp.h && Math.abs(p.x - o.x) < sp.w / 2;
      list.push({
        y: o.y,
        draw: () => {
          if (hides) ctx.globalAlpha = 0.4;
          this.sprite(sp, o.x, o.y);
          ctx.globalAlpha = 1;
        },
      });
    }
    for (const poi of m.pois) if (poi.kind === "totem" || poi.kind === "exit") list.push({ y: poi.y + 14, draw: () => this.drawPoi(poi) });
    for (const e of this.enemies) list.push({ y: e.y + 8, draw: () => this.drawEnemy(e) });
    list.push({ y: p.y + 6, draw: () => this.drawPlayer() });
    list.sort((a, b) => a.y - b.y);
    for (const d of list) d.draw();

    for (const poi of m.pois) {
      if (poi.kind === "totem" || poi.kind === "exit") continue;
      const top = poi.kind === "portal" ? poi.y - 44 : poi.y - 104;
      this.label(poi.label, poi.x, top, 9, "#fff5d5");
      this.label(poi.sub, poi.x, top + 11, 7, "#ffc845");
    }

    if (m.tint) {
      ctx.fillStyle = m.tint;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    if (this.slow > 0) {
      ctx.fillStyle = "rgba(90,150,255,0.14)";
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,60,40,${Math.min(0.4, this.flash)})`;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    if (this.stick.active) {
      const dpr = this.canvas.width / this.cssW;
      const len = Math.hypot(this.stick.dx, this.stick.dy);
      const reach = Math.min(44, len);
      const kx = len > 0 ? (this.stick.dx / len) * reach : 0;
      const ky = len > 0 ? (this.stick.dy / len) * reach : 0;
      ctx.fillStyle = "rgba(22,25,40,0.5)";
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 2 * dpr;
      ctx.beginPath();
      ctx.arc(this.stick.ox * dpr, this.stick.oy * dpr, 48 * dpr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffc845";
      ctx.beginPath();
      ctx.arc((this.stick.ox + kx) * dpr, (this.stick.oy + ky) * dpr, 20 * dpr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
