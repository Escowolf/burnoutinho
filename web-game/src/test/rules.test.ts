import { describe, expect, it } from "vitest";

import {
  INITIAL_STATS,
  applyCobrador,
  applyConversation,
  applyFocus,
  applyHit,
  applyTimeout,
  buyUpgrade,
  pickScenario,
  resolveEnding,
  score,
} from "@/game/rules";

describe("regras do Burnoutinho", () => {
  it("melhorias custam 12 (foco) e 16 (resiliência) insights", () => {
    const rich = { ...INITIAL_STATS, insights: 16 };
    expect(buyUpgrade(rich, "focus")).toMatchObject({ insights: 4, focus: 3 });
    expect(buyUpgrade(rich, "resilience")).toMatchObject({ insights: 0, resilience: 1 });
    expect(buyUpgrade({ ...INITIAL_STATS, insights: 11 }, "focus")).toMatchObject({ insights: 11, focus: 2 });
  });

  it("uma cobrança tira 14 de vida e soma 15 de estresse; resiliência amortece", () => {
    expect(applyHit(INITIAL_STATS)).toMatchObject({ life: 86, stress: 33 });
    expect(applyHit({ ...INITIAL_STATS, resilience: 2 })).toMatchObject({ life: 90 });
  });

  it("usar foco gasta 1 foco e reduz 22 de estresse", () => {
    expect(applyFocus({ ...INITIAL_STATS, stress: 50 })).toMatchObject({ stress: 28, focus: 1 });
    expect(applyFocus({ ...INITIAL_STATS, focus: 0, stress: 50 })).toMatchObject({ stress: 50, focus: 0 });
  });

  it("tempo esgotado tira 10 de vida e soma 12 de estresse", () => {
    expect(applyTimeout(INITIAL_STATS)).toMatchObject({ life: 90, stress: 30 });
  });

  it("respostas ao Cobrador mudam estresse, resiliência, foco e insights", () => {
    const s = { ...INITIAL_STATS, stress: 40 };
    expect(applyCobrador(s, "accept")).toMatchObject({ stress: 24, resilience: 1 });
    expect(applyCobrador(s, "avoid")).toMatchObject({ stress: 54, insights: 16 });
    expect(applyCobrador(s, "focus")).toMatchObject({ stress: 32, focus: 3, resilience: 1 });
  });

  it("com a vida zerada, conversar devolve 20 de vida", () => {
    expect(applyConversation({ ...INITIAL_STATS, life: 0, stress: 60 })).toMatchObject({ life: 20, stress: 52 });
  });

  it("desfecho: colapso, harmonia a partir de 88 pontos, senão equilíbrio volátil", () => {
    expect(resolveEnding({ ...INITIAL_STATS, life: 0 })).toBe("collapse");
    expect(resolveEnding({ ...INITIAL_STATS, stress: 100 })).toBe("collapse");
    const low = { ...INITIAL_STATS, life: 100, stress: 18 };
    expect(score(low)).toBeCloseTo(61.9);
    expect(resolveEnding(low)).toBe("neutral");
    expect(resolveEnding({ ...low, insights: 14 })).toBe("harmony");
  });

  it("o portal sorteia apenas cenários ainda não concluídos", () => {
    expect(pickScenario([0, 1, 3, 4], 5, () => 0.99)).toBe(2);
  });
});
