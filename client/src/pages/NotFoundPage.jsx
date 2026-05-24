import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="shell-container flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-light text-accent">
        <Compass className="h-8 w-8" />
      </div>
      <p className="section-eyebrow mt-6">404</p>
      <h1 className="font-display mt-2 text-4xl font-bold text-ink">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-ink-muted">
        This URL doesn&apos;t match any route in the ShopSync app.
      </p>
      <Link to="/" className="btn-primary mt-8">
        <ArrowLeft className="h-4 w-4" />
        Back home
      </Link>
    </div>
  );
}
