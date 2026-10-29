import { FormEvent, useState } from 'react';
import { LockKeyhole, LogIn } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';

export function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('ChangeMe!2026');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Giriş başarısız');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={submit}>
        <div className="login-icon">
          <LockKeyhole size={28} />
        </div>
        <h1>HubERP Web 1.0</h1>
        <p>Şirket içi çok kullanıcılı ERP erişimi</p>
        <label>
          <span>Kullanıcı adı</span>
          <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
        </label>
        <label>
          <span>Şifre</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
          />
        </label>
        {error ? <div className="error-banner">{error}</div> : null}
        <button className="primary-button" disabled={busy}>
          <LogIn size={18} />
          Giriş Yap
        </button>
      </form>
    </div>
  );
}
