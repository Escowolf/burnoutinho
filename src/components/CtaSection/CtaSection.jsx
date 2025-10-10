import React from 'react';
import styles from './CtaSection.module.css';

const CtaSection = () => {
  return (
    <section className={styles.ctaSection}>
      <div className="container">
        <h2>Pronto para rir do caos?</h2>
        <p>Junte-se a milhares de jogadores que já descobriram como transformar o estresse do dia a dia em diversão</p>
        <button className={`${styles.ctaButton} ${styles.secondary}`}>Baixar Agora - É Grátis!</button>
      </div>
    </section>
  );
};

export default CtaSection;