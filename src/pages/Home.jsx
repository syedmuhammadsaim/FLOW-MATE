import { Link } from 'react-router-dom';

const categories = [
  {
    icon: '💬',
    title: 'Communication Automation',
    desc: 'Contact forms, auto-replies and email workflows powered by Make.com and Gmail.',
    items: ['Contact Form Automation', 'Automatic Email Response'],
  },
  {
    icon: '🤖',
    title: 'AI Automation',
    desc: 'Summarize, write and improve text using Gemini via Make.com.',
    items: ['AI Text Summarizer', 'AI Text Writer', 'AI Text Improver'],
  },
  {
    icon: '📊',
    title: 'Data & Productivity',
    desc: 'Google Sheets rows, task notifications and structured data processing.',
    items: ['Google Sheets Automation', 'Task Notifications', 'Automatic Data Processing'],
  },
];

const steps = [
  { n: '01', title: 'Connect', desc: 'Configure your Make.com webhooks and services.' },
  { n: '02', title: 'Trigger', desc: 'Submit a form or request from the website.' },
  { n: '03', title: 'Automate', desc: 'Make.com runs the scenario and integrations.' },
  { n: '04', title: 'Result', desc: 'Real execution status and output return to you.' },
];

const features = [
  { title: 'Real integrations', desc: 'Every automation calls a live Make.com scenario. No mock responses.' },
  { title: 'Secure by design', desc: 'Secrets stay on the server. Webhook URLs are never exposed to the browser.' },
  { title: 'Validated inputs', desc: 'All requests are validated on both client and server.' },
  { title: 'Clear feedback', desc: 'Loading, success and error states for every action.' },
  { title: 'Rate limited', desc: 'Abuse protection with configurable limits.' },
  { title: 'Idempotent', desc: 'Duplicate submissions are detected and de-duplicated.' },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="badge">Automation Platform</span>
            <h1>
              Automate Less. <span>Achieve More.</span>
            </h1>
            <p>Your smart partner for simplifying everyday tasks with intelligent automation.</p>
            <div className="hero-actions">
              <Link to="/automations" className="btn btn-primary">Explore Automations</Link>
              <Link to="/automations" className="btn btn-secondary">Get Started</Link>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-card">
              <div className="row">
                <strong>Automation Status</strong>
                <span className="pill">Live</span>
              </div>
              <div className="bar"><span style={{ width: '78%' }} /></div>
              <div className="row" style={{ marginBottom: 6 }}>
                <span className="text-muted">Communication</span>
                <span>Active</span>
              </div>
              <div className="bar"><span style={{ width: '92%' }} /></div>
              <div className="row" style={{ marginBottom: 6 }}>
                <span className="text-muted">AI Processing</span>
                <span>Active</span>
              </div>
              <div className="bar"><span style={{ width: '64%' }} /></div>
              <div className="row" style={{ marginBottom: 0 }}>
                <span className="text-muted">Data & Productivity</span>
                <span>Active</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Automation Categories */}
      <section className="section" id="categories">
        <div className="container">
          <div className="section-head">
            <h2>Automation Categories</h2>
            <p>Three real automation categories, each backed by a dedicated Make.com scenario.</p>
          </div>
          <div className="grid grid-3">
            {categories.map((c) => (
              <div className="card" key={c.title}>
                <div className="icon">{c.icon}</div>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
                <ul style={{ paddingLeft: 18, color: 'var(--text-muted)', fontSize: 14, margin: 0 }}>
                  {c.items.map((i) => <li key={i}>{i}</li>)}
                </ul>
                <div style={{ marginTop: 16 }}>
                  <Link to="/automations" className="btn btn-ghost">Open</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section" id="how">
        <div className="container">
          <div className="section-head">
            <h2>How It Works</h2>
            <p>From click to completed automation in four clear steps.</p>
          </div>
          <div className="steps">
            {steps.map((s) => (
              <div className="step" key={s.n}>
                <div className="num">{s.n}</div>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why FLOW-MATE */}
      <section className="section" id="why">
        <div className="container">
          <div className="section-head">
            <h2>Why FLOW-MATE</h2>
            <p>Built for real work, not demos.</p>
          </div>
          <div className="feature-list">
            {features.map((f) => (
              <div className="feature-item" key={f.title}>
                <span className="dot" />
                <div>
                  <h4>{f.title}</h4>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="section" id="about">
        <div className="container about-grid">
          <div>
            <h2 style={{ marginTop: 0 }}>About FLOW-MATE</h2>
            <p>
              FLOW-MATE is a professional automation platform that connects your everyday tasks to
              reliable workflows. Instead of manual, repetitive work, you trigger a single action and
              let Make.com handle the rest: emails, AI processing and data updates.
            </p>
            <p>
              The platform is designed with security first: webhook URLs and API keys never reach the
              browser. Inputs are validated on both client and server, and every request reports its
              real execution status.
            </p>
          </div>
          <div className="card">
            <div className="icon">⚡</div>
            <h3>Ready to automate?</h3>
            <p>Open the Automations page and run your first workflow.</p>
            <Link to="/automations" className="btn btn-primary mt-2">Get Started</Link>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="section" id="contact">
        <div className="container">
          <div className="section-head">
            <h2>Contact</h2>
            <p>Have a question? Reach out through the form below.</p>
          </div>
          <div className="contact-section" style={{ maxWidth: 640, margin: '0 auto' }}>
            <p className="text-muted" style={{ margin: 0 }}>
              Use the Contact Form Automation on the <Link to="/automations">Automations page</Link> to
              send a message. It triggers a real Make.com workflow that notifies the configured email.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
