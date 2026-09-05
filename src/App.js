import React from 'react';
import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import About from './components/About/About';
import Challenge from './components/Challenge/Challenge';
import Features from './components/Features/Features';
import CtaSection from './components/CtaSection/CtaSection';
import Footer from './components/Footer/Footer';
import GameContainer from './GameContainer/GameContainer';
import './index.css';

function App() {
  return (
    <div className="App">
      <Header />
      <Hero />
      <About />
      <Challenge />
      <Features />
      <GameContainer />
      <CtaSection />
      <Footer />
    </div>
  );
}

export default App;
