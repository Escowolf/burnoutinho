// HomePage.js

import React from "react";
import "./CSS-HomePage.css";

const HomePage = () => {
  return (
    <>
      <body>
        <h1 id="presentation">Burnoutinho</h1>
        <p>Bom, ao menos no jogo você conseguirá fazer uma "pausa".</p>
        <section id="about" className="invertClass">
          <h2>O que é?</h2>
          <p>
            "Burnoutinho" é uma experiência interativa que retrata os desafios e
            pressões da vida moderna.
          </p>
        </section>
        <section id="challenge">
          <h2>Desafios</h2>
          <p>
            Você já imaginou vivenciar uma rotina de prazos apertados, muito
            trânsito para sair de casa, encontros com colegas competitivos,
            clientes exigentes e falta de tempo e condições de realizar
            atividades relaxantes? <br /> AH, ISSO JÁ PARECE O QUE VOCÊ VIVE?
            Bem, se você se identifica com essa rotina caótica, não sei se devo
            te dar parabéns ou oferecer um abraço virtual! Mas com certeza você
            deve seguir para a próxima seção.{" "}
          </p>
        </section>
        <section className="invertClass">
          <h2 id="chance">Corrida maluca da sanidade</h2>
          <p>
            Eu sei... Às vezes a vida parece algo como fazer malabarismo em um
            circo cheio de macacos hiperativos. Mas ei, pelo menos você não está
            sozinho nessa! Talvez precisemos começar a distribuir medalhas de
            sobrevivência para quem enfrenta essas batalhas diárias. O
            Burnoutinho é um jogo tão louco quanto a vida real, onde você pode
            enfrentar os desafios absurdos do dia-a-dia de uma forma
            completamente ridícula e divertida.
          </p>
        </section>
        <section>
          <h2>Enfim, o jogo...</h2>
          <p>
            Junte-se a nós enquanto tentamos desviar de prazos voadores, escapar
            de engarrafamentos que mais parecem um congestionamento cósmico e
            até mesmo aprender a lidar com clientes tão exigentes que fazem o
            diabo parecer um amigável conselheiro de carreira. Com gráficos
            coloridos e personagens excêntricos, este jogo é uma experiência
            única que vai fazer você rir das situações que, de outra forma, te
            levariam a chorar. Então, prepare-se para correr, pular e gritar "eu
            desisto!" e venha assistir outro personagem nessa situação.
          </p>
        </section>
      </body>
      <footer>
        © 2024 MarcoZeroG | Todos os direitos reservados. Criado por{" "}
        <a href="https://github.com/Escowolf">Escobar </a>
      </footer>
    </>
  );
};

export default HomePage;
