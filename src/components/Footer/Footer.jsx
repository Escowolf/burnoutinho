import React from 'react';
import styles from './Footer.module.css';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerContent}>
          <div className={styles.footerAbout}>
            <a href="#hero" className={styles.footerLogo}>Burnoutinho</a>
            <p>Transformando o caos do cotidiano em diversão desde 2024. Um projeto criado com humor e um pouco de loucura.</p>
          </div>
          <div className={styles.footerLinks}>
            <h4>Links Rápidos</h4>
            <ul>
              <li><a href="#about">Sobre o Jogo</a></li>
              <li><a href="#features">Recursos</a></li>
              <li><a href="#faq">FAQ</a></li>
              <li><a href="#privacy">Política de Privacidade</a></li>
            </ul>
          </div>
          <div className={styles.footerContact}>
            <h4>Contato</h4>
            <p>email@burnoutinho.com</p>
            <p>+55 (11) 99999-9999</p>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© 2024 MarcoZeroG | Todos os direitos reservados. Criado por <a href="https://github.com/Escowolf">Escobar</a></p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;