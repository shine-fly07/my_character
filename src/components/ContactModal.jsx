import React, { useState } from 'react';
import { X, Mail, Send, CheckCircle2, Github, Linkedin, Code } from 'lucide-react';

export default function ContactModal({ isOpen, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <Mail size={20} style={{ color: '#ffffff' }} />
          <span style={{ fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', opacity: 0.8 }}>
            GET IN TOUCH
          </span>
        </div>

        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '6px' }}>Let's Connect with Saanvi</h2>
        <p style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.75)', marginBottom: '24px' }}>
          Interested in working together, discussing Full Stack opportunities, or collaborating on creative tech projects? Drop a message below!
        </p>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <CheckCircle2 size={48} style={{ color: '#4ade80', marginBottom: '12px' }} />
            <h3 style={{ fontSize: '1.4rem', fontWeight: 600 }}>Message Received!</h3>
            <p style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.7)', marginTop: '6px' }}>
              Thank you for reaching out. Saanvi will respond shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px' }}>YOUR NAME</label>
              <input 
                type="text"
                required
                placeholder="Alex Rivers"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  color: '#ffffff',
                  outline: 'none',
                  fontSize: '0.9rem'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px' }}>YOUR EMAIL</label>
              <input 
                type="email"
                required
                placeholder="alex@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  color: '#ffffff',
                  outline: 'none',
                  fontSize: '0.9rem'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px' }}>MESSAGE</label>
              <textarea 
                required
                rows={4}
                placeholder="Hi Saanvi, I'd love to chat about..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  color: '#ffffff',
                  outline: 'none',
                  fontSize: '0.9rem',
                  resize: 'none'
                }}
              />
            </div>

            <button 
              type="submit"
              className="btn-primary"
              style={{ justifyContent: 'center', marginTop: '8px', width: '100%' }}
            >
              <Send size={16} />
              Send Message to Saanvi
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
