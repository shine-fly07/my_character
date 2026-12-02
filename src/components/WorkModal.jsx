import React from 'react';
import { X, Sparkles, Code, Terminal, ExternalLink, Github } from 'lucide-react';

export default function WorkModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const projects = [
    {
      title: "Algorithmic Code Visualizer",
      category: "Full Stack & CS Engineering",
      description: "Interactive data structure & graph algorithm visualizer built with React, WebGL, and WebAssembly for CS education.",
      tags: ["React", "TypeScript", "Wasm", "Tailwind"],
      metrics: "Interactive 3D Graphs"
    },
    {
      title: "Intelligent Code Assistant AI",
      category: "AI & Full Stack",
      description: "Full-stack developer hub providing real-time code analysis, syntax parsing, and automated documentation generation.",
      tags: ["Next.js", "Node.js", "Python", "FastAPI"],
      metrics: "Sub-100ms Latency"
    },
    {
      title: "Campus Connect Ecosystem",
      category: "Web Application",
      description: "Comprehensive university platform for real-time collaboration, peer code reviews, and technical project showcases.",
      tags: ["React", "PostgreSQL", "WebSockets", "Docker"],
      metrics: "5,000+ Active Users"
    }
  ];

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <Sparkles size={20} style={{ color: '#ffffff' }} />
          <span style={{ fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', opacity: 0.8 }}>
            SAANVI'S PORTFOLIO
          </span>
        </div>

        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '20px' }}>Selected CS & Full Stack Projects</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {projects.map((proj, i) => (
            <div 
              key={i} 
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '16px',
                padding: '20px',
                transition: 'all 0.25s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255, 255, 255, 0.6)', letterSpacing: '0.05em' }}>
                    {proj.category}
                  </span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginTop: '2px' }}>{proj.title}</h3>
                </div>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  background: 'rgba(255, 255, 255, 0.15)',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}>
                  {proj.metrics}
                </span>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.8)', lineHeight: 1.5, marginBottom: '14px' }}>
                {proj.description}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {proj.tags.map((tag, t) => (
                  <span key={t} style={{
                    fontSize: '0.72rem',
                    background: 'rgba(255, 255, 255, 0.08)',
                    color: 'rgba(255, 255, 255, 0.9)',
                    padding: '3px 9px',
                    borderRadius: '6px'
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
