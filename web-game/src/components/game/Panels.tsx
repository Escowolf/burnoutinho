import { Lock } from "lucide-react";
import { useState } from "react";

import { ARCHETYPES, ENDINGS, SCENARIOS, isArchetypeUnlocked, type Archetype } from "@/game/content";
import {
  REFLECTION_COST,
  UPGRADE_COST,
  canBuy,
  canReflect,
  needsRecovery,
  score,
  type CobradorChoice,
  type Ending,
  type ReflectionChoice,
  type Stats,
  type UpgradeKind,
} from "@/game/rules";
import { cn } from "@/lib/utils";

import { Overlay, PanelTitle, PixelButton } from "./ui";

export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <Overlay label="Burnoutinho">
      <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="mx-auto size-16" />
      <h1 className="mt-3 font-display text-4xl leading-none font-bold text-primary sm:text-5xl">Burnoutinho</h1>
      <p className="mt-1 font-display text-sm font-bold tracking-[0.18em] text-accent uppercase">A jornada de Neri</p>
      <p className="mx-auto mt-4 max-w-sm text-sm text-muted-foreground">
        Explore a Zona Calma, atravesse o portal e encare cinco cenários. Desvie das cobranças, colete fragmentos e
        resolva três puzzles antes que o tempo acabe.
      </p>
      <ul className="mx-auto mt-4 grid max-w-sm gap-1 text-left text-sm">
        <li>
          <b className="text-accent">Mover:</b> arraste o dedo na tela, ou use WASD / setas.
        </li>
        <li>
          <b className="text-accent">Interagir:</b> botão na parte de baixo, ou tecla E.
        </li>
        <li>
          <b className="text-accent">Foco:</b> desacelera as cobranças e alivia o estresse (tecla F).
        </li>
      </ul>
      <PixelButton className="mt-6 w-full" onClick={onStart}>
        Começar
      </PixelButton>
    </Overlay>
  );
}

export function UpgradesPanel({ stats, onBuy, onClose }: { stats: Stats; onBuy: (kind: UpgradeKind) => void; onClose: () => void }) {
  return (
    <Overlay label="Melhorias">
      <PanelTitle eyebrow="Santuário">Melhorias</PanelTitle>
      <p className="mt-2 text-sm text-muted-foreground">
        Use Insights para fortalecer o próximo ciclo. Você tem <b className="text-accent">{stats.insights}</b> insights.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <PixelButton hint={`${UPGRADE_COST.focus} insights · você tem ${stats.focus}`} disabled={!canBuy(stats, "focus")} onClick={() => onBuy("focus")}>
          Foco +1
        </PixelButton>
        <PixelButton hint={`${UPGRADE_COST.resilience} insights · você tem ${stats.resilience}`} disabled={!canBuy(stats, "resilience")} onClick={() => onBuy("resilience")}>
          Resiliência +1
        </PixelButton>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Resiliência reduz o dano de cada cobrança.</p>
      <PixelButton variant="ghost" className="mt-5 w-full" onClick={onClose}>
        Voltar à Zona Calma
      </PixelButton>
    </Overlay>
  );
}

interface ChatMessage {
  speaker: "archetype" | "player";
  text: string;
}

export function DialoguePanel({ stats, playerName, completedCount, onFinish, onClose }: { stats: Stats; playerName: string; completedCount: number; onFinish: (a: Archetype) => void; onClose: () => void }) {
  const [archetype, setArchetype] = useState<Archetype | null>(null);
  const [step, setStep] = useState(0);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const recovery = needsRecovery(stats);

  if (!archetype) {
    return (
      <Overlay label="Arquétipos">
        <PanelTitle eyebrow="Ponto de encontro">{recovery ? "Você precisa se recompor" : "Arquétipos"}</PanelTitle>
        <p className="mt-2 text-sm text-muted-foreground">
          {recovery ? "A vida zerou. O portal permanece fechado até você conversar com alguém." : "Converse com quem já faz parte da sua jornada."}
        </p>
        <div className="mt-5 grid gap-3">
          {ARCHETYPES.map((item) => {
            const unlocked = isArchetypeUnlocked(item, completedCount);
            return (
              <button
                key={item.name}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  setArchetype(item);
                  setStep(0);
                  setHistory([{ speaker: "archetype", text: item.steps[0]?.message ?? "" }]);
                }}
                className={cn(
                  "flex min-h-14 items-center justify-between gap-3 rounded-md border-2 border-ink bg-secondary px-4 py-2 text-left shadow-pixel transition focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
                  unlocked ? "hover:bg-muted" : "cursor-not-allowed opacity-50",
                )}
              >
                <span className="min-w-0">
                  <strong className="block font-display text-lg">{item.name}</strong>
                  <small className="block text-xs text-muted-foreground">
                    {unlocked ? item.role : `Conclua ${item.unlockAt} cenário${item.unlockAt > 1 ? "s" : ""} para liberar`}
                  </small>
                </span>
                {unlocked ? null : <Lock className="size-4 shrink-0" aria-hidden />}
              </button>
            );
          })}
        </div>
        <PixelButton variant="ghost" className="mt-5 w-full" onClick={onClose}>
          Voltar à Zona Calma
        </PixelButton>
      </Overlay>
    );
  }

  const current = archetype.steps[step];
  return (
    <Overlay label={`Conversa com ${archetype.name}`}>
      <PanelTitle eyebrow={archetype.role}>{archetype.name}</PanelTitle>
      <div className="mt-4 flex max-h-[42dvh] min-h-40 flex-col gap-2 overflow-y-auto text-left">
        {history.map((message, i) => (
          <div
            key={`${i}-${message.text}`}
            className={cn(
              "max-w-[85%] rounded-lg border-2 border-ink px-3 py-2 text-sm",
              message.speaker === "archetype" ? "self-start bg-secondary" : "self-end bg-primary text-primary-foreground",
            )}
          >
            <span className="block font-display text-xs font-bold opacity-75">{message.speaker === "archetype" ? archetype.name : playerName}</span>
            {message.text}
          </div>
        ))}
        {!current ? (
          <div className="max-w-[85%] self-start rounded-lg border-2 border-ink bg-secondary px-3 py-2 text-sm">
            <span className="block font-display text-xs font-bold opacity-75">{archetype.name}</span>
            {recovery ? archetype.recovery : "A conversa permanece com você."}
          </div>
        ) : null}
      </div>
      <div className="mt-4 grid gap-2">
        {current ? (
          current.choices.map((choice) => (
            <PixelButton
              key={choice.label}
              variant="accent"
              onClick={() => {
                const nextMessage = archetype.steps[step + 1]?.message;
                setHistory((h) => [
                  ...h,
                  { speaker: "player", text: choice.reply },
                  { speaker: "archetype", text: choice.next },
                  ...(nextMessage ? [{ speaker: "archetype" as const, text: nextMessage }] : []),
                ]);
                setStep(step + 1);
              }}
            >
              {choice.label}
            </PixelButton>
          ))
        ) : (
          <PixelButton onClick={() => onFinish(archetype)}>Encerrar conversa</PixelButton>
        )}
      </div>
    </Overlay>
  );
}

export function CobradorPanel({ onChoose }: { onChoose: (choice: CobradorChoice) => void }) {
  return (
    <Overlay label="O Cobrador">
      <PanelTitle eyebrow="Diálogo">O Cobrador apareceu no caminho</PanelTitle>
      <p className="mt-3 text-base">“Você vai mesmo parar agora? Todo mundo precisa de você.”</p>
      <p className="mt-2 text-sm text-muted-foreground">Cada resposta tem um preço e um efeito. Descubra o seu.</p>
      <div className="mt-5 grid gap-3">
        <PixelButton onClick={() => onChoose("accept")}>Aceitar meus limites</PixelButton>
        <PixelButton onClick={() => onChoose("avoid")}>Responder com ironia</PixelButton>
        <PixelButton onClick={() => onChoose("focus")}>Pedir um minuto</PixelButton>
      </div>
    </Overlay>
  );
}

export function ReflectionPanel({ stats, onChoose, onSkip }: { stats: Stats; onChoose: (choice: ReflectionChoice) => void; onSkip: () => void }) {
  return (
    <Overlay label="Reflexão">
      <PanelTitle eyebrow="Reflexão">Reflexão com o Eu Interior</PanelTitle>
      <p className="mt-2 text-sm text-muted-foreground">
        Você já encontrou {stats.fragments} fragmento(s) e tem <b className="text-accent">{stats.insights}</b> insights.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <PixelButton hint={`${REFLECTION_COST} insights · +2 resiliência`} disabled={!canReflect(stats)} onClick={() => onChoose("resilience")}>
          Resiliência
        </PixelButton>
        <PixelButton hint={`${REFLECTION_COST} insights · +2 foco, +15 vida`} disabled={!canReflect(stats)} onClick={() => onChoose("clarity")}>
          Clareza mental
        </PixelButton>
      </div>
      <PixelButton variant="ghost" className="mt-4 w-full" onClick={onSkip}>
        Seguir sem melhoria
      </PixelButton>
    </Overlay>
  );
}

export function OutcomePanel({ completedCount, onContinue }: { completedCount: number; onContinue: () => void }) {
  const all = completedCount >= SCENARIOS.length;
  return (
    <Overlay label="Desfecho">
      <PanelTitle eyebrow="Desfecho">{all ? "Oásis da Vida Tranquila" : "Próximo fragmento da jornada"}</PanelTitle>
      <p className="mt-3 text-sm text-muted-foreground">
        {all
          ? "Todos os cenários foram purificados. O ambiente final está aberto."
          : `Cenários concluídos: ${completedCount}/${SCENARIOS.length}. O Oásis será desbloqueado quando todos forem purificados.`}
      </p>
      <PixelButton variant="accent" className="mt-5 w-full" onClick={onContinue}>
        {all ? "Entrar no Oásis e ver desfecho" : "Voltar à Zona Calma"}
      </PixelButton>
    </Overlay>
  );
}

export function EndingPanel({ ending, stats, onRestart }: { ending: Ending; stats: Stats; onRestart: () => void }) {
  const info = ENDINGS[ending];
  return (
    <Overlay label={info.title}>
      <PanelTitle eyebrow={`Fim do ciclo ${stats.cycle}`}>{info.title}</PanelTitle>
      <p className="mt-3 text-sm text-muted-foreground">{info.text}</p>
      <p className="mt-4 font-display text-lg">
        Score da jornada: <strong className="text-accent">{Math.round(score(stats))}</strong>
      </p>
      <PixelButton variant="accent" className="mt-5 w-full" onClick={onRestart}>
        Iniciar novo ciclo
      </PixelButton>
    </Overlay>
  );
}
