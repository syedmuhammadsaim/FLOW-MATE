import ContactForm from '../components/automations/ContactForm.jsx';
import AutoReply from '../components/automations/AutoReply.jsx';
import AiTool from '../components/automations/AiTool.jsx';
import SheetsForm from '../components/automations/SheetsForm.jsx';
import TaskForm from '../components/automations/TaskForm.jsx';
import DataProcessForm from '../components/automations/DataProcessForm.jsx';

const groups = [
  {
    title: 'A. Communication Automation',
    desc: 'Real email and messaging workflows via Make.com and Gmail.',
    items: [ContactForm, AutoReply],
  },
  {
    title: 'B. AI Automation',
    desc: 'Real Gemini-powered text operations via Make.com.',
    items: [AiTool],
  },
  {
    title: 'C. Data & Productivity Automation',
    desc: 'Real Google Sheets and notification workflows via Make.com.',
    items: [SheetsForm, TaskForm, DataProcessForm],
  },
];

export default function Automations() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <h2>Automations</h2>
          <p>Run real automations. Each card calls a live Make.com scenario through a secure backend.</p>
        </div>
        {groups.map((g) => (
          <div key={g.title} style={{ marginBottom: 40 }}>
            <h3 style={{ marginBottom: 6 }}>{g.title}</h3>
            <p className="text-muted" style={{ marginTop: 0, marginBottom: 18 }}>{g.desc}</p>
            <div className="grid grid-2">
              {g.items.map((Comp, i) => <Comp key={i} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
