import React from 'react';

export default function Navbar({ activeModal, setActiveModal }) {
  return (
    <header className="header-pill">
      <button 
        className={`nav-link ${activeModal === 'work' ? 'active' : ''}`}
        onClick={() => setActiveModal(activeModal === 'work' ? null : 'work')}
      >
        WORK
      </button>
      <button 
        className={`nav-link ${activeModal === 'about' ? 'active' : ''}`}
        onClick={() => setActiveModal(activeModal === 'about' ? null : 'about')}
      >
        ABOUT
      </button>
      <button 
        className={`nav-link ${activeModal === 'contact' ? 'active' : ''}`}
        onClick={() => setActiveModal(activeModal === 'contact' ? null : 'contact')}
      >
        CONTACT
      </button>
    </header>
  );
}
