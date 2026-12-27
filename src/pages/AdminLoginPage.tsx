import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Moon, Sun } from 'lucide-react';
import { DEMO_ADMIN_CODE, DEMO_ADMIN_EMAIL, useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { adminLoginSchema } from '../lib/validators';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isDemoMode, signIn } = useAuth();
  const { adminTheme, toggleAdminTheme } = useTheme();
  const { t, locale, setLocale } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleAutofillDemo = () => {
    setEmail(DEMO_ADMIN_EMAIL);
    setPassword(DEMO_ADMIN_CODE);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = adminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Periksa format email & sandi.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signIn(parsed.data.email, parsed.data.password);
      if (error) {
        setErrorMsg(error);
        return;
      }
      navigate('/admin', { replace: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--adm-card-subtle)',
    borderColor: 'var(--adm-border)',
    color: 'var(--adm-text-main)',
  };

  return (
    <div className="admin-canvas flex flex-col px-4 py-6">
      {/* Top Minimal Controls */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl px-2 text-xs font-medium transition-colors"
          style={{ color: 'var(--adm-text-body)' }}
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>{t.admin.backToSite}</span>
        </Link>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center rounded-lg border p-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--adm-card)',
              borderColor: 'var(--adm-border)',
            }}
          >
            {(['id', 'en'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLocale(lang)}
                className="min-h-[28px] rounded-md px-2 uppercase"
                style={{
                  backgroundColor: locale === lang ? 'var(--adm-accent-tint)' : 'transparent',
                  color: locale === lang ? 'var(--adm-accent)' : 'var(--adm-text-muted)',
                }}
              >
                {lang}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleAdminTheme}
            aria-label="Ganti tema dashboard"
            className="flex h-9 w-9 items-center justify-center rounded-xl border transition-colors"
            style={{
              backgroundColor: 'var(--adm-card)',
              borderColor: 'var(--adm-border)',
              color: 'var(--adm-text-body)',
            }}
          >
            {adminTheme === 'soft-light' ? (
              <Moon className="h-4 w-4" strokeWidth={1.8} />
            ) : (
              <Sun className="h-4 w-4" strokeWidth={1.8} />
            )}
          </button>
        </div>
      </div>

      {/* Soft Centered Card */}
      <main className="flex flex-1 items-center justify-center py-10">
        <div className="admin-card w-full max-w-md p-7 sm:p-8">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: 'var(--adm-accent-tint)',
                color: 'var(--adm-accent)',
              }}
            >
              <Lock className="h-5 w-5" strokeWidth={1.85} />
            </div>
            <div>
              <h1
                className="font-display text-xl font-semibold tracking-tight"
                style={{ color: 'var(--adm-text-main)' }}
              >
                {t.admin.loginTitle}
              </h1>
              <p className="text-xs" style={{ color: 'var(--adm-text-muted)' }}>
                {isDemoMode ? t.admin.demoBadge : t.admin.supabaseBadge}
              </p>
            </div>
          </div>

          <p
            className="mt-4 text-sm leading-relaxed"
            style={{ color: 'var(--adm-text-body)' }}
          >
            {t.admin.loginSubtitle}
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--adm-text-body)' }}
              >
                {t.admin.emailLabel}
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@domain.com"
                style={inputStyle}
                className="h-11 w-full rounded-xl border px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#637ae8]/40"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--adm-text-body)' }}
              >
                {t.admin.passwordLabel}
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={inputStyle}
                className="h-11 w-full rounded-xl border px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#637ae8]/40"
              />
            </div>

            {errorMsg ? (
              <p
                role="alert"
                className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--adm-danger-bg)',
                  color: 'var(--adm-danger-text)',
                }}
              >
                {errorMsg}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              style={{ backgroundColor: 'var(--adm-accent)' }}
              className="flex min-h-[46px] w-full items-center justify-center rounded-xl text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isSubmitting ? t.admin.signingIn : t.admin.signInBtn}
            </button>
          </form>

          {/* Shown strictly in Local Demo Mode; automatically hidden when Supabase is live */}
          {isDemoMode ? (
            <div
              className="mt-6 rounded-2xl border p-4"
              style={{
                backgroundColor: 'var(--adm-card-subtle)',
                borderColor: 'var(--adm-border)',
              }}
            >
              <p className="text-xs font-semibold" style={{ color: 'var(--adm-text-main)' }}>
                {t.admin.demoHintTitle}
              </p>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--adm-text-body)' }}>
                {t.admin.demoHintDesc}
              </p>
              <div
                className="font-mono-tag mt-2.5 space-y-1 text-[11px]"
                style={{ color: 'var(--adm-text-main)' }}
              >
                <p>Email: {DEMO_ADMIN_EMAIL}</p>
                <p>Pass: {DEMO_ADMIN_CODE}</p>
              </div>
              <button
                type="button"
                onClick={handleAutofillDemo}
                style={{
                  backgroundColor: 'var(--adm-accent-tint)',
                  color: 'var(--adm-accent)',
                }}
                className="mt-3 min-h-[38px] w-full rounded-xl text-xs font-medium transition-opacity hover:opacity-90"
              >
                {t.admin.demoUseBtn}
              </button>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
