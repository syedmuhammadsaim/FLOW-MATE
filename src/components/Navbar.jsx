import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo" onClick={() => setOpen(false)}>
          <Logo className="logo-mark" />
          <span>FLOW-MATE</span>
        </Link>
        <button className="hamburger" aria-label="Toggle menu" onClick={() => setOpen((v) => !v)}>
          ☰
        </button>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/automations" onClick={() => setOpen(false)}>Automations</NavLink>
          <a href="#how" onClick={() => setOpen(false)}>How It Works</a>
          <a href="#about" onClick={() => setOpen(false)}>About</a>
          <a href="#contact" onClick={() => setOpen(false)}>Contact</a>
        </nav>
        <div className="nav-cta">
          <Link to="/automations" className="btn btn-secondary">Explore</Link>
          <Link to="/automations" className="btn btn-primary">Get Started</Link>
        </div>
      </div>
    </header>
  );
}
