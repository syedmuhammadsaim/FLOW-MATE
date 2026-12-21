import { useState } from 'react';
import { apiRequest, newIdempotencyKey } from '../../utils/api.js';
import Status from '../Status.jsx';
import ResultBox from '../ResultBox.jsx';

const OPS = [
  { value: 'summarize', label: 'Summarize' },
  { value: 'write', label: 'Write' },
  { value: 'improve', label: 'Improve' },
];

export default function AiTool() {
  const [operation, setOperation] = useState('summarize');
  const [text, setText] = useState('');
  const [tone, setTone] = useState('');
  const [length, setLength] = useState('medium');
  const [status, setStatus] = useState(null);
  const [msg, setMsg] = useState('');
  const [result, setResult] = useState(null);
  const [key, setKey] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) { setStatus('error'); setMsg('Text is required.'); return; }
    const idempotencyKey = key || newIdempotencyKey();
    setKey(idempotencyKey);
    setStatus('loading'); setMsg('Processing with AI...'); setResult(null);
    try {
      const data = await apiRequest('/api/ai/process', {
        operation,
        text,
        options: { tone: tone || undefined, length, language: 'English' },
        idempotencyKey,
      });
      setStatus('success');
      setMsg(data.duplicate ? 'Duplicate submission detected.' : 'AI request completed.');
      setResult(data.result);
    } catch (e2) {
      setStatus('error'); setMsg(e2.message || 'Automation failed.');
    }
  };

  return (
    <div className="auto-card">
      <h3>AI Automation</h3>
      <p className="desc">Summarize, write or improve text via Gemini through Make.com.</p>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label>Operation</label>
          <select className="select" value={operation} onChange={(e) => setOperation(e.target.value)}>
            {OPS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Input text</label>
          <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter text here..." />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Tone (optional)</label>
            <input className="input" value={tone} onChange={(e) => setTone(e.target.value)} placeholder="e.g. professional" />
          </div>
          <div className="form-group">
            <label>Length</label>
            <select className="select" value={length} onChange={(e) => setLength(e.target.value)}>
              <option value="short">Short</option>
              <option value="medium">Medium</option>
              <option value="long">Long</option>
            </select>
          </div>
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
