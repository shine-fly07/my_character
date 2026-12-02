import React, { useState } from 'react';
import CharacterCanvas from './components/CharacterCanvas';
import Navbar from './components/Navbar';
import HeroContent from './components/HeroContent';
import CustomCursor from './components/CustomCursor';
import WorkModal from './components/WorkModal';
import AboutModal from './components/AboutModal';
import ContactModal from './components/ContactModal';
import ResumeModal from './components/ResumeModal';

export default function App() {
  const [activeModal, setActiveModal] = useState(null); // 'work' | 'about' | 'contact' | 'resume' | null

  return (
    <div className="hero-wrapper" style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', backgroundColor: '#f40a09' }}>
      {/* Custom magnetic trailing dot & ring cursor */}
      <CustomCursor />

      {/* Subtle radial gradient overlay for text readability without darkening character */}
      <div className="hero-gradient-overlay" />

      {/* Floating Status Badge Top-Right */}
      <div className="status-badge">
        <span className="pulse-dot" />
        <span>CS ENGINEER & FULL STACK</span>
      </div>

      {/* Floating Frosted-Glass Header Pill Centered at Top */}
      <Navbar activeModal={activeModal} setActiveModal={setActiveModal} />

      {/* Zero-Ghosting 60FPS Canvas Renderer */}
      <CharacterCanvas />

      {/* Hero Content Bottom-Left */}
      <HeroContent 
        onOpenContact={() => setActiveModal('contact')}
        onOpenResume={() => setActiveModal('resume')}
      />

      {/* Modals for Navigation Links */}
      <WorkModal isOpen={activeModal === 'work'} onClose={() => setActiveModal(null)} />
      <AboutModal isOpen={activeModal === 'about'} onClose={() => setActiveModal(null)} />
      <ContactModal isOpen={activeModal === 'contact'} onClose={() => setActiveModal(null)} />
      <ResumeModal isOpen={activeModal === 'resume'} onClose={() => setActiveModal(null)} />
    </div>
  );
}
