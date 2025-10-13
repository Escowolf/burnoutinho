import React from 'react';
import styles from './Features.module.css';

const Features = () => {
  const features = [
    {
      icon: '🎯',
      title: 'Desafios Diários',
      description: 'Enfrente novos obstáculos a cada dia, baseados nas situações mais absurdas (e reais) do cotidiano.'
    },
    {
      icon: '🚀',
      title: 'Power-ups Divertidos',
      description: 'Colete cafés para ganhar velocidade, pausas para respirar que congelam o tempo e mais!'
    },
    {
      icon: '🏆',
      title: 'Sistema de Conquistas',
      description: 'Desbloqueie medalhas por sobreviver a reuniões intermináveis e prazos impossíveis.'
    },
    {
      icon: '👥',
      title: 'Modo Competitivo',
      description: 'Desafie amigos para ver quem sobrevive por mais tempo ao caos do dia a dia.'
    },
    {
      icon: '🎨',
      title: 'Design Vibrante',
      description: 'Gráficos coloridos e personagens excêntricos que tornam a experiência visualmente cativante.'
    },
    {
      icon: '💾',
      title: 'Progresso Salvo',
      description: 'Seu avanço é automaticamente salvo, para que você possa continuar de onde parou a qualquer momento.'
    }
  ];

  return (
    <section id="features" className={styles.features}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <h2>Recursos Incríveis</h2>
          <p>Descubra tudo que o Burnoutinho tem a oferecer</p>
        </div>
        <div className={styles.featuresGrid}>
          {features.map((feature, index) => (
            <div key={index} className={styles.featureCard}>
              <div className={styles.featureIcon}>{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;