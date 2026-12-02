# Interactive Character Portfolio (`my_character`)

An interactive personal portfolio built with React and Vite, featuring a custom animated character canvas, custom cursor, and dedicated modals for projects, resume, about, and contact details.

## Features

- **Interactive Character Canvas:** Dynamic character centerpiece (`CharacterCanvas`) paired with custom landing hero content (`HeroContent`).
- **Custom Cursor:** Responsive custom pointer experience (`CustomCursor`) across the interface.
- **Modal-Driven Navigation:** Clean, single-page layout with dedicated overlays for **About**, **Work**, **Resume**, and **Contact** sections.
- **Fast Vite Bundling:** Instant hot-module replacement (HMR) and optimized production builds.

## Tech Stack

- **Frontend:** React (JSX), JavaScript (ES6+)
- **Build Tool:** Vite
- **Styling:** CSS3 (`index.css`)

## Project Structure

```text
my_character/
├── public/
├── src/
│   ├── components/
│   │   ├── AboutModal.jsx
│   │   ├── CharacterCanvas.jsx
│   │   ├── ContactModal.jsx
│   │   ├── CustomCursor.jsx
│   │   ├── HeroContent.jsx
│   │   ├── Navbar.jsx
│   │   ├── ResumeModal.jsx
│   │   └── WorkModal.jsx
│   ├── utils/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js