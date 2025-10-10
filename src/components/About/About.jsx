import React from 'react';
import styles from './About.module.css';

const About = () => {
  return (
    <section id="about" className={styles.about}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2>O que é Burnoutinho?</h2>
          <p>Uma experiência interativa que retrata com humor os desafios e pressões da vida moderna</p>
        </div>
        <div className={styles.aboutContent}>
          <div className={styles.aboutText}>
            <h3>Quando a vida te dá limões, faça um jogo!</h3>
            <p>Burnoutinho nasceu da observação das situações absurdas que enfrentamos no dia a dia. Em vez de chorar, decidimos rir - e transformar tudo isso em diversão.</p>
            <p>O jogo captura a essência da rotina caótica: prazos impossíveis, trânsito infernal, reuniões intermináveis e a eterna busca por um momento de paz.</p>
          </div>
          <div className={styles.aboutVisual}>
            <div className={styles.visualCard}>
              <div className={styles.cardHeader}>
                <div className={styles.cardIcon}>💡</div>
                <h4>Como funciona</h4>
              </div>
              <p>Você controla um personagem que precisa navegar pelos desafios do cotidiano moderno. Complete tarefas, evite obstáculos e encontre momentos de descontração para manter sua sanidade mental!</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;