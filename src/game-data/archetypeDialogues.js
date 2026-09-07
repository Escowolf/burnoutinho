// Conteúdo narrativo dos arquétipos. Cada etapa pode oferecer respostas diferentes.
const archetypeDialogues = {
  'O Cobrador': {
    role: 'limites e cobrança', unlocked: true,
    steps: [
      { message: 'Você não precisa responder tudo agora. O que está pesando mais?', choices: [
        { label: 'As expectativas dos outros', reply: 'Eu sinto que todos esperam algo de mim.', next: 'Você não é obrigado a carregar expectativas que não escolheu.' },
        { label: 'A minha própria cobrança', reply: 'Sou eu quem não me deixa parar.', next: 'Então comece por uma pequena permissão: descansar antes de quebrar.' },
      ] },
      { message: 'Escolher o que fica para depois também é uma decisão. Você consegue fazer isso agora?', choices: [
        { label: 'Sim, vou escolher uma coisa', reply: 'Sim. Uma coisa pode esperar.', next: 'Isso já é um limite. E limites também protegem a sua vida.' },
        { label: 'Ainda não consigo', reply: 'Ainda parece impossível.', next: 'Tudo bem. Comece apenas reconhecendo que você precisa de ajuda.' },
      ] },
    ],
    recovery: 'Respire. Você ainda pode escolher o próximo passo.',
  },
  'Eu Interior': { role: 'reflexão', unlocked: false, steps: [{ message: 'O silêncio também guarda respostas.', choices: [{ label: 'Continuar', reply: 'Vou escutar um pouco mais.', next: 'Quando estiver pronto, a resposta vai encontrar espaço.' }] }], recovery: 'Você encontrou um pouco de espaço dentro de si.' },
  'O Coach': { role: 'performance', unlocked: false, steps: [{ message: 'Nem toda pausa é uma perda de tempo.', choices: [{ label: 'Continuar', reply: 'Vou tentar não transformar tudo em meta.', next: 'Essa pode ser a sua primeira vitória.' }] }], recovery: 'Você não precisa vencer todos os dias para continuar.' },
};

export const archetypes = Object.entries(archetypeDialogues).map(([name, dialogue]) => ({ name, ...dialogue }));
export default archetypeDialogues;
