import React from 'react';
import {
  X,
  Download,
  FileText,
  GraduationCap,
  Code,
  Mail,
  Linkedin,
  Github,
  Target,
  Cpu,
  Award,
  Trophy,
  MapPin,
} from 'lucide-react';

export default function ResumeModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const contactLinks = [
    {
      label: 'guptasaanvi490@gmail.com',
      href: 'mailto:guptasaanvi490@gmail.com',
      icon: Mail,
    },
    {
      label: 'linkedin.com/in/saanvi-gupta-423b703a5',
      href: 'https://linkedin.com/in/saanvi-gupta-423b703a5',
      icon: Linkedin,
      external: true,
    },
    {
      label: 'github.com/shine-fly07',
      href: 'https://github.com/shine-fly07',
      icon: Github,
      external: true,
    },
  ];

  const objective =
    'Motivated Computer Science and Engineering student with a strong foundation in Python, C, Data Structures & Algorithms, and web development, with hands-on experience building AI/ML-oriented and full-stack projects. Interested in applying problem-solving and software development skills to build practical, technology-driven solutions while gaining industry experience in software development, artificial intelligence, and machine learning.';

  const education = [
    {
      institution: 'Dayananda Sagar College of Engineering',
      degree: 'Bachelor of Engineering in Computer Science | CGPA: 9.75',
      period: '2025 – Present',
      location: 'Karnataka, India',
    },
    {
      institution: "St. Xavier's Higher Secondary School",
      degree: 'Class 12 | Percentage: 95%',
      period: '2022 – 2024',
      location: 'Bihar, India',
    },
    {
      institution: "St. Joseph's School",
      degree: 'Class 10 | Percentage: 97.2%',
      period: '2013 – 2022',
      location: 'Bihar, India',
    },
  ];

  const skillsSummary = [
    {
      category: 'Languages',
      value: 'Python & SQL (primary), JavaScript (primary), Java (foundational)',
    },
    {
      category: 'Frameworks, Libraries & Tools',
      value:
        'Flask, React.js, Tailwind CSS, NumPy, Pandas, Matplotlib, VSCode, Android Studio, Git, Google Colab, AWS',
    },
    {
      category: 'Data Engineering & Backend',
      value: 'API Development, Data Modeling',
    },
    {
      category: 'Coursework',
      value: 'Data Structures & Algorithms, Operating Systems, Networking, Databases',
    },
  ];

  const projects = [
    {
      title: 'UdyamAI — AI-Driven Business Advisory Platform',
      tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'React'],
      description:
        'Contributed to an AI-powered platform for hyper-local business feasibility analysis, financial planning, market analysis, government scheme matching, and multilingual AI assistance for rural and semi-urban micro-entrepreneurs.',
    },
    {
      title: 'FixMyArea — Civic Issue Tracking Platform',
      tech: ['Python', 'Flask', 'SQLite', 'Bootstrap 5', 'JavaScript', 'Chart.js'],
      description:
        'Developed a full-stack civic issue tracking platform enabling citizens to file complaints, upload images, track issue status, and receive notifications, with an admin dashboard for analytics, filtering, status management, and user management.',
    },
    {
      title: 'Lakeside — Procedural Pixel-Art Animation',
      tech: ['Python', 'NumPy', 'Pygame', 'FFmpeg'],
      description:
        'Built a seamless 24-second, four-season animation drawn entirely in code with visual effects such as dithering, haze and bloom, plus 1080×1920 video export.',
    },
  ];

  const certifications = [
    {
      title: 'GitHub Foundations',
      issuer: 'DataCamp',
    },
    {
      title: 'Machine Learning Using Python',
      issuer: 'SimpliLearn',
    },
    {
      title: 'Robotics Workshop',
      issuer: 'TechFest (IITB)',
    },
  ];

  const achievements = [
    {
      title: 'Academic Excellence',
      detail:
        'Maintained a 9.75 CGPA in Bachelor of Engineering in Computer Science & Engineering at Dayananda Sagar College of Engineering.',
    },
    {
      title: 'Smart India Hackathon',
      detail:
        'Participated and selected in the internal hackathon round, contributing to an AI-driven business advisory solution for rural micro-entrepreneurs.',
    },
    {
      title: 'Team Leadership & Ideathons',
      detail:
        'Led a student engineering team in inter-college ideathons, driving problem scoping, system architecture, and final pitch delivery.',
    },
  ];

  const handlePrintResume = () => {
    const printWindow = window.open('', '_blank', 'width=900,height=1050');
    if (!printWindow) {
      window.print();
      return;
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Saanvi Gupta — Resume</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Georgia', 'Times New Roman', serif;
      color: #1a1a1a;
      padding: 36px 46px;
      line-height: 1.45;
      font-size: 10.5pt;
    }
    .header { text-align: center; margin-bottom: 14px; }
    .header h1 {
      font-size: 22pt;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #1f4e79;
      margin-bottom: 6px;
    }
    .contact { font-size: 9.5pt; color: #333; }
    .contact a { color: #1f4e79; text-decoration: none; }
    .section { margin-top: 12px; }
    .section-title {
      font-size: 11pt;
      font-variant: small-caps;
      letter-spacing: 0.06em;
      color: #1f4e79;
      border-bottom: 1px solid #1f4e79;
      padding-bottom: 2px;
      margin-bottom: 6px;
    }
    .row { display: flex; justify-content: space-between; align-items: baseline; }
    .muted-italic { font-style: italic; color: #444; }
    .entry { margin-bottom: 7px; }
    ul { padding-left: 18px; }
    li { margin-bottom: 4px; }
    .skill-row { margin-bottom: 3px; }
    @media print {
      body { padding: 20px 28px; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Saanvi Gupta</h1>
    <div class="contact">
      <a href="mailto:guptasaanvi490@gmail.com">guptasaanvi490@gmail.com</a>
      &nbsp;|&nbsp;
      <a href="https://linkedin.com/in/saanvi-gupta-423b703a5">linkedin.com/in/saanvi-gupta-423b703a5</a>
      &nbsp;|&nbsp;
      <a href="https://github.com/shine-fly07">github.com/shine-fly07</a>
    </div>
  </div>

  <div class="section">
    <h2 class="section-title">Objective</h2>
    <p>${objective}</p>
  </div>

  <div class="section">
    <h2 class="section-title">Education</h2>
    ${education
      .map(
        (edu) => `
      <div class="entry">
        <div class="row"><strong>${edu.institution}</strong><strong>${edu.period}</strong></div>
        <div class="row muted-italic"><span>${edu.degree}</span><span>${edu.location}</span></div>
      </div>`
      )
      .join('')}
  </div>

  <div class="section">
    <h2 class="section-title">Skills Summary</h2>
    ${skillsSummary
      .map((s) => `<div class="skill-row"><strong>${s.category}:</strong> ${s.value}</div>`)
      .join('')}
  </div>

  <div class="section">
    <h2 class="section-title">Projects</h2>
    ${projects
      .map(
        (p) => `
      <div class="entry">
        <div class="row">
          <strong>${p.title}</strong>
          <span class="muted-italic">${p.tech.join(', ')}</span>
        </div>
        <p style="margin-top: 2px;">– ${p.description}</p>
      </div>`
      )
      .join('')}
  </div>

  <div class="section">
    <h2 class="section-title">Certifications</h2>
    ${certifications
      .map((c) => `<div class="skill-row"><strong>${c.title}</strong> – ${c.issuer}</div>`)
      .join('')}
  </div>

  <div class="section">
    <h2 class="section-title">Achievements</h2>
    <ul>
      ${achievements
        .map((a) => `<li><strong>${a.title}:</strong> ${a.detail}</li>`)
        .join('')}
    </ul>
  </div>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const sectionHeadingStyle = {
    fontSize: '0.95rem',
    fontWeight: 600,
    borderBottom: '1px solid rgba(255, 255, 255, 0.15)',
    paddingBottom: '6px',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    letterSpacing: '0.03em',
  };

  const cardStyle = {
    background: 'rgba(255, 255, 255, 0.05)',
    padding: '13px 15px',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  };

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: '760px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close resume modal">
          <X size={18} />
        </button>

        {/* Eyebrow */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <FileText size={20} style={{ color: '#ffffff' }} />
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 600,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              opacity: 0.8,
            }}
          >
            CURRICULUM VITAE
          </span>
        </div>

        {/* Name & Contact Links */}
        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '8px' }}>Saanvi Gupta</h2>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '22px',
          }}
        >
          {contactLinks.map((item, idx) => {
            const Icon = item.icon;
            return (
              <a
                key={idx}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.78rem',
                  color: 'rgba(255, 255, 255, 0.88)',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  borderRadius: '9999px',
                  padding: '5px 12px',
                  textDecoration: 'none',
                  transition: 'background 0.2s ease',
                }}
              >
                <Icon size={13} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>

        {/* Objective Section */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={sectionHeadingStyle}>
            <Target size={16} /> Objective
          </h3>
          <div style={cardStyle}>
            <p style={{ fontSize: '0.84rem', color: 'rgba(255, 255, 255, 0.84)', lineHeight: 1.55 }}>
              {objective}
            </p>
          </div>
        </div>

        {/* Education Section */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={sectionHeadingStyle}>
            <GraduationCap size={16} /> Education
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {education.map((edu, i) => (
              <div key={i} style={cardStyle}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: '12px',
                    flexWrap: 'wrap',
                    marginBottom: '4px',
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: '0.94rem' }}>{edu.institution}</span>
                  <span style={{ fontSize: '0.76rem', opacity: 0.75, fontWeight: 500 }}>
                    {edu.period}
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                    fontSize: '0.82rem',
                    color: 'rgba(255, 255, 255, 0.78)',
                  }}
                >
                  <span>{edu.degree}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', opacity: 0.72 }}>
                    <MapPin size={12} />
                    {edu.location}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Summary Section */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={sectionHeadingStyle}>
            <Cpu size={16} /> Skills Summary
          </h3>
          <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {skillsSummary.map((skill, i) => (
              <div key={i} style={{ fontSize: '0.83rem', lineHeight: 1.45 }}>
                <span style={{ fontWeight: 600, color: '#ffffff' }}>{skill.category}: </span>
                <span style={{ color: 'rgba(255, 255, 255, 0.8)' }}>{skill.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Projects Section */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={sectionHeadingStyle}>
            <Code size={16} /> Projects
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {projects.map((proj, i) => (
              <div key={i} style={cardStyle}>
                <div style={{ fontWeight: 600, fontSize: '0.94rem', marginBottom: '6px' }}>
                  {proj.title}
                </div>
                <p
                  style={{
                    fontSize: '0.82rem',
                    color: 'rgba(255, 255, 255, 0.78)',
                    lineHeight: 1.48,
                    marginBottom: '10px',
                  }}
                >
                  {proj.description}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {proj.tech.map((t, tIdx) => (
                    <span
                      key={tIdx}
                      style={{
                        fontSize: '0.71rem',
                        background: 'rgba(255, 255, 255, 0.09)',
                        color: 'rgba(255, 255, 255, 0.9)',
                        padding: '2px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Certifications Section */}
        <div style={{ marginBottom: '20px' }}>
          <h3 style={sectionHeadingStyle}>
            <Award size={16} /> Certifications
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '10px',
            }}
          >
            {certifications.map((cert, i) => (
              <div
                key={i}
                style={{
                  ...cardStyle,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{cert.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.72)' }}>
                    {cert.issuer}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements Section */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={sectionHeadingStyle}>
            <Trophy size={16} /> Achievements
          </h3>
          <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {achievements.map((ach, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  fontSize: '0.82rem',
                  lineHeight: 1.48,
                  color: 'rgba(255, 255, 255, 0.82)',
                }}
              >
                <span
                  style={{
                    width: '5px',
                    height: '5px',
                    borderRadius: '50%',
                    background: '#ffffff',
                    marginTop: '7px',
                    flexShrink: 0,
                  }}
                />
                <span>
                  <strong style={{ color: '#ffffff' }}>{ach.title}:</strong> {ach.detail}
                </span>
              </div>
            ))}
          </div>
        </div>

        <button
          className="btn-primary"
          onClick={handlePrintResume}
          style={{ width: '100%', justifyContent: 'center' }}
        >
          <Download size={16} />
          Save / Print Resume (PDF)
        </button>
      </div>
    </div>
  );
}
