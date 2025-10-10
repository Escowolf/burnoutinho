import React from 'react';
import styles from './Header.module.css';

const Header = () => {
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={styles.header}>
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
              onClick={() => scrollToSection('about')} 
              className={styles.ctaButton}
            >
              Saiba Mais
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;