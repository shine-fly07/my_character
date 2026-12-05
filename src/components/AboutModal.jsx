import React from 'react';
import { X, Terminal, GraduationCap, Cpu, Code2 } from 'lucide-react';

export default function AboutModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const skills = [
    { title: "Languages", items: ["Python & SQL (primary)", "JavaScript (primary)", "Java (foundational)", "C"] },
    { title: "Frameworks & Libraries", items: ["Flask", "React.js", "Tailwind CSS", "NumPy & Pandas", "Matplotlib"] },
    { title: "Tools & Cloud", items: ["VSCode & Android Studio", "Git / GitHub", "Google Colab", "AWS"] },
    { title: "Backend & Coursework", items: ["API Development", "Data Modeling", "Data Structures & Algorithms", "OS, Networking & Databases"] }
  ];

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <Terminal size={20} style={{ color: '#ffffff' }} />
          <span style={{ fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', opacity: 0.8 }}>
            BIOGRAPHY & SKILLS
          </span>
        </div>

        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '12px' }}>About Saanvi Gupta</h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.9rem', marginBottom: '16px' }}>
          <GraduationCap size={18} style={{ color: '#ffffff' }} />
          <span>B.E. Computer Science & Engineering · Dayananda Sagar College of Engineering (CGPA: 9.75)</span>
        </div>

        <p style={{ fontSize: '0.95rem', lineHeight: 1.65, color: 'rgba(255, 255, 255, 0.85)', marginBottom: '24px' }}>
          Motivated Computer Science and Engineering student with a strong foundation in Python, C, Data Structures & Algorithms, and web development, with hands-on experience building AI/ML-oriented and full-stack projects. Interested in applying problem-solving and software development skills to build practical, technology-driven solutions while gaining industry experience in software development, artificial intelligence, and machine learning.
        </p>

        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '14px', borderBottom: '1px solid rgba(255, 255, 255, 0.15)', paddingBottom: '8px' }}>
          Technical Stack & Tools
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
          {skills.map((cat, i) => (
            <div key={i} style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '14px',
              padding: '16px'
            }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff', marginBottom: '10px' }}>{cat.title}</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {cat.items.map((item, j) => (
                  <li key={j} style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.75)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '4px', height: '4px', background: '#ffffff', borderRadius: '50%' }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
