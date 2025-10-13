import React from 'react';
import styles from './Hero.module.css';

const Hero = () => {
  return (
    <section id="hero" className={styles.hero}>
      <div className="container">
        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <h1>Transforme o <span>caos</span> do dia a dia em diversão</h1>
            <p>Burnoutinho é a experiência interativa que transforma os desafios da vida moderna em uma aventura hilária. Finalmente, um jogo onde você pode dar "pause" na loucura!</p>
            <button className={styles.ctaButton}>Baixar Agora</button>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.phoneMockup}>
              <div className={styles.phoneScreen}>
                <div className={styles.gameCharacter}>😎</div>
                <h3>Burnoutinho</h3>
                <p>Desafie o caos!</p>
              </div>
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