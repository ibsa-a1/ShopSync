import { useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '@/context/auth.context.js';
import { ArrowLeft, LockKeyhole, LogIn } from 'lucide-react';
import brand from '@/brand.config.js';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (email === 'admin@shopsync.local' && password === 'admin') {
        login('demo-token', { email });
        navigate(location.state?.from?.pathname || '/admin', { replace: true });
      } else {
        setError('Invalid credentials. Use admin@shopsync.local / admin');
      }
    } catch {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-ink via-slate-900 to-accent-dark p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-20 top-20 h-64 w-64 rounded-full bg-accent/30 blur-3xl" />
        <Link to="/" className="relative inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Back to store
        </Link>
        <div className="relative max-w-md">
          <p className="text-xs font-bold uppercase tracking-widest text-accent-light">Admin</p>
          <h1 className="font-display mt-4 text-4xl font-bold leading-tight">
            Manage your shop in one place.
          </h1>
          <p className="mt-4 text-slate-300">
            Products, duplicates, sync logs, and categories — all behind secure login.
          </p>
        </div>
        <p className="relative text-sm text-slate-500">{brand.shopName}</p>
      </section>

      <section className="flex items-center justify-center bg-surface p-6">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-ink-muted lg:hidden">
            <ArrowLeft className="h-4 w-4" />
            Back to store
          </Link>
          <div className="card-surface p-8">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-light text-accent">
              <LockKeyhole className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-ink">Sign in</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Demo login until <span className="font-medium">/api/auth/login</span> is ready.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="email" className="text-sm font-semibold text-ink">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field mt-1.5"
                  placeholder="admin@shopsync.local"
                />
              </div>
              <div>
                <label htmlFor="password" className="text-sm font-semibold text-ink">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field mt-1.5"
                  placeholder="••••••"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                <LogIn className="h-4 w-4" />
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
            <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-ink-muted">
              Demo: admin@shopsync.local / admin
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
