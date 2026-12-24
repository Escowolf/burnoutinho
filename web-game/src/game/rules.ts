// Regras do Burnoutinho: tudo que o jogo permite, cobra ou calcula.
export interface Stats {
  life: number;
  stress: number;
  focus: number;
  insights: number;
  fragments: number;
  resilience: number;
  cycle: number;
}

export const INITIAL_STATS: Stats = {
  life: 100,
  stress: 18,
  focus: 2,
  insights: 0,
  fragments: 0,
  resilience: 0,
  cycle: 1,
};

export const RUN_TIME_LIMIT = 90;
export const PUZZLES_PER_RUN = 3;
export const UPGRADE_COST = { focus: 12, resilience: 16 } as const;
export const REFLECTION_COST = 10;
export const HARMONY_SCORE = 88;

export type UpgradeKind = keyof typeof UPGRADE_COST;
export type CobradorChoice = "accept" | "avoid" | "focus";
export type ReflectionChoice = "resilience" | "clarity";
export type Ending = "harmony" | "neutral" | "collapse";

export const clamp = (value: number) => Math.max(0, Math.min(100, value));

/** Cada ponto de resiliência amortece o impacto de uma cobrança. */
export const hitDamage = (resilience: number) => Math.max(4, 14 - resilience * 2);

export const applyHit = (s: Stats): Stats => ({
  ...s,
  life: clamp(s.life - hitDamage(s.resilience)),
  stress: clamp(s.stress + 15),
});

export const applyFragment = (s: Stats): Stats => ({
  ...s,
  insights: s.insights + 12,
  fragments: s.fragments + 1,
});

export const applyPuzzleSolved = (s: Stats): Stats => ({ ...s, insights: s.insights + 6 });
export const applyPuzzleMistake = (s: Stats): Stats => ({ ...s, stress: clamp(s.stress + 5) });
export const applyRunCleared = (s: Stats): Stats => ({ ...s, stress: clamp(s.stress - 8) });
export const applyTimeout = (s: Stats): Stats => ({
  ...s,
  life: clamp(s.life - 10),
  stress: clamp(s.stress + 12),
});
/** Estresse no máximo: a run termina e Neri volta para respirar. */
export const applyOverload = (s: Stats): Stats => ({ ...s, life: clamp(s.life - 10), stress: 70 });

export const canUseFocus = (s: Stats) => s.focus > 0;
export const applyFocus = (s: Stats): Stats =>
  canUseFocus(s) ? { ...s, stress: clamp(s.stress - 22), focus: s.focus - 1 } : s;

export const canBuy = (s: Stats, kind: UpgradeKind) => s.insights >= UPGRADE_COST[kind];
export const buyUpgrade = (s: Stats, kind: UpgradeKind): Stats => {
  if (!canBuy(s, kind)) return s;
  const next = { ...s, insights: s.insights - UPGRADE_COST[kind] };
  if (kind === "focus") next.focus += 1;
  else next.resilience += 1;
  return next;
};

export const applyCobrador = (s: Stats, choice: CobradorChoice): Stats => {
  if (choice === "accept") return { ...s, stress: clamp(s.stress - 16), resilience: s.resilience + 1 };
  if (choice === "avoid") return { ...s, stress: clamp(s.stress + 14), insights: s.insights + 16 };
  return { ...s, stress: clamp(s.stress - 8), focus: s.focus + 1, resilience: s.resilience + 1 };
};

export const canReflect = (s: Stats) => s.insights >= REFLECTION_COST;
export const applyReflection = (s: Stats, choice: ReflectionChoice): Stats => {
  if (!canReflect(s)) return s;
  const next = { ...s, insights: s.insights - REFLECTION_COST };
  if (choice === "resilience") next.resilience += 2;
  else {
    next.focus += 2;
    next.life = clamp(next.life + 15);
  }
  return next;
};

export const needsRecovery = (s: Stats) => s.life <= 0;
/** Conversar com um arquétipo alivia; com a vida zerada, recompõe o mínimo para voltar. */
export const applyConversation = (s: Stats): Stats =>
  needsRecovery(s)
    ? { ...s, life: 20, stress: clamp(s.stress - 8) }
    : { ...s, stress: clamp(s.stress - 8) };

export const isRunLost = (s: Stats) => s.life <= 0 || s.stress >= 100;

export const score = (s: Stats) =>
  s.life * 0.25 + (100 - s.stress) * 0.45 + s.insights * 2 + s.resilience * 8 + s.fragments * 8;

export const resolveEnding = (s: Stats): Ending =>
  s.life <= 0 || s.stress >= 100 ? "collapse" : score(s) >= HARMONY_SCORE ? "harmony" : "neutral";

/** O portal sorteia um cenário ainda não concluído; com todos concluídos, qualquer um. */
export const pickScenario = (completed: readonly number[], total: number, random: () => number) => {
  const open: number[] = [];
  for (let i = 0; i < total; i++) if (!completed.includes(i)) open.push(i);
  const pool = open.length > 0 ? open : Array.from({ length: total }, (_, i) => i);
  return pool[Math.floor(random() * pool.length)] ?? 0;
};
