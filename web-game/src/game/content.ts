export type ScenarioStyle = "maze" | "forest" | "aisles" | "blocks" | "park";

export interface Scenario {
  name: string;
  intro: string;
  style: ScenarioStyle;
  tint: string | null;
}

export const SCENARIOS: readonly Scenario[] = [
  { name: "Labirinto do Escritório", intro: "Corredores que nunca terminam. As cobranças sabem o caminho.", style: "maze", tint: "rgba(70, 90, 170, 0.16)" },
  { name: "Floresta dos Gadgets", intro: "Notificações zumbem entre as árvores.", style: "forest", tint: null },
  { name: "Supermercado do Caos", intro: "Carrinhos apressados cruzam todos os corredores.", style: "aisles", tint: "rgba(255, 110, 60, 0.10)" },
  { name: "Cidade dos Engarrafamentos", intro: "Tudo corre, nada anda. Atravesse sem ser atropelado pela pressa.", style: "blocks", tint: "rgba(30, 30, 80, 0.26)" },
  { name: "Montanha-Russa da Vida Social", intro: "Convites, cobranças e expectativas vêm de todos os lados.", style: "park", tint: "rgba(255, 120, 190, 0.10)" },
];

export interface DialogueChoice {
  label: string;
  reply: string;
  next: string;
}
export interface DialogueStep {
  message: string;
  choices: DialogueChoice[];
}
export interface Archetype {
  name: string;
  role: string;
  /** Quantos cenários concluídos liberam este arquétipo. */
  unlockAt: number;
  steps: DialogueStep[];
  recovery: string;
}

export const ARCHETYPES: readonly Archetype[] = [
  {
    name: "O Cobrador",
    role: "limites e cobrança",
    unlockAt: 0,
    steps: [
      {
        message: "Você não precisa responder tudo agora. O que está pesando mais?",
        choices: [
          { label: "As expectativas dos outros", reply: "Eu sinto que todos esperam algo de mim.", next: "Você não é obrigado a carregar expectativas que não escolheu." },
          { label: "A minha própria cobrança", reply: "Sou eu quem não me deixa parar.", next: "Então comece por uma pequena permissão: descansar antes de quebrar." },
        ],
      },
      {
        message: "Escolher o que fica para depois também é uma decisão. Você consegue fazer isso agora?",
        choices: [
          { label: "Sim, vou escolher uma coisa", reply: "Sim. Uma coisa pode esperar.", next: "Isso já é um limite. E limites também protegem a sua vida." },
          { label: "Ainda não consigo", reply: "Ainda parece impossível.", next: "Tudo bem. Comece apenas reconhecendo que você precisa de ajuda." },
        ],
      },
    ],
    recovery: "Respire. Você ainda pode escolher o próximo passo.",
  },
  {
    name: "Eu Interior",
    role: "reflexão",
    unlockAt: 1,
    steps: [
      {
        message: "O silêncio também guarda respostas.",
        choices: [{ label: "Continuar", reply: "Vou escutar um pouco mais.", next: "Quando estiver pronto, a resposta vai encontrar espaço." }],
      },
    ],
    recovery: "Você encontrou um pouco de espaço dentro de si.",
  },
  {
    name: "O Coach",
    role: "performance",
    unlockAt: 3,
    steps: [
      {
        message: "Nem toda pausa é uma perda de tempo.",
        choices: [{ label: "Continuar", reply: "Vou tentar não transformar tudo em meta.", next: "Essa pode ser a sua primeira vitória." }],
      },
    ],
    recovery: "Você não precisa vencer todos os dias para continuar.",
  },
];

export const isArchetypeUnlocked = (a: Archetype, completedCount: number) => completedCount >= a.unlockAt;

export const ENDINGS = {
  harmony: { title: "Harmonia", text: "Neri aprendeu a ouvir os próprios limites. O Oásis é um lugar para voltar sempre." },
  neutral: { title: "Equilíbrio volátil", text: "A chama continua acesa, mas ainda oscila. Há mais para cuidar no próximo ciclo." },
  collapse: { title: "Colapso", text: "O corpo pediu a pausa que a agenda não deu. Recomeçar também é um caminho." },
} as const;

export type MinigameKind = "sequence" | "order" | "breath";
export const MINIGAMES: Record<MinigameKind, { title: string; hint: string }> = {
  sequence: { title: "Memória do ritmo", hint: "Observe a sequência de luzes e repita na mesma ordem." },
  order: { title: "Prioridades", hint: "Toque as tarefas em ordem, da 1 à 6. Uma coisa de cada vez." },
  breath: { title: "Respiração", hint: "Toque em Respirar quando o círculo estiver dentro da faixa verde. Três vezes." },
};
