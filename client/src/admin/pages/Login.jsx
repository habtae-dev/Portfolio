import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import LanguageSwitcher from '../../components/ui/LanguageSwitcher';
import { Field, Spinner } from '../ui';

export default function Login() {
  const { t } = useTranslation();
  const { user, ready, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');

  if (ready && user) return <Navigate to={location.state?.from || '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await login(email, password); navigate(location.state?.from || '/admin', { replace: true }); }
    catch (err) { setError(err.response?.status === 429 ? err.userMessage : t('admin.login.error')); }
    finally { setBusy(false); }
  };

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="absolute end-4 top-4"><LanguageSwitcher /></div>
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-hairline bg-paper p-8 shadow-soft">
        <h1 className="font-display text-3xl font-medium">{t('admin.login.title')}</h1>
        <p className="mt-1 text-ink-muted">{t('admin.login.subtitle')}</p>
        <div className="mt-7 space-y-4">
          <Field label={t('admin.login.email')}><input className="field" type="email" dir="ltr" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required data-autofocus autoFocus /></Field>
          <Field label={t('admin.login.password')}><input className="field" type="password" dir="ltr" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
        </div>
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary mt-6 w-full">{busy ? <Spinner /> : t('admin.login.submit')}</button>
        <Link to="/" className="mt-5 block text-center text-sm text-ink-muted hover:text-ink">{t('admin.login.back')}</Link>
      </form>
    </main>
  );
}
