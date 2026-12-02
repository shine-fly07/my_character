import React from 'react';
import { ArrowRight, Mail } from 'lucide-react';

export default function HeroContent({ onOpenContact, onOpenResume }) {
  return (
    <div className="hero-content">
      {/* 1. Small introductory text */}
      <div className="hero-subtitle anim-fade-in">
        Hi, I'm
      </div>
      
      {/* 2. Main name */}
      <h1 className="hero-title anim-slide-up-name">
        Saanvi
      </h1>

      {/* 3. Role subtitle */}
      <div className="hero-role anim-fade-role">
        Computer Science Engineer & Full Stack Developer
      </div>
      
      {/* 4. Compact 3-line personal introduction */}
      <p className="hero-bio anim-fade-bio">
        I build thoughtful digital experiences<br />
        where clean code meets creative design.<br />
        Turning ideas into useful, real-world products.
      </p>

      {/* 5. CTA Buttons */}
      <div className="hero-actions anim-fade-actions">
        <button className="btn-primary" onClick={onOpenResume}>
          Resume
          <ArrowRight size={16} />
        </button>

        <button className="btn-secondary" onClick={onOpenContact}>
          <Mail size={16} />
          Let's Talk
        </button>
      </div>
    </div>
  );
}
