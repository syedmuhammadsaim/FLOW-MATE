import Logo from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="logo" style={{ marginBottom: 12 }}>
              <Logo className="logo-mark" />
              <span>FLOW-MATE</span>
            </div>
            <p>Your smart partner for simplifying everyday tasks with intelligent automation.</p>
          </div>
          <div>
            <h4>Product</h4>
            <a href="/automations">Automations</a>
            <a href="#how">How It Works</a>
            <a href="#about">About</a>
          </div>
          <div>
            <h4>Resources</h4>
            <a href="/sitemap.xml">Sitemap</a>
            <a href="/robots.txt">Robots</a>
          </div>
          <div>
            <h4>Legal</h4>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} FLOW-MATE. All rights reserved.</span>
          <span>Built with React, Vite and Make.com</span>
        </div>
      </div>
    </footer>
  );
}
