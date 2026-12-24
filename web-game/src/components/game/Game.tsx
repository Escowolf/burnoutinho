import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { SCENARIOS, type Archetype, type MinigameKind } from "@/game/content";
import { Engine } from "@/game/engine";
import { buildHub, buildRun, type Poi } from "@/game/maps";
import {
  INITIAL_STATS,
  PUZZLES_PER_RUN,
  RUN_TIME_LIMIT,
  applyCobrador,
  applyConversation,
  applyFocus,
  applyFragment,
  applyHit,
  applyOverload,
  applyPuzzleMistake,
  applyPuzzleSolved,
  applyReflection,
  applyRunCleared,
  applyTimeout,
  buyUpgrade,
  canUseFocus,
  isRunLost,
  needsRecovery,
  pickScenario,
  resolveEnding,
  type Ending,
  type Stats,
} from "@/game/rules";

import { Hud } from "./Hud";
import { CharacterPanel, DEFAULT_CHARACTER, PALETTES, type Character } from "./CharacterPanel";
import { Minigame } from "./Minigames";
import { CobradorPanel, DialoguePanel, EndingPanel, OutcomePanel, ReflectionPanel, TitleScreen, UpgradesPanel } from "./Panels";
import { PixelButton } from "./ui";

type Screen = "title" | "customize" | "hub" | "run" | "cobrador" | "reflection" | "outcome" | "ending";
type Panel = null | "dialogue" | "upgrades";

const ACTION_LABEL: Record<Poi["kind"], string> = {
  meeting: "Conversar",
  sanctuary: "Ver melhorias",
  portal: "Entrar no portal",
  totem: "Resolver puzzle",
  exit: "Concluir jornada",
};

export function Game() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const hub = useMemo(() => buildHub(), []);

  const [screen, setScreen] = useState<Screen>("title");
  const [panel, setPanel] = useState<Panel>(null);
  const [stats, setStats] = useState<Stats>(INITIAL_STATS);
  const [completed, setCompleted] = useState<number[]>([]);
  const [scenario, setScenario] = useState(0);
  const [solved, setSolved] = useState(0);
  const [timeLeft, setTimeLeft] = useState(RUN_TIME_LIMIT);
  const [near, setNear] = useState<Poi | null>(null);
  const [kinds, setKinds] = useState<Record<string, MinigameKind>>({});
  const [minigame, setMinigame] = useState<{ id: string; kind: MinigameKind } | null>(null);
  const [notice, setNotice] = useState("");
  const [ending, setEnding] = useState<Ending | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [started, setStarted] = useState(false);
  const [character, setCharacter] = useState<Character>(() => {
    if (typeof window === "undefined") return DEFAULT_CHARACTER;
    try {
      const saved = JSON.parse(localStorage.getItem("burnoutinho-character") ?? "null") as Partial<Character> | null;
      if (saved && typeof saved.name === "string" && typeof saved.hue === "number" && PALETTES.some((p) => p.hue === saved.hue)) {
        return { name: saved.name.slice(0, 18), hue: saved.hue };
      }
    } catch { /* Use defaults when saved data is invalid. */ }
    return DEFAULT_CHARACTER;
  });

  useEffect(() => {
    localStorage.setItem("burnoutinho-character", JSON.stringify(character));
    engineRef.current?.setPlayerAppearance(character.name, character.hue);
  }, [character]);

  const goHub = useCallback(
    (message: string) => {
      engineRef.current?.loadMap(hub);
      setScreen("hub");
      setPanel(null);
      setMinigame(null);
      setNear(null);
      setNotice(message);
    },
    [hub],
  );

  const enterRun = () => {
    if (needsRecovery(stats)) {
      setPanel("dialogue");
      setNotice("Sua vida chegou a zero. Converse com um arquétipo para se recompor.");
      return;
    }
    const index = pickScenario(completed, SCENARIOS.length, Math.random);
    const chosen = SCENARIOS[index];
    if (!chosen) return;
    const map = buildRun(chosen.style, chosen.tint, Math.floor(Math.random() * 2 ** 31));
    const order: MinigameKind[] = ["sequence", "order", "breath"];
    order.sort(() => Math.random() - 0.5);
    const assigned: Record<string, MinigameKind> = {};
    map.pois.filter((p) => p.kind === "totem").forEach((p, i) => {
      assigned[p.id] = order[i % order.length] ?? "order";
    });
    engineRef.current?.loadMap(map);
    setKinds(assigned);
    setScenario(index);
    setSolved(0);
    setTimeLeft(RUN_TIME_LIMIT);
    setNear(null);
    setScreen("run");
    setNotice(chosen.intro);
  };

  const finishRun = () => {
    setStats(applyRunCleared);
    setCompleted((list) => (list.includes(scenario) ? list : [...list, scenario]));
    setNear(null);
    setScreen("cobrador");
  };

  const act = () => {
    if (!near || panel || minigame) return;
    if (screen === "hub") {
      if (near.kind === "meeting") setPanel("dialogue");
      else if (near.kind === "sanctuary") setPanel("upgrades");
      else if (near.kind === "portal") enterRun();
    } else if (screen === "run") {
      if (near.kind === "totem") setMinigame({ id: near.id, kind: kinds[near.id] ?? "order" });
      else if (near.kind === "exit") finishRun();
    }
  };

  const useFocusPower = () => {
    if (screen !== "run" || minigame || !canUseFocus(stats)) return;
    setStats(applyFocus);
    engineRef.current?.slowEnemies(5);
    setNotice("Foco ativado: o tempo desacelerou.");
  };

  const solvePuzzle = () => {
    if (!minigame) return;
    engineRef.current?.markSolved(minigame.id);
    setStats(applyPuzzleSolved);
    setMinigame(null);
    setNear(null);
    const total = solved + 1;
    setSolved(total);
    if (total >= PUZZLES_PER_RUN) {
      engineRef.current?.openExit();
      setNotice("Todos os puzzles resolvidos! Encontre a saída.");
    } else setNotice(`Puzzle resolvido. Faltam ${PUZZLES_PER_RUN - total}.`);
  };

  // O motor chama sempre a versão mais recente destas ações.
  const handlers = useRef({ act, useFocusPower });
  handlers.current = { act, useFocusPower };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const engine = new Engine(canvas, {
      onNear: setNear,
      onFragment: () => {
        setStats(applyFragment);
        setNotice("Fragmento encontrado! +12 insights.");
      },
      onHit: () => {
        setStats(applyHit);
        setNotice("Uma cobrança te alcançou. O estresse subiu.");
      },
      onAction: () => handlers.current.act(),
      onFocus: () => handlers.current.useFocusPower(),
    });
    engine.loadMap(hub);
    engine.setPlayerAppearance(character.name, character.hue);
    engineRef.current = engine;
    if (import.meta.env.DEV) (window as unknown as { __burnoutinho?: Engine }).__burnoutinho = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [hub]);

  useEffect(() => {
    const playing = (screen === "hub" || screen === "run") && !panel && !minigame;
    engineRef.current?.setPaused(!playing);
  }, [screen, panel, minigame]);

  useEffect(() => {
    if (screen !== "run") return undefined;
    const timer = window.setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearInterval(timer);
  }, [screen]);

  useEffect(() => {
    if (screen !== "run") return;
    if (stats.life <= 0) goHub("Sua vida chegou a zero. Converse com um arquétipo no ponto de encontro para se recompor.");
    else if (isRunLost(stats)) {
      setStats(applyOverload);
      goHub("O estresse transbordou. Você voltou para a Zona Calma para respirar.");
    } else if (timeLeft <= 0) {
      setStats(applyTimeout);
      goHub("O tempo acabou. Você voltou para a Zona Calma para respirar e tentar novamente.");
    }
  }, [screen, stats, timeLeft, goHub]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement !== null);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen?.();
  };

  const finishDialogue = (archetype: Archetype) => {
    const recovering = needsRecovery(stats);
    setStats(applyConversation);
    setPanel(null);
    setNotice(recovering ? `Você conversou com ${archetype.name} e recuperou o suficiente para tentar novamente.` : `Você conversou com ${archetype.name}. O estresse diminuiu.`);
  };

  const restart = () => {
    setStats({ ...INITIAL_STATS, cycle: stats.cycle + 1 });
    setCompleted([]);
    setEnding(null);
    goHub("A Zona Calma está pronta para um novo ciclo.");
  };

  const playing = (screen === "hub" || screen === "run") && !panel && !minigame;
  const scenarioName = SCENARIOS[scenario]?.name ?? "";

  return (
    <div ref={rootRef} className="fixed inset-0 overflow-hidden bg-background select-none">
      <canvas ref={canvasRef} aria-label="Mapa do jogo" className="absolute inset-0 size-full touch-none" />

      {screen !== "title" ? (
        <Hud
          stats={stats}
          run={screen === "run" ? { name: scenarioName, solved, timeLeft: Math.max(0, timeLeft) } : null}
          notice={playing ? notice : ""}
          fullscreen={fullscreen}
          onFullscreen={toggleFullscreen}
        />
      ) : null}

      {playing ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-center gap-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {near ? (
            <PixelButton variant="accent" className="pointer-events-auto min-h-14 min-w-52" onClick={act}>
              {ACTION_LABEL[near.kind]}
            </PixelButton>
          ) : null}
          {screen === "run" ? (
            <PixelButton variant="ghost" className="pointer-events-auto absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] min-h-14" disabled={!canUseFocus(stats)} onClick={useFocusPower}>
              Foco <span className="font-sans tabular-nums">({stats.focus})</span>
            </PixelButton>
          ) : null}
        </div>
      ) : null}

      {screen === "hub" && !panel ? (
        <PixelButton variant="ghost" className="absolute right-4 top-24 z-20 text-sm" onClick={() => setScreen("customize")}>
          Personalizar
        </PixelButton>
      ) : null}

      {screen === "title" ? <TitleScreen onStart={() => setScreen("customize")} /> : null}
      {screen === "customize" ? (
        <CharacterPanel
          character={character}
          onChange={setCharacter}
          onClose={started ? () => setScreen("hub") : undefined}
          onPlay={started ? undefined : () => {
            setStarted(true);
            goHub("Esta é a Zona Calma. Visite o ponto de encontro, o santuário ou o portal.");
          }}
        />
      ) : null}
      {panel === "upgrades" ? <UpgradesPanel stats={stats} onBuy={(kind) => setStats((s) => buyUpgrade(s, kind))} onClose={() => setPanel(null)} /> : null}
      {panel === "dialogue" ? <DialoguePanel stats={stats} playerName={character.name.trim() || "Neri"} completedCount={completed.length} onFinish={finishDialogue} onClose={() => setPanel(null)} /> : null}
      {minigame ? (
        <Minigame
          key={minigame.id}
          kind={minigame.kind}
          onSolve={solvePuzzle}
          onMistake={() => setStats(applyPuzzleMistake)}
          onClose={() => setMinigame(null)}
        />
      ) : null}
      {screen === "cobrador" ? (
        <CobradorPanel
          onChoose={(choice) => {
            setStats((s) => applyCobrador(s, choice));
            setScreen("reflection");
          }}
        />
      ) : null}
      {screen === "reflection" ? (
        <ReflectionPanel
          stats={stats}
          onChoose={(choice) => {
            setStats((s) => applyReflection(s, choice));
            setScreen("outcome");
          }}
          onSkip={() => setScreen("outcome")}
        />
      ) : null}
      {screen === "outcome" ? (
        <OutcomePanel
          completedCount={completed.length}
          onContinue={() => {
            if (completed.length >= SCENARIOS.length) {
              setEnding(resolveEnding(stats));
              setScreen("ending");
            } else goHub("De volta à Zona Calma. O portal espera pela próxima jornada.");
          }}
        />
      ) : null}
      {screen === "ending" && ending ? <EndingPanel ending={ending} stats={stats} onRestart={restart} /> : null}
    </div>
  );
}
