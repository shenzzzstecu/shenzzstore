import { FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Button } from '../../components/ui/Button';

export default function AdminLogin() {
  const { session, isAdmin, loading, signIn } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && session && isAdmin) {
    const state = location.state as { from?: { pathname: string } } | null;
    const from = state?.from?.pathname ?? '/admin';
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error: signInError } = await signIn(email, password);
    setSubmitting(false);
    if (signInError) {
      setError('Email atau password salah.');
      return;
    }
    navigate('/admin', { replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-6">
      <div className="w-full max-w-sm border border-surfaceline bg-surface p-8">
        <p className="font-body text-xs uppercase tracking-[0.2em] text-blue-glow/80">Admin Area</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-paper">Masuk ke Dashboard</h1>
        <p className="mt-2 text-sm text-muted">
          Khusus owner SHENZZSTORE. Akun dibuat lewat Supabase, bukan tertanam di kode.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-xs text-muted">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="border border-surfaceline bg-black px-3 py-2.5 text-sm text-paper outline-none focus:border-blue-glow"
              autoComplete="username"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-left">
            <span className="text-xs text-muted">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="border border-surfaceline bg-black px-3 py-2.5 text-sm text-paper outline-none focus:border-blue-glow"
              autoComplete="current-password"
            />
          </label>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <Button type="submit" variant="primary" disabled={submitting} className="mt-2 w-full">
            {submitting ? 'Memeriksa...' : 'MASUK'}
          </Button>
        </form>
      </div>
    </div>
  );
}
