import { useState } from 'react';
import { apiRequest, newIdempotencyKey } from '../../utils/api.js';
import Status from '../Status.jsx';
import ResultBox from '../ResultBox.jsx';

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState(null); // loading|success|error
  const [msg, setMsg] = useState('');
  const [result, setResult] = useState(null);
  const [key, setKey] = useState(null);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.name.trim()) return 'Name is required.';
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(form.email)) return 'Valid email is required.';
    if (!form.subject.trim()) return 'Subject is required.';
    if (!form.message.trim()) return 'Message is required.';
    return null;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setStatus('error'); setMsg(err); return; }
    const idempotencyKey = key || newIdempotencyKey();
    setKey(idempotencyKey);
    setStatus('loading'); setMsg('Sending to automation...'); setResult(null);
    try {
      const data = await apiRequest('/api/communication/contact', { ...form, idempotencyKey });
      setStatus('success');
      setMsg(data.duplicate ? 'Duplicate submission detected; previous result returned.' : 'Contact request processed successfully.');
      setResult(data.result);
    } catch (e2) {
      setStatus('error');
      setMsg(e2.message || 'Automation failed.');
    }
  };

  const reset = () => {
    setForm({ name: '', email: '', subject: '', message: '' });
    setStatus(null); setMsg(''); setResult(null); setKey(null);
  };

  return (
    <div className="auto-card">
      <h3>Contact Form Automation</h3>
      <p className="desc">Submits a contact request to Make.com, which sends a notification email and optional confirmation.</p>
      <form onSubmit={onSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Name</label>
            <input className="input" name="name" value={form.name} onChange={onChange} />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input className="input" name="email" type="email" value={form.email} onChange={onChange} />
          </div>
        </div>
        <div className="form-group">
          <label>Subject</label>
          <input className="input" name="subject" value={form.subject} onChange={onChange} />
        </div>
        <div className="form-group">
          <label>Message</label>
          <textarea className="textarea" name="message" value={form.message} onChange={onChange} />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary" type="submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'Running...' : 'Run Automation'}
          </button>
          <button className="btn btn-secondary" type="button" onClick={reset}>Reset</button>
        </div>
      </form>
      <Status state={status} message={msg} />
      <ResultBox result={result} />
    </div>
  );
}
