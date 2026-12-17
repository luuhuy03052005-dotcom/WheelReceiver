import React from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Setup from './components/Setup.jsx';
import Features from './components/Features.jsx';
import GameGuides from './components/GameGuides.jsx';
import FAQ from './components/FAQ.jsx';
import Download from './components/Download.jsx';
import Footer from './components/Footer.jsx';
import { product, gameGuides, faqs, links } from './content.js';
import { release } from './release.js';

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">Chuyển tới nội dung chính</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero product={product} />
        <Setup />
        <Features />
        <GameGuides guides={gameGuides} />
        <FAQ items={faqs} />
        <Download release={release} releasesUrl={links.releases} />
      </main>
      <Footer links={links} />
    </>
  );
}
