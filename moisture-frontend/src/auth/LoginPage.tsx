import { useState } from 'react';
import { useAuth } from './AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await login(email, password);
      nav('/');
    } catch (e: any) {
      setErr('Virheellinen tunnus tai salasana');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <div className="card w-full max-w-md bg-base-100 shadow">
        <div className="card-body">
          <h2 className="card-title">Kirjaudu</h2>
          {err && <div className="alert alert-error">{err}</div>}
          <form className="space-y-3" onSubmit={submit}>
            <input
              className="input input-bordered w-full"
              placeholder="Sähköposti"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              className="input input-bordered w-full"
              type="password"
              placeholder="Salasana"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="card-actions justify-end">
              <button
                className={`btn btn-primary ${busy ? 'loading' : ''}`}
                disabled={busy}
              >
                Kirjaudu
              </button>
            </div>
          </form>
          <p className="text-sm">
            Ei tiliä?{' '}
            <Link to="/register" className="link">
              Rekisteröidy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
