import React, { useEffect, useState } from 'react';
import styles from './Header.module.css';

const Header = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 48);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`${styles.header} ${visible ? styles.visible : ''}`}>
      <div className="container">
        <div className={styles.headerContent}>
          <button
            onClick={() => scrollToSection('hero')} 
            className={styles.logo}
          >
            Burnout<span>inho</span>
          </button>
          <nav>
            <button 
              onClick={() => scrollToSection('simulation')} 
              className={styles.ctaButton}
            >
              ▶ COMEÇAR MAIS UM DIA
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
