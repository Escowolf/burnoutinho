import React, { useEffect, useMemo, useRef, useState } from 'react';
import styles from './GameContainer.module.css';
import scenarios from '../game-data/scenarios.json';
import { archetypes } from '../game-data/archetypeDialogues';
import GameTerrain from '../components/GameTerrain/GameTerrain';

const phases = ['Zona Calma', 'Run', 'Diálogo', 'Reflexão', 'Desfecho'];
const RUN_TIME_LIMIT = 90;
const initial = { life: 100, stress: 18, focus: 2, insights: 0, fragments: 0, resilience: 0, cycle: 1 };
const clamp = (value) => Math.max(0, Math.min(100, value));

function WebSimulation() {
  const ref = useRef(null);
  const keysRef = useRef(new Set());
  const joystickRef = useRef({ active: false, x: 0, y: 0, dx: 0, dy: 0 });
  const [phase, setPhase] = useState(0);
  const [state, setState] = useState(initial);
  const [scenario, setScenario] = useState(0);
  const [completedScenarios, setCompletedScenarios] = useState([]);
  const [hub, setHub] = useState('main');
  const [position, setPosition] = useState({ x: 50, y: 68 });
  const [facing, setFacing] = useState('down');
  const [isMoving, setIsMoving] = useState(false);
  const [nearbyPlace, setNearbyPlace] = useState(null);
  const [objective, setObjective] = useState(0);
  const [runTimeLeft, setRunTimeLeft] = useState(RUN_TIME_LIMIT);
  const [archetype, setArchetype] = useState(null);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [dialogueHistory, setDialogueHistory] = useState([]);
  const [notice, setNotice] = useState('A Zona Calma é sua base. Prepare-se, converse ou melhore suas habilidades.');
  const [ending, setEnding] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [joystick, setJoystick] = useState({ active: false, x: 0, y: 0, dx: 0, dy: 0 });
  const update = (changes) => setState((current) => ({ ...current, ...changes }));
  const score = useMemo(() => state.life * .25 + (100 - state.stress) * .45 + state.insights * 2 + state.resilience * 8 + state.fragments * 8, [state]);

  useEffect(() => { const onChange = () => setIsFullscreen(document.fullscreenElement === ref.current); document.addEventListener('fullscreenchange', onChange); return () => document.removeEventListener('fullscreenchange', onChange); }, []);
  useEffect(() => {
    if (phase !== 1 && phase !== 2) return undefined;

    const timer = window.setInterval(() => {
      setRunTimeLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setObjective(0);
          setPhase(0);
          setHub('main');
          setPosition({ x: 50, y: 68 });
          setNotice(phase === 2
            ? 'O tempo acabou enquanto o Cobrador pressionava. Você voltou para a Zona Calma para respirar e tentar novamente.'
            : 'O tempo acabou. Você voltou para a Zona Calma para respirar e tentar novamente.');
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase]);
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
        setIsMoving(true);
        if (Math.abs(inputX) > Math.abs(inputY)) setFacing(inputX > 0 ? 'right' : 'left');
        else setFacing(inputY > 0 ? 'down' : 'up');
        const length = Math.max(1, Math.hypot(inputX, inputY));
        setPosition((current) => ({ x: Math.max(3, Math.min(97, current.x + inputX / length * .65 * elapsed)), y: Math.max(6, Math.min(94, current.y + inputY / length * .65 * elapsed)) }));
      } else {
        setIsMoving(false);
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
  const enterRun = () => {
    if (state.life <= 0) {
      setHub('dialogue');
      setArchetype(null);
      setNotice('Sua vida chegou a zero. Antes de uma nova run, converse com um arquétipo para se recompor.');
      return;
    }
    setScenario(Math.floor(Math.random() * scenarios.length)); setObjective(0); setRunTimeLeft(RUN_TIME_LIMIT); setPosition({ x: 12, y: 72 }); setPhase(1); setNotice('O portal escolheu uma run aleatória. Resolva os três puzzles antes que o tempo acabe.');
  };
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
    joystickRef.current = next;
    setJoystick(next);
  };
  const dragJoystick = (event) => {
    const currentJoystick = joystickRef.current;
    if (!currentJoystick.active) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - currentJoystick.x;
    const dy = event.clientY - rect.top - currentJoystick.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    const reach = Math.min(38, distance);
    const direction = { dx: dx / distance, dy: dy / distance };
    joystickRef.current = { ...currentJoystick, ...direction };
    setJoystick((current) => ({ ...current, dx: direction.dx * reach, dy: direction.dy * reach }));
  };
  const stopJoystick = () => { joystickRef.current = { ...joystickRef.current, active: false, dx: 0, dy: 0 }; setJoystick((current) => ({ ...current, active: false, dx: 0, dy: 0 })); };
  const toggleFullscreen = () => (!document.fullscreenElement ? ref.current?.requestFullscreen?.() : document.exitFullscreen?.());
  const distanceTo = (point) => Math.hypot(position.x - point.x, position.y - point.y);
  const nearbyDistance = Math.max(5, Math.min(9, 640 / (typeof window === 'undefined' ? 800 : window.innerWidth)));
  const nearArchetypes = distanceTo({ x: 22, y: 30 }) < nearbyDistance;
  const nearUpgrades = distanceTo({ x: 76, y: 32 }) < nearbyDistance;
  const nearExit = distanceTo({ x: 88, y: 78 }) < nearbyDistance + 2;
  const interactWith = (place) => {
    const targets = { archetypes: { x: 22, y: 30 }, upgrades: { x: 76, y: 32 }, portal: { x: 88, y: 78 } };
    const target = targets[place];
    setNearbyPlace(place);
    if (distanceTo(target) <= nearbyDistance + (place === 'portal' ? 2 : 0)) {
      if (place === 'archetypes') setHub('dialogue');
      if (place === 'upgrades') setHub('upgrades');
      if (place === 'portal') enterRun();
      return;
    }
    setNotice(place === 'archetypes' ? 'Chegue perto do ponto de encontro para conversar.' : place === 'upgrades' ? 'Chegue perto do santuário para ver as melhorias.' : 'Chegue perto do portal para iniciar uma run.');
    const dx = target.x - position.x;
    const dy = target.y - position.y;
    setFacing(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    setIsMoving(true);
    const started = performance.now();
    const duration = Math.min(1300, Math.max(350, Math.hypot(dx, dy) * 18));
    const animate = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      setPosition({ x: position.x + dx * eased, y: position.y + dy * eased });
      if (progress < 1) requestAnimationFrame(animate);
      else { setIsMoving(false); setNearbyPlace(place); }
    };
    requestAnimationFrame(animate);
  };
  const joystickVisual = joystick.active && <div className={styles.joystick} style={{ left: joystick.x, top: joystick.y }}><i style={{ transform: `translate(${joystick.dx}px, ${joystick.dy}px)` }} /></div>;
  const player = <div aria-label="Neri" className={`${styles.playerToken} ${isMoving ? styles.playerMoving : ''} ${styles[`facing${facing[0].toUpperCase()}${facing.slice(1)}`]}`} style={{ left: `${position.x}%`, top: `${position.y}%` }}><span className={styles.playerHair} /><span className={styles.playerFace}><i /><i /></span><span className={styles.playerBody} /><span className={styles.playerBag} /></div>;
  const calm = hub === 'main' && <GameTerrain className={`${styles.world} ${styles.calmWorld}`} onPointerDown={startJoystick} onPointerMove={dragJoystick} onPointerUp={stopJoystick} onPointerCancel={stopJoystick}><div className={styles.worldHud}><strong>Zona Calma</strong><span>Explore os caminhos e visite os lugares</span></div><div className={styles.pathNorthSouth} /><div className={styles.pathEastWest} /><div className={`${styles.place} ${styles.meetingPlace}`}><span className={styles.placeIcon}>◌</span><strong>ENCONTRO</strong><small>Arquétipos</small></div><div className={`${styles.place} ${styles.upgradePlace}`}><span className={styles.placeIcon}>✦</span><strong>SANTUÁRIO</strong><small>Melhorias</small></div><div className={`${styles.place} ${styles.portalPlace}`}><span className={styles.portalGlow}>✧</span><strong>PORTAL</strong><small>Próxima jornada</small></div><button aria-label="Ir até os Arquétipos" className={styles.worldPoint} style={{ left: '22%', top: '30%' }} onClick={() => interactWith('archetypes')}>◉<small>Visitar</small></button><button aria-label="Ir ao santuário de melhorias" className={styles.worldPoint} style={{ left: '76%', top: '32%' }} onClick={() => interactWith('upgrades')}>✦<small>Visitar</small></button><button aria-label="Ir até o portal" className={styles.worldExit} onClick={() => interactWith('portal')}>PORTAL</button>{player}{joystickVisual}<div className={styles.controlHint}>WASD / SETAS <span>ou arraste para mover</span></div><div className={styles.hubActions}>{(nearArchetypes || nearbyPlace === 'archetypes') && <button onClick={() => setHub('dialogue')}><span>◌ Conversar</span><small>Arquétipos</small></button>}{(nearUpgrades || nearbyPlace === 'upgrades') && <button onClick={() => setHub('upgrades')}><span>✦ Melhorias</span><small>Fortalecer habilidades</small></button>}{(nearExit || nearbyPlace === 'portal') && <button onClick={enterRun}><span>◉ Entrar no portal</span><small>Começar uma nova run</small></button>}</div></GameTerrain>;
  const upgrades = hub === 'upgrades' && <><h3>Melhorias</h3><p>Use Insights para fortalecer o próximo ciclo.</p><div className={styles.options}>{button('Foco +1', () => upgrade('focus'), '12 Insights', state.insights < 12)}{button('Resiliência +1', () => upgrade('resilience'), '16 Insights', state.insights < 16)}</div><button className={styles.backButton} onClick={() => setHub('main')}>← Voltar à Zona Calma</button></>;
  const recoveryRequired = state.life <= 0;
  const closeDialogue = () => { setArchetype(null); setDialogueIndex(0); setDialogueHistory([]); };
  const finishDialogue = () => { update(recoveryRequired ? { life: 20, stress: clamp(state.stress - 8) } : {}); setNotice(recoveryRequired ? `Você conversou com ${archetype.name} e recuperou o suficiente para tentar novamente.` : `Você conversou com ${archetype.name}.`); closeDialogue(); setHub('main'); };
  const openDialogue = (item) => { setArchetype(item); setDialogueIndex(0); setDialogueHistory([{ speaker: 'archetype', text: item.steps[0].message }]); };
  const chooseDialogue = (choice) => { setDialogueHistory((history) => [...history, { speaker: 'player', text: choice.reply }, { speaker: 'archetype', text: choice.next }]); setDialogueIndex((current) => current + 1); };
  const dialogue = hub === 'dialogue' && <><h3>{recoveryRequired ? 'Você precisa se recompor' : 'Arquétipos'}</h3><p>{recoveryRequired ? 'A vida zerou. O portal permanece fechado até você conversar com alguém.' : 'Converse com quem já faz parte da sua jornada.'}</p><div className={styles.archetypes}>{archetypes.map((item) => <button key={item.name} disabled={!item.unlocked} className={item.unlocked ? styles.archetype : styles.lockedArchetype} onClick={() => openDialogue(item)}><strong>{item.unlocked ? '◉' : '▣'} {item.name}</strong><small>{item.role}</small></button>)}</div>{archetype && <div className={styles.dialogueOverlay} role="dialog" aria-modal="true" aria-label={`Conversa com ${archetype.name}`}><div className={styles.dialogueChat}><div className={styles.dialogueHeader}><div><strong>{archetype.name}</strong><small>{archetype.role}</small></div><button aria-label="Fechar conversa" onClick={closeDialogue}>×</button></div><div className={styles.messageList}>{dialogueHistory.map((message, index) => <div key={`${message.text}-${index}`} className={`${styles.chatMessage} ${message.speaker === 'archetype' ? styles.archetypeMessage : styles.playerMessage}`}><span>{message.speaker === 'archetype' ? archetype.name : 'Neri'}</span><p>{message.text}</p></div>)}{dialogueIndex >= archetype.steps.length && <div className={`${styles.chatMessage} ${styles.archetypeMessage}`}><span>{archetype.name}</span><p>{recoveryRequired ? archetype.recovery : 'A conversa permanece com você.'}</p></div>}</div><div className={styles.chatActions}>{dialogueIndex < archetype.steps.length ? archetype.steps[dialogueIndex].choices.map((choice) => <button key={choice.label} onClick={() => chooseDialogue(choice)}>{choice.label}</button>) : <button onClick={finishDialogue}>Encerrar conversa</button>}</div></div></div>}<button className={styles.backButton} onClick={() => setHub('main')}>← Voltar à Zona Calma</button></>;
  const content = phase === 0 ? <>{calm}{upgrades}{dialogue}</> : phase === 1 ? <GameTerrain className={`${styles.world} ${styles.calmWorld} ${styles.runWorld}`} onPointerDown={startJoystick} onPointerMove={dragJoystick} onPointerUp={stopJoystick} onPointerCancel={stopJoystick}><div className={styles.worldHud}><strong>{scenarios[scenario]}</strong><span>Resolva os três puzzles espalhados pelo cenário antes que o tempo acabe.</span></div><div className={styles.runMeta}>PUZZLES {objective}/3 <b>·</b> TEMPO {Math.floor(runTimeLeft / 60)}:{String(runTimeLeft % 60).padStart(2, '0')}</div><button className={styles.worldPoint} style={{ left: `${25 + objective * 23}%`, top: `${34 + (objective % 2) * 22}%` }} onClick={() => { setObjective(Math.min(3, objective + 1)); runAction(objective === 1 ? 'collect' : objective === 2 ? 'dodge' : 'focus'); }}>!<small>Resolver puzzle</small></button>{player}{joystickVisual}<div className={styles.controlHint}>WASD / SETAS <span>ou arraste para mover</span></div>{objective >= 3 && <div className={styles.runActions}><button onClick={finishPuzzleSet}><span>✓ Concluir puzzles</span><small>Finalizar esta run</small></button></div>}<small className={styles.runNotice}>{notice}</small></GameTerrain> : phase === 2 ? <><h3>O Cobrador apareceu no caminho</h3><p>“Você vai mesmo parar agora? Todo mundo precisa de você.”</p><p>O estresse pode proteger Neri em alguns momentos — descubra o preço e o efeito de cada resposta.</p><div className={styles.options}>{button('Aceitar meus limites', () => nextDialogue('accept'), '')}{button('Responder com ironia', () => nextDialogue('avoid'), '')}{button('Pedir um minuto', () => nextDialogue('focus'), '')}</div></> : phase === 3 ? <><h3>Reflexão com o Eu Interior</h3><p>Você encontrou {state.fragments} fragmento(s).</p><div className={styles.options}>{button('Resiliência', () => { update({ insights: state.insights - 10, resilience: state.resilience + 2 }); setPhase(4); }, '10 insights', state.insights < 10)}{button('Clareza mental', () => { update({ insights: state.insights - 10, focus: state.focus + 2, life: clamp(state.life + 15) }); setPhase(4); }, '10 insights', state.insights < 10)}</div><button className={styles.restart} onClick={() => setPhase(4)}>Seguir sem melhoria →</button></> : <><h3>{completedScenarios.length === scenarios.length ? 'Oásis da Vida Tranquila' : 'Próximo fragmento da jornada'}</h3><p>{completedScenarios.length === scenarios.length ? 'Todos os puzzles foram resolvidos. O ambiente final está aberto.' : `Puzzles concluídos: ${completedScenarios.length}/${scenarios.length}. O Oásis será desbloqueado quando todos os cenários forem purificados.`}</p>{completedScenarios.length === scenarios.length ? <button className={styles.restart} onClick={resolve}>Entrar no Oásis e ver desfecho →</button> : <button className={styles.restart} onClick={() => { setPhase(0); setHub('main'); setPosition({ x: 50, y: 68 }); }}>Voltar à Zona Calma →</button>}</>;
  const isTerrainPhase = phase <= 1 && hub === 'main';
  return <section ref={ref} id="simulation" className={styles.simulation}><div className={`${styles.game} ${isTerrainPhase ? styles.calmGame : ''}`}><div className={styles.gameTopbar}>{phase > 1 && <strong>{phases[phase]}</strong>}<div className={styles.statusMeter}><span>Vida <b>{state.life}%</b></span><div className={styles.meterTrack} role="progressbar" aria-label="Vida" aria-valuemin="0" aria-valuemax="100" aria-valuenow={state.life}><i className={styles.lifeMeter} style={{ width: `${state.life}%` }} /></div></div><div className={styles.statusMeter}><span>Estresse <b>{state.stress}%</b></span><div className={styles.meterTrack} role="progressbar" aria-label="Estresse" aria-valuemin="0" aria-valuemax="100" aria-valuenow={state.stress}><i className={styles.stressMeter} style={{ width: `${state.stress}%` }} /></div></div><span className={styles.resource}>◉ {state.focus}</span><span className={styles.resource}>✦ {state.insights}</span><button className={styles.fullscreenButton} onClick={toggleFullscreen} aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}>{isFullscreen ? '↙' : '⛶'}</button></div>{ending ? <main className={styles.interactionPanel}><h3>{ending === 'harmony' ? 'Harmonia' : ending === 'neutral' ? 'Equilíbrio volátil' : 'Colapso'}</h3><p>Score da jornada: <strong>{Math.round(score)}</strong></p><button className={styles.restart} onClick={restart}>Iniciar novo ciclo</button></main> : <main className={`${isTerrainPhase ? styles.gameplayStage : styles.interactionPanel} ${isTerrainPhase ? styles.calmStage : ''}`}>{content}{!isTerrainPhase && <small className={styles.notice}>{notice}</small>}</main>}</div></section>;
}

export default WebSimulation;
