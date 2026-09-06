import React, { useEffect, useMemo, useRef, useState } from 'react';
import styles from './GameContainer.module.css';
import scenarios from '../game-data/scenarios.json';

const phases = ['Zona Calma', 'Run', 'Diálogo', 'Reflexão', 'Desfecho'];
const initial = { life: 100, stress: 18, focus: 2, insights: 0, fragments: 0, resilience: 0, cycle: 1 };
const archetypes = [
  { name: 'O Cobrador', role: 'limites e cobrança', unlocked: true, text: 'Você não precisa responder tudo agora. Escolher o que fica para depois também é uma decisão.' },
  { name: 'Eu Interior', role: 'reflexão', unlocked: false, text: 'Colete mais fragmentos para desbloquear esta conversa.' },
  { name: 'O Coach', role: 'performance', unlocked: false, text: 'Este arquétipo será desbloqueado em um próximo ciclo.' },
];
const clamp = (value) => Math.max(0, Math.min(100, value));

function WebSimulation() {
  const ref = useRef(null);
  const keysRef = useRef(new Set());
  const joystickRef = useRef({ dx: 0, dy: 0 });
  const [phase, setPhase] = useState(0);
  const [state, setState] = useState(initial);
  const [scenario, setScenario] = useState(0);
  const [completedScenarios, setCompletedScenarios] = useState([]);
  const [hub, setHub] = useState('main');
  const [position, setPosition] = useState({ x: 50, y: 68 });
  const [objective, setObjective] = useState(0);
  const [archetype, setArchetype] = useState(null);
  const [notice, setNotice] = useState('A Zona Calma é sua base. Prepare-se, converse ou melhore suas habilidades.');
  const [ending, setEnding] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [joystick, setJoystick] = useState({ active: false, x: 0, y: 0, dx: 0, dy: 0 });
  const update = (changes) => setState((current) => ({ ...current, ...changes }));
  const score = useMemo(() => state.life * .25 + (100 - state.stress) * .45 + state.insights * 2 + state.resilience * 8 + state.fragments * 8, [state]);

  useEffect(() => { const onChange = () => setIsFullscreen(document.fullscreenElement === ref.current); document.addEventListener('fullscreenchange', onChange); return () => document.removeEventListener('fullscreenchange', onChange); }, []);
  useEffect(() => {
    const controlledKeys = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright']);
    const onKeyDown = (event) => { const key = event.key.toLowerCase(); if (controlledKeys.has(key)) { event.preventDefault(); keysRef.current.add(key); } };
    const onKeyUp = (event) => keysRef.current.delete(event.key.toLowerCase());
    const releaseKeys = () => keysRef.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', releaseKeys);
    let frame;
    let previous = performance.now();
    const tick = (now) => {
      const elapsed = Math.min((now - previous) / 16.67, 2);
      previous = now;
      const keys = keysRef.current;
      const keyboardX = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
      const keyboardY = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
      const inputX = keyboardX || joystickRef.current.dx;
      const inputY = keyboardY || joystickRef.current.dy;
      if (inputX || inputY) {
        const length = Math.max(1, Math.hypot(inputX, inputY));
        setPosition((current) => ({ x: Math.max(3, Math.min(97, current.x + inputX / length * .65 * elapsed)), y: Math.max(6, Math.min(94, current.y + inputY / length * .65 * elapsed)) }));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('blur', releaseKeys); };
  }, []);
  const button = (label, onClick, hint, disabled = false) => <button onClick={onClick} disabled={disabled}>{label}<small>{hint}</small></button>;
  const upgrade = (kind) => { const cost = kind === 'focus' ? 12 : 16; if (state.insights < cost) return; update({ insights: state.insights - cost, focus: kind === 'focus' ? state.focus + 1 : state.focus, resilience: kind === 'resilience' ? state.resilience + 1 : state.resilience }); setNotice('Melhoria aplicada. A vantagem acompanha este ciclo.'); };
  const runAction = (kind) => { if (kind === 'focus' && state.focus > 0) { update({ stress: clamp(state.stress - 22), focus: state.focus - 1 }); setNotice('Foco ativado: o tempo desacelerou.'); return; } const effects = kind === 'collect' ? { life: clamp(state.life - 5), stress: clamp(state.stress + 7), insights: state.insights + 12, fragments: state.fragments + 1 } : kind === 'dodge' ? { stress: clamp(state.stress + 3), insights: state.insights + 6 } : { life: clamp(state.life - 14), stress: clamp(state.stress + 15), insights: state.insights + 9 }; update(effects); setNotice(kind === 'collect' ? 'Fragmento encontrado!' : kind === 'dodge' ? 'Boa esquiva.' : 'Você enfrentou a horda, mas o estresse subiu.'); };
  const nextDialogue = (kind) => { update(kind === 'accept' ? { stress: clamp(state.stress - 16), resilience: state.resilience + 1 } : kind === 'avoid' ? { stress: clamp(state.stress + 14), insights: state.insights + 16 } : { stress: clamp(state.stress - 8), focus: state.focus + 1, resilience: state.resilience + 1 }); setPhase(3); setNotice('Sua resposta alterou a chama interna.'); };
  const resolve = () => setEnding(state.life <= 0 || state.stress >= 100 ? 'collapse' : score >= 88 ? 'harmony' : 'neutral');
  const restart = () => { setState({ ...initial, cycle: state.cycle + 1 }); setPhase(0); setHub('main'); setEnding(null); setObjective(0); setPosition({ x: 50, y: 68 }); setScenario((scenario + 1) % scenarios.length); setNotice('A Zona Calma está pronta para um novo ciclo.'); };
  const enterRun = () => { setScenario(Math.floor(Math.random() * scenarios.length)); setObjective(0); setPosition({ x: 12, y: 72 }); setPhase(1); setNotice('O portal escolheu uma run aleatória. Colete recursos, desvie e use o Foco.'); };
  const finishPuzzleSet = () => {
    setCompletedScenarios((current) => current.includes(scenario) ? current : [...current, scenario]);
    setPhase(2);
    setNotice(`Puzzles de ${scenarios[scenario]} resolvidos. ${Math.min(completedScenarios.length + (completedScenarios.includes(scenario) ? 0 : 1), scenarios.length)}/${scenarios.length} cenários concluídos.`);
  };
  const startJoystick = (event) => {
    if (event.pointerType === 'mouse' || event.target.closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    const next = { active: true, x: event.clientX - rect.left, y: event.clientY - rect.top, dx: 0, dy: 0 };
    joystickRef.current = { dx: 0, dy: 0 };
    setJoystick(next);
  };
  const dragJoystick = (event) => {
    if (!joystick.active) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - joystick.x;
    const dy = event.clientY - rect.top - joystick.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const reach = Math.min(38, distance);
    const direction = { dx: dx / distance, dy: dy / distance };
    joystickRef.current = direction;
    setJoystick((current) => ({ ...current, dx: direction.dx * reach, dy: direction.dy * reach }));
  };
  const stopJoystick = () => { joystickRef.current = { dx: 0, dy: 0 }; setJoystick((current) => ({ ...current, active: false, dx: 0, dy: 0 })); };
  const toggleFullscreen = () => (!document.fullscreenElement ? ref.current?.requestFullscreen?.() : document.exitFullscreen?.());
  const distanceTo = (point) => Math.hypot(position.x - point.x, position.y - point.y);
  const nearArchetypes = distanceTo({ x: 22, y: 30 }) < 16;
  const nearUpgrades = distanceTo({ x: 76, y: 32 }) < 16;
  const nearExit = distanceTo({ x: 50, y: 78 }) < 18;
  const joystickVisual = joystick.active && <div className={styles.joystick} style={{ left: joystick.x, top: joystick.y }}><i style={{ transform: `translate(${joystick.dx}px, ${joystick.dy}px)` }} /></div>;
  const calm = hub === 'main' && <><h3>Zona Calma</h3><p>Aproxime-se de um ponto para abrir a interação na parte inferior.</p><div className={styles.world} onPointerDown={startJoystick} onPointerMove={dragJoystick} onPointerUp={stopJoystick} onPointerCancel={stopJoystick}><div className={styles.worldLabel}>ZONA CALMA</div><button className={styles.worldPoint} style={{ left: '22%', top: '30%' }} onClick={() => nearArchetypes && setHub('dialogue')}>◉<small>Arquétipos</small></button><button className={styles.worldPoint} style={{ left: '76%', top: '32%' }} onClick={() => nearUpgrades && setHub('upgrades')}>✦<small>Melhorias</small></button><button className={styles.worldExit} onClick={() => nearExit && enterRun}>PORTAL<br /><small>run aleatória</small></button><div className={styles.playerToken} style={{ left: `${position.x}%`, top: `${position.y}%` }}>●</div>{joystickVisual}</div><div className={styles.controlHint}>WASD / SETAS <span>ou arraste na cena</span></div><div className={styles.hubActions}>{nearUpgrades && <button onClick={() => setHub('upgrades')}>✦ Melhorias<small>ouça o que precisa ser fortalecido</small></button>}{nearArchetypes && <button onClick={() => setHub('dialogue')}>◌ Arquétipos<small>encontre um arquétipo disponível</small></button>}{nearExit && <button onClick={enterRun}>◉ Entrar no portal<small>escolher uma run aleatória</small></button>}</div></>;
  const upgrades = hub === 'upgrades' && <><h3>Melhorias</h3><p>Use Insights para fortalecer o próximo ciclo.</p><div className={styles.options}>{button('Foco +1', () => upgrade('focus'), '12 Insights', state.insights < 12)}{button('Resiliência +1', () => upgrade('resilience'), '16 Insights', state.insights < 16)}</div><button className={styles.backButton} onClick={() => setHub('main')}>← Voltar à Zona Calma</button></>;
  const dialogue = hub === 'dialogue' && <><h3>Arquétipos</h3><p>Converse com quem já faz parte da sua jornada.</p><div className={styles.archetypes}>{archetypes.map((item) => <button key={item.name} disabled={!item.unlocked} className={item.unlocked ? styles.archetype : styles.lockedArchetype} onClick={() => setArchetype(item)}><strong>{item.unlocked ? '◉' : '▣'} {item.name}</strong><small>{item.role}</small></button>)}</div>{archetype && <div className={styles.dialogueBox}><strong>{archetype.name}</strong><p>{archetype.text}</p><button onClick={() => { setNotice(`Você conversou com ${archetype.name}.`); setArchetype(null); setHub('main'); }}>Encerrar conversa</button></div>}<button className={styles.backButton} onClick={() => setHub('main')}>← Voltar à Zona Calma</button></>;
  const content = phase === 0 ? <>{calm}{upgrades}{dialogue}</> : phase === 1 ? <><h3>{scenarios[scenario]}</h3><p>Resolva os três puzzles espalhados pelo cenário para purificar este fragmento da jornada.</p><div className={styles.world} onPointerDown={startJoystick} onPointerMove={dragJoystick} onPointerUp={stopJoystick} onPointerCancel={stopJoystick}><div className={styles.worldLabel}>PUZZLES {objective}/3</div><button className={styles.worldPoint} style={{ left: `${25 + objective * 23}%`, top: `${34 + (objective % 2) * 22}%` }} onClick={() => { setObjective(Math.min(3, objective + 1)); runAction(objective === 1 ? 'collect' : objective === 2 ? 'dodge' : 'focus'); }}>!<small>Resolver puzzle</small></button><div className={styles.playerToken} style={{ left: `${position.x}%`, top: `${position.y}%` }}>●</div>{joystickVisual}</div><div className={styles.controlHint}>WASD / SETAS <span>ou arraste na cena</span></div>{objective >= 3 && <button className={styles.restart} onClick={finishPuzzleSet}>Concluir puzzles →</button>}</> : phase === 2 ? <><h3>O Cobrador apareceu no caminho</h3><p>“Você vai mesmo parar agora? Todo mundo precisa de você.”</p><p>O estresse pode proteger Neri em alguns momentos — descubra o preço e o efeito de cada resposta.</p><div className={styles.options}>{button('Aceitar meus limites', () => nextDialogue('accept'), '')}{button('Responder com ironia', () => nextDialogue('avoid'), '')}{button('Pedir um minuto', () => nextDialogue('focus'), '')}</div></> : phase === 3 ? <><h3>Reflexão com o Eu Interior</h3><p>Você encontrou {state.fragments} fragmento(s).</p><div className={styles.options}>{button('Resiliência', () => { update({ insights: state.insights - 10, resilience: state.resilience + 2 }); setPhase(4); }, '10 insights', state.insights < 10)}{button('Clareza mental', () => { update({ insights: state.insights - 10, focus: state.focus + 2, life: clamp(state.life + 15) }); setPhase(4); }, '10 insights', state.insights < 10)}</div><button className={styles.restart} onClick={() => setPhase(4)}>Seguir sem melhoria →</button></> : <><h3>{completedScenarios.length === scenarios.length ? 'Oásis da Vida Tranquila' : 'Próximo fragmento da jornada'}</h3><p>{completedScenarios.length === scenarios.length ? 'Todos os puzzles foram resolvidos. O ambiente final está aberto.' : `Puzzles concluídos: ${completedScenarios.length}/${scenarios.length}. O Oásis será desbloqueado quando todos os cenários forem purificados.`}</p>{completedScenarios.length === scenarios.length ? <button className={styles.restart} onClick={resolve}>Entrar no Oásis e ver desfecho →</button> : <button className={styles.restart} onClick={() => { setPhase(0); setHub('main'); setPosition({ x: 50, y: 68 }); }}>Voltar à Zona Calma →</button>}</>;
  return <section ref={ref} id="simulation" className={styles.simulation}><div className="container"><div className={styles.header}><span className={styles.eyebrow}>DEMO JOGÁVEL • CICLO {state.cycle}</span><h2>A jornada de Neri</h2><button className={styles.fullscreenButton} onClick={toggleFullscreen}>{isFullscreen ? '↙ Sair da tela cheia' : '⛶ Tela cheia'}</button></div><div className={styles.game}><div className={styles.gameTopbar}><strong>{phases[phase]}</strong><span>Vida {state.life}%</span><span>Estresse {state.stress}%</span><span>◉ {state.focus}</span><span>✦ {state.insights}</span></div>{ending ? <main className={styles.interactionPanel}><h3>{ending === 'harmony' ? 'Harmonia' : ending === 'neutral' ? 'Equilíbrio volátil' : 'Colapso'}</h3><p>Score da jornada: <strong>{Math.round(score)}</strong></p><button className={styles.restart} onClick={restart}>Iniciar novo ciclo</button></main> : <main className={(phase <= 1 && hub === 'main') ? styles.gameplayStage : styles.interactionPanel}>{content}<small className={styles.notice}>{notice}</small></main>}</div></div></section>;
}

export default WebSimulation;
