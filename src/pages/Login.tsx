import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, LogIn, ShieldCheck } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useStore } from '../context/StoreContext';

export function Login() {
  const { t } = useLang();
  const { login, loginSuper, restaurants } = useStore();
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState<'owner' | 'super'>('owner');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (accountType === 'super') {
      if (loginSuper(email, password) === 'ok') {
        navigate('/super-admin');
      } else {
        setError(t('owner.err.invalid'));
      }
      return;
    }
    const result = login(email, password);
    if (result === 'ok') {
      const found = restaurants.find(
        (r) => r.ownerEmail.toLowerCase() === email.trim().toLowerCase()
      );
      navigate(found ? `/r/${found.slug}/admin` : '/');
    } else if (result === 'suspended') {
      setError(t('owner.err.suspended'));
    } else {
      setError(t('owner.err.invalid'));
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 pt-28 pb-20 sm:px-6">
      <div className="glass-card rounded-3xl p-6 sm:p-8 animate-fade-up">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-400">
            <ShieldCheck className="h-7 w-7" />
          </span>
          <h1 className="text-2xl font-extrabold">{t('owner.loginTitle')}</h1>
          <p className="mt-1 text-sm text-cream-300/75">{t('owner.loginSubtitle')}</p>
        </div>

        {/* Account type toggle */}
        <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-ember-900/50 p-1">
          {(['owner', 'super'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setAccountType(type);
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                accountType === type
                  ? 'bg-amber-400 text-ember-950 shadow-lg shadow-amber-900/40'
                  : 'text-cream-200 hover:bg-white/5'
              }`}
            >
              {type === 'owner' ? <Building2 className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
              {t(type === 'owner' ? 'owner.typeRestaurant' : 'owner.typeSuper')}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 animate-fade-in">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          <div>
            <label className="field-label">
              {t(accountType === 'super' ? 'owner.superEmail' : 'owner.email')}
            </label>
            <input
              className="field-input"
              dir="ltr"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={accountType === 'super' ? 'admin@digitalr.af' : 'owner@kabulpalace.af'}
            />
          </div>
          <div>
            <label className="field-label">
              {t(accountType === 'super' ? 'owner.superPassword' : 'owner.password')}
            </label>
            <input
              className="field-input"
              dir="ltr"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="btn-primary w-full !py-3">
            <LogIn className="h-5 w-5" />
            {t('owner.login')}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-white/10 bg-ember-900/40 px-4 py-3 text-center text-xs text-cream-300/70">
          <p className="font-semibold text-cream-200">Demo credentials</p>
          <p className="mt-1" dir="ltr">Super admin: admin@digitalr.af / admin123</p>
          <p dir="ltr">Owner: owner@kabulpalace.af / kabul123</p>
          <p dir="ltr">Owner: owner@shamama.af / shamama123</p>
        </div>

        <p className="mt-4 text-center text-xs text-cream-300/50">
          {t('nav.addRestaurant')}?{' '}
          <Link to="/add-restaurant" className="font-bold text-amber-400 hover:underline">
            {t('add.submit')}
          </Link>
        </p>
      </div>
    </div>
  );
}
