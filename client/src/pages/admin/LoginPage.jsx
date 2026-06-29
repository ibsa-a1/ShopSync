import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, LockKeyhole, LogIn } from 'lucide-react';
import brand from '@/brand.config.js';
import { useAuth } from '@/hooks/useAuth.js';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await login(email, password);
      navigate(location.state?.from?.pathname || '/admin', { replace: true });
    } catch (err) {
      setFormError(err.message);
    }
  };

  const displayError = formError || error;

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
              Sign in with your admin credentials.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {displayError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {displayError}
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
                  placeholder="admin@yourdomain.com"
                />
              </div>
              <div>
                <label htmlFor="password" className="text-sm font-semibold text-ink">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field w-full"
                    placeholder="••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                <LogIn className="h-4 w-4" />
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
