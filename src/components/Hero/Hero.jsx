import React from 'react';
import styles from './Hero.module.css';

const Hero = () => {
  const playNow = () => document.getElementById('simulation')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="hero" className={styles.hero}>
      <div className="container">
        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <div className={styles.kicker}>✦ RPG 2D • SOBREVIVÊNCIA NA VIDA REAL</div>
            <h1>A VIDA NÃO TEM<br /><span>BOTÃO DE PAUSA</span></h1>
            <p>Administre seu tempo, dinheiro, energia e sanidade.<br />Cada escolha resolve um problema — e pode criar outros três.</p>
            <div className={styles.actions}>
              <button onClick={playNow} className={styles.ctaButton}>▶ &nbsp; COMEÇAR MAIS UM DIA</button>
            </div>
            <div className={styles.heroMeta}><span>⚡ Energia&nbsp; <b>64%</b></span><span>•</span><span>💵 Dinheiro&nbsp; <b>R$ 38</b></span><span>•</span><span>🧠 Sanidade&nbsp; <b>71%</b></span></div>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.routeMap} aria-hidden="true">
              <div className={`${styles.mapNode} ${styles.home}`}>⌂</div><div className={`${styles.mapNode} ${styles.city}`}>▦</div>
              <div className={`${styles.mapNode} ${styles.office}`}>▥</div><div className={`${styles.mapNode} ${styles.hospital}`}>✚</div>
              <i className={`${styles.routeLine} ${styles.lineOne}`} /><i className={`${styles.routeLine} ${styles.lineTwo}`} /><i className={`${styles.routeLine} ${styles.lineThree}`} />
            </div>
            <div className={styles.floatingElements}>
              <div className={`${styles.floatingElement} ${styles.element1}`}>Prazos</div>
              <div className={`${styles.floatingElement} ${styles.element2}`}>Reuniões</div>
              <div className={`${styles.floatingElement} ${styles.element3}`}>Trânsito</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
