import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { MINIGAMES, type MinigameKind } from "@/game/content";
import { cn } from "@/lib/utils";

import { Overlay, PanelTitle, PixelButton } from "./ui";

interface GameProps {
  onSolve: () => void;
  onMistake: () => void;
}

const PADS = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4"] as const;
const SEQUENCE_LENGTH = 4;

function SequenceGame({ onSolve, onMistake }: GameProps) {
  const [sequence] = useState(() => Array.from({ length: SEQUENCE_LENGTH }, () => Math.floor(Math.random() * 4)));
  const [lit, setLit] = useState<number | null>(null);
  const [phase, setPhase] = useState<"show" | "input">("show");
  const [position, setPosition] = useState(0);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (phase !== "show") return undefined;
    const timers: number[] = [];
    sequence.forEach((pad, i) => {
      timers.push(window.setTimeout(() => setLit(pad), 500 + i * 650));
      timers.push(window.setTimeout(() => setLit(null), 500 + i * 650 + 420));
    });
    timers.push(window.setTimeout(() => setPhase("input"), 500 + sequence.length * 650));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [phase, round, sequence]);

  const press = (pad: number) => {
    if (phase !== "input") return;
    setLit(pad);
    window.setTimeout(() => setLit((current) => (current === pad ? null : current)), 180);
    if (pad === sequence[position]) {
      if (position + 1 === sequence.length) onSolve();
      else setPosition(position + 1);
      return;
    }
    onMistake();
    setPosition(0);
    setRound((r) => r + 1);
    setPhase("show");
  };

  return (
    <div data-testid="sequence-game" data-phase={phase} {...(import.meta.env.DEV ? { "data-solution": sequence.join("") } : {})}>
      <p className="mb-3 font-display text-sm font-bold text-accent" aria-live="polite">
        {phase === "show" ? "Observe…" : `Sua vez: ${position}/${sequence.length}`}
      </p>
      <div className="mx-auto grid max-w-64 grid-cols-2 gap-3">
        {PADS.map((color, pad) => (
          <button
            key={color}
            type="button"
            aria-label={`Luz ${pad + 1}`}
            onClick={() => press(pad)}
            className={cn(
              "aspect-square rounded-lg border-2 border-ink shadow-pixel transition duration-100 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
              color,
              lit === pad ? "scale-105 brightness-125" : "opacity-45",
            )}
          />
        ))}
      </div>
    </div>
  );
}

const TASKS = ["E-mails", "Reunião", "Relatório", "Almoço", "Mensagens", "Descanso"] as const;

function OrderGame({ onSolve, onMistake }: GameProps) {
  const [order] = useState(() => {
    const list = TASKS.map((_, i) => i + 1);
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const a = list[i] ?? 0;
      list[i] = list[j] ?? 0;
      list[j] = a;
    }
    return list;
  });
  const [next, setNext] = useState(1);

  const press = (n: number) => {
    if (n < next) return;
    if (n !== next) {
      onMistake();
      setNext(1);
      return;
    }
    if (n === TASKS.length) onSolve();
    else setNext(n + 1);
  };

  return (
    <div>
      <p className="mb-3 font-display text-sm font-bold text-accent" aria-live="polite">
        Próxima: {next}
      </p>
      <div className="grid grid-cols-3 gap-3">
        {order.map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`Tarefa ${n}`}
            aria-pressed={n < next}
            onClick={() => press(n)}
            className={cn(
              "rounded-lg border-2 border-ink px-2 py-3 shadow-pixel transition focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
              n < next ? "bg-life text-ink" : "bg-secondary hover:bg-muted",
            )}
          >
            <span className="block font-sans text-2xl font-bold tabular-nums">{n}</span>
            <span className="block text-xs opacity-80">{TASKS[n - 1]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const BREATH_PERIOD = 3.2;
const ZONE_MIN = 0.55;
const ZONE_MAX = 0.77;
const BREATHS_NEEDED = 3;

function BreathGame({ onSolve, onMistake }: GameProps) {
  const circle = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const [hits, setHits] = useState(0);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const t = (((now - start) / 1000) % BREATH_PERIOD) / BREATH_PERIOD;
      const pos = t < 0.5 ? t * 2 : 2 - t * 2;
      position.current = pos;
      const size = 56 + pos * 120;
      if (circle.current) {
        circle.current.style.width = `${size}px`;
        circle.current.style.height = `${size}px`;
      }
      if (root.current) root.current.dataset["zone"] = pos >= ZONE_MIN && pos <= ZONE_MAX ? "in" : "out";
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const breathe = () => {
    const pos = position.current;
    if (pos < ZONE_MIN || pos > ZONE_MAX) {
      onMistake();
      return;
    }
    if (hits + 1 >= BREATHS_NEEDED) onSolve();
    else setHits(hits + 1);
  };

  const band = (p: number) => 56 + p * 120;
  return (
    <div ref={root} data-testid="breath-game" data-zone="out">
      <div className="relative mx-auto grid size-48 place-items-center">
        <div
          className="absolute rounded-full border-life/70"
          style={{ width: band(ZONE_MAX), height: band(ZONE_MAX), borderWidth: (band(ZONE_MAX) - band(ZONE_MIN)) / 2 }}
        />
        <div ref={circle} className="absolute rounded-full border-4 border-accent bg-accent/15" />
      </div>
      <p className="my-3 font-display text-sm font-bold text-accent" aria-live="polite">
        Respirações: {hits}/{BREATHS_NEEDED}
      </p>
      <PixelButton variant="accent" className="w-full" onClick={breathe}>
        Respirar
      </PixelButton>
    </div>
  );
}

export function Minigame({ kind, onClose, ...game }: GameProps & { kind: MinigameKind; onClose: () => void }) {
  const info = MINIGAMES[kind];
  return (
    <Overlay label={info.title}>
      <div className="relative">
        <button
          type="button"
          aria-label="Fechar puzzle"
          onClick={onClose}
          className="absolute -top-2 -right-2 grid size-10 place-items-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
        >
          <X className="size-5" />
        </button>
        <PanelTitle eyebrow="Puzzle">{info.title}</PanelTitle>
        <p className="mx-auto mt-2 mb-5 max-w-sm text-sm text-muted-foreground">{info.hint}</p>
        {kind === "sequence" ? <SequenceGame {...game} /> : kind === "order" ? <OrderGame {...game} /> : <BreathGame {...game} />}
        <p className="mt-4 text-xs text-muted-foreground">O tempo continua correndo. Cada erro aumenta o estresse.</p>
      </div>
    </Overlay>
  );
}
