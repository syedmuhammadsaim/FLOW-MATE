import { useState } from 'react';
import { apiRequest, newIdempotencyKey } from '../../utils/api.js';
import Status from '../Status.jsx';
import ResultBox from '../ResultBox.jsx';

export default function SheetsForm() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', notes: '' });
  const [status, setStatus] = useState(null);
  const [msg, setMsg] = useState('');
  const [result, setResult] = useState(null);
  const [key, setKey] = useState(null);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setStatus('error'); setMsg('Name is required.'); return; }
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(form.email)) { setStatus('error'); setMsg('Valid email is required.'); return; }
    const idempotencyKey = key || newIdempotencyKey();
    setKey(idempotencyKey);
    setStatus('loading'); setMsg('Creating sheet row...'); setResult(null);
    try {
      const data = await apiRequest('/api/data/sheets', { ...form, idempotencyKey });
      setStatus('success');
      setMsg(data.duplicate ? 'Duplicate submission detected.' : 'Google Sheets row created.');
      setResult(data.result);
    } catch (e2) {
      setStatus('error'); setMsg(e2.message || 'Automation failed.');
    }
  };

  return (
    <div className="auto-card">
      <h3>Google Sheets Automation</h3>
      <p className="desc">Submits information that Make.com writes as a new row in Google Sheets.</p>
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
        <div className="form-row">
          <div className="form-group">
            <label>Phone</label>
            <input className="input" name="phone" value={form.phone} onChange={onChange} />
          </div>
          <div className="form-group">
            <label>Company</label>
            <input className="input" name="company" value={form.company} onChange={onChange} />
          </div>
        </div>
        <div className="form-group">
          <label>Notes</label>
          <textarea className="textarea" name="notes" value={form.notes} onChange={onChange} />
        </div>
        <button className="btn btn-primary" type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Running...' : 'Run Automation'}
        </button>
      </form>
      <Status state={status} message={msg} />
      <ResultBox result={result} />
    </div>
  );
}
