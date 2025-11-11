import { useState } from 'react';
import { useAuth } from './AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError('Salasanat eivät täsmää');
      return;
    }
    setLoading(true);
    try {
      await register(email, password, name);
      navigate('/'); // auto-login after registration
    } catch {
      setError('Rekisteröinti epäonnistui. Käyttäjä saattaa olla jo olemassa.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title">Luo käyttäjätili</h2>
          {error && <div className="alert alert-error mt-2">{error}</div>}

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <input
              type="text"
              className="input input-bordered w-full"
              placeholder="Nimi (valinnainen)"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              type="email"
              className="input input-bordered w-full"
              placeholder="Sähköposti"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              className="input input-bordered w-full"
              placeholder="Salasana"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <input
              type="password"
              className="input input-bordered w-full"
              placeholder="Vahvista salasana"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
            <button
              type="submit"
              className={`btn btn-primary w-full ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? 'Luodaan...' : 'Rekisteröidy'}
            </button>
          </form>

          <p className="text-sm mt-3 text-center">
            Onko sinulla jo tili?{' '}
            <Link to="/login" className="link link-primary">
              Kirjaudu sisään
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
