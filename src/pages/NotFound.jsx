import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container" style={{ textAlign: 'center' }}>
        <h1>404</h1>
        <p className="text-muted">Page not found.</p>
        <Link to="/" className="btn btn-primary mt-2">Go Home</Link>
      </div>
    </section>
  );
}
