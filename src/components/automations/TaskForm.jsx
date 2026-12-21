import { useState } from 'react';
import { apiRequest, newIdempotencyKey } from '../../utils/api.js';
import Status from '../Status.jsx';
import ResultBox from '../ResultBox.jsx';

export default function TaskForm() {
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '', assignee: '' });
  const [status, setStatus] = useState(null);
  const [msg, setMsg] = useState('');
  const [result, setResult] = useState(null);
  const [key, setKey] = useState(null);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setStatus('error'); setMsg('Task title is required.'); return; }
    const idempotencyKey = key || newIdempotencyKey();
    setKey(idempotencyKey);
    setStatus('loading'); setMsg('Sending task notification...'); setResult(null);
    try {
      const data = await apiRequest('/api/data/task', { ...form, idempotencyKey });
      setStatus('success');
      setMsg(data.duplicate ? 'Duplicate submission detected.' : 'Task notification sent.');
      setResult(data.result);
    } catch (e2) {
      setStatus('error'); setMsg(e2.message || 'Automation failed.');
    }
  };

  return (
    <div className="auto-card">
      <h3>Task Notifications</h3>
      <p className="desc">Creates a task and sends a real notification through the configured service.</p>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input className="input" name="title" value={form.title} onChange={onChange} />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea className="textarea" name="description" value={form.description} onChange={onChange} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Priority</label>
            <select className="select" name="priority" value={form.priority} onChange={onChange}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="form-group">
            <label>Due date</label>
            <input className="input" name="dueDate" type="date" value={form.dueDate} onChange={onChange} />
          </div>
        </div>
        <div className="form-group">
          <label>Assignee</label>
          <input className="input" name="assignee" value={form.assignee} onChange={onChange} />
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
