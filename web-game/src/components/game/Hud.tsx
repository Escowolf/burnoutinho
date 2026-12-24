import { Eye, Flame, Heart, Maximize, Minimize, Puzzle, Sparkles, Timer } from "lucide-react";
import type { ReactNode } from "react";

import { PUZZLES_PER_RUN, type Stats } from "@/game/rules";
import { cn } from "@/lib/utils";

function Meter({ label, value, icon, bar }: { label: string; value: number; icon: ReactNode; bar: string }) {
  return (
    <div className="min-w-0 flex-1 sm:max-w-48">
      <div className="flex items-center justify-between gap-1 font-display text-xs font-bold">
        <span className="flex min-w-0 items-center gap-1 truncate">
          {icon}
          {label}
        </span>
        <span className="font-sans tabular-nums">{value}%</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="mt-1 h-2 overflow-hidden rounded-xs border border-ink bg-ink">
        <div className={cn("h-full transition-[width] duration-300", bar)} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function Hud({
  stats,
  run,
  notice,
  fullscreen,
  onFullscreen,
}: {
  stats: Stats;
  run: { name: string; solved: number; timeLeft: number } | null;
  notice: string;
  fullscreen: boolean;
  onFullscreen: () => void;
}) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
      <div className="pointer-events-auto flex items-center gap-3 border-b-2 border-ink bg-card/95 px-3 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <Meter label="Vida" value={stats.life} icon={<Heart className="size-3 shrink-0" />} bar="bg-life" />
        <Meter label="Estresse" value={stats.stress} icon={<Flame className="size-3 shrink-0" />} bar="bg-primary" />
        <span className="flex shrink-0 items-center gap-1 font-sans text-sm font-bold tabular-nums" aria-label={`Foco: ${stats.focus}`}>
          <Eye className="size-4 text-calm" />
          {stats.focus}
        </span>
        <span className="flex shrink-0 items-center gap-1 font-sans text-sm font-bold tabular-nums" aria-label={`Insights: ${stats.insights}`}>
          <Sparkles className="size-4 text-accent" />
          {stats.insights}
        </span>
        <button
          type="button"
          onClick={onFullscreen}
          aria-label={fullscreen ? "Sair da tela cheia" : "Tela cheia"}
          className="ml-auto grid size-10 shrink-0 place-items-center rounded-md hover:bg-muted focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
        >
          {fullscreen ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
        </button>
      </div>
      <div className="mx-auto mt-2 flex max-w-xl flex-col items-center gap-2 px-3 text-center">
        {run ? (
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-md border-2 border-ink bg-card/90 px-3 py-1 font-display text-sm font-bold">
            <span className="text-accent">{run.name}</span>
            <span className="flex items-center gap-1 font-sans tabular-nums">
              <Puzzle className="size-4" />
              {run.solved}/{PUZZLES_PER_RUN}
            </span>
            <span className={cn("flex items-center gap-1 font-sans tabular-nums", run.timeLeft <= 15 && "text-primary")}>
              <Timer className="size-4" />
              {Math.floor(run.timeLeft / 60)}:{String(run.timeLeft % 60).padStart(2, "0")}
            </span>
          </div>
        ) : null}
        {notice ? (
          <p role="status" className="rounded-md bg-ink/70 px-3 py-1 text-xs text-foreground sm:text-sm">
            {notice}
          </p>
        ) : null}
      </div>
    </div>
  );
}
