import { useState } from 'react';
import { apiRequest, newIdempotencyKey } from '../../utils/api.js';
import Status from '../Status.jsx';
import ResultBox from '../ResultBox.jsx';

export default function DataProcessForm() {
  const [jsonText, setJsonText] = useState('[{"name":"Jane Doe","email":"jane@example.com","amount":42}]');
  const [status, setStatus] = useState(null);
  const [msg, setMsg] = useState('');
  const [result, setResult] = useState(null);
  const [key, setKey] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    let records;
    try {
      records = JSON.parse(jsonText);
      if (!Array.isArray(records) || records.length === 0) throw new Error('Must be a non-empty array.');
    } catch (err) {
      setStatus('error'); setMsg(`Invalid JSON: ${err.message}`); return;
    }
    const idempotencyKey = key || newIdempotencyKey();
    setKey(idempotencyKey);
    setStatus('loading'); setMsg('Processing data...'); setResult(null);
    try {
      const data = await apiRequest('/api/data/process', { records, idempotencyKey });
      setStatus('success');
      setMsg(data.duplicate ? 'Duplicate submission detected.' : 'Data processed and saved.');
      setResult(data.result);
    } catch (e2) {
      setStatus('error'); setMsg(e2.message || 'Automation failed.');
    }
  };

  return (
    <div className="auto-card">
      <h3>Automatic Data Processing</h3>
      <p className="desc">Validates structured records and saves the result to Google Sheets.</p>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label>Records (JSON array)</label>
          <textarea className="textarea" value={jsonText} onChange={(e) => setJsonText(e.target.value)} style={{ minHeight: 140, fontFamily: 'monospace' }} />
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
