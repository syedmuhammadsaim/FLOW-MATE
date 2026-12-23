import { useState } from 'react';
import { apiRequest, newIdempotencyKey } from '../../utils/api.js';
import Status from '../Status.jsx';
import ResultBox from '../ResultBox.jsx';

export default function AutoReply() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [tone, setTone] = useState('professional');
  const [status, setStatus] = useState(null);
  const [msg, setMsg] = useState('');
  const [result, setResult] = useState(null);
  const [key, setKey] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setStatus('error'); setMsg('Valid email is required.'); return; }
    if (!message.trim()) { setStatus('error'); setMsg('Message is required.'); return; }
    const idempotencyKey = key || newIdempotencyKey();
    setKey(idempotencyKey);
    setStatus('loading'); setMsg('Generating response...'); setResult(null);
    try {
      const data = await apiRequest('/api/communication/auto-reply', { email, message, tone, idempotencyKey });
      setStatus('success');
      setMsg(data.duplicate ? 'Duplicate submission detected.' : 'Auto-reply processed successfully.');
      setResult(data.result);
    } catch (e2) {
      setStatus('error'); setMsg(e2.message || 'Automation failed.');
    }
  };

  return (
    <div className="auto-card">
      <h3>Automatic Email Response</h3>
      <p className="desc">Processes a message and sends an appropriate email reply through Gmail after approval rules.</p>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label>Reply to email</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Incoming message</label>
          <textarea className="textarea" value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Tone</label>
          <select className="select" value={tone} onChange={(e) => setTone(e.target.value)}>
            <option value="professional">Professional</option>
            <option value="friendly">Friendly</option>
            <option value="concise">Concise</option>
          </select>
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
