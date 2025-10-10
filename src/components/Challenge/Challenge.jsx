import React from 'react';
import styles from './Challenge.module.css';

const Challenge = () => {
  return (
    <section className={styles.challenge}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2>Desafios da Vida Real</h2>
          <p>Reconhece algum desses?</p>
        </div>
        <div className={styles.challengeContent}>
          <div className={styles.challengeText}>
            <h3>A rotina que inspira (e assusta)</h3>
            <p>Já imaginou vivenciar uma rotina de prazos apertados, trânsito caótico, colegas competitivos, clientes exigentes e falta de tempo para atividades relaxantes?</p>
            
            <div className={styles.highlightBox}>
              <p><strong>AH, ISSO PARECE SUA VIDA?</strong></p>
              <p>Se você se identifica com essa rotina, não sabemos se devemos te dar parabéns ou oferecer um abraço virtual! Mas com certeza você vai se divertir com o Burnoutinho.</p>
            </div>
            
            <p>Às vezes a vida parece uma corrida maluca onde você é ao mesmo tempo piloto e obstáculo. No Burnoutinho, você pode finalmente rir dessa loucura!</p>
          </div>
          <div className={styles.challengeVisual}>
            <div className={styles.statsGrid}>
              <div className={styles.statItem}>
                <div className={styles.statValue}>73%</div>
                <div className={styles.statLabel}>se identificam com os desafios</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>5min</div>
                <div className={styles.statLabel}>para começar a rir da desgraça alheia</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>89%</div>
                <div className={styles.statLabel}>sentem-se mais leves após jogar</div>
              </div>
              <div className={styles.statItem}>
                <div className={styles.statValue}>∞</div>
                <div className={styles.statLabel}>situações absurdas para explorar</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Challenge;