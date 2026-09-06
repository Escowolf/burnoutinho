import React from 'react';
import styles from './Hero.module.css';
import AnimatedBackdrop from '../AnimatedBackdrop/AnimatedBackdrop';

const Hero = () => {
  const playNow = () => document.getElementById('simulation')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="hero" className={styles.hero}>
      <AnimatedBackdrop />
      <div className="container">
        <div className={styles.heroContent}>
          <h1 className={styles.gameTitle}><span>BURNOUT</span>inho</h1>
          <div className={styles.heroText}>
            <div className={styles.kicker}>✦ RPG 2D • SOBREVIVÊNCIA NA VIDA REAL</div>
            <h2>A VIDA NÃO TEM <span>BOTÃO DE PAUSA</span></h2>
            <p className={styles.quietMessage}>(mas aqui tem de vez em quando)</p>
            <p>Administre seu tempo, dinheiro, energia e sanidade.<br />Cada escolha resolve um problema — e pode criar outros três.</p>
            <div className={styles.actions}>
              <button onClick={playNow} className={styles.ctaButton}>▶ &nbsp; COMEÇAR MAIS UM DIA</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
