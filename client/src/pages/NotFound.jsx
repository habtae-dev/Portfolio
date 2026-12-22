import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-6 text-center">
      <div>
        <p className="font-display text-7xl font-light">404</p>
        <p className="mt-3 text-ink-soft">This page doesn't exist.</p>
        <Link to="/" className="btn-primary mt-8">Back to home</Link>
      </div>
    </main>
  );
}
