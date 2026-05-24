import { useState, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '@/context/auth.context.js';
import { ArrowLeft, LockKeyhole, LogIn, ShieldCheck } from 'lucide-react';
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
      // Placeholder auth until backend auth endpoint is ready
      // In production this will call auth.api.js login()
      if (email === 'admin@shopsync.local' && password === 'admin') {
        login('demo-token', { email });
        const from = location.state?.from?.pathname || '/admin';
        navigate(from, { replace: true });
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
    <div className="grid min-h-screen bg-slate-100 lg:grid-cols-[1fr_460px]">
      <section className="hidden items-center bg-slate-950 px-12 text-white lg:flex">
        <div className="max-w-xl">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-300 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to storefront
          </Link>
          <div className="mt-16 inline-flex h-14 w-14 items-center justify-center rounded-lg bg-accent">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-6 text-5xl font-black tracking-tight">Admin control starts here.</h1>
          <p className="mt-5 text-base leading-7 text-slate-300">
            The protected admin routing foundation is ready. Dashboard data,
            product management, duplicate resolution, logs, and category editing
            will plug into this shell in the next phases.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-slate-950 lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to storefront
          </Link>
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70">
            <div className="mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-accent/10 text-accent">
                <LockKeyhole className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-2xl font-black tracking-tight text-slate-950">
                Sign in to {brand.shopName}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Demo access is enabled until the backend auth route is ready.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md border border-red-100 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-bold text-slate-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-4 focus:ring-accent/10"
              placeholder="admin@shopsync.local"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-bold text-slate-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-accent focus:ring-4 focus:ring-accent/10"
              placeholder="admin"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-950 px-4 py-3 text-sm font-black text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
            <div className="mt-5 rounded-md bg-slate-50 p-3 text-xs font-semibold leading-5 text-slate-500">
              Demo credentials: admin@shopsync.local / admin
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
