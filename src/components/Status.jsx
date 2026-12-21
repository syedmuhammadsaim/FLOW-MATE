export default function Status({ state, message }) {
  if (!state) return null;
  const cls = state === 'loading' ? 'loading' : state === 'success' ? 'success' : 'error';
  return (
    <div className={`status ${cls}`}>
      {state === 'loading' && <span className="spinner" />}
      <span>{message}</span>
    </div>
  );
}
