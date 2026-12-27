import { ArrowRight, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { safeExternalUrl } from '../../lib/portfolioHelpers';
import type { Profile } from '../../types/portfolio';
import { ProfileAvatar } from '../mobile-ui/ProfileAvatar';

interface HeroSectionProps {
  profile: Profile;
  onStartProject: () => void;
  onExploreWork: () => void;
}

export function HeroSection({
  profile,
  onStartProject,
  onExploreWork,
}: HeroSectionProps) {
  const { locale, t, pick } = useLanguage();
  const headline = pick(profile.headline_id, profile.headline_en);
  const subheadline = pick(profile.subheadline_id, profile.subheadline_en);
  const role = pick(profile.role_id, profile.role_en);

  // Highlight the blueprint's editorial accent phrase in Instrument Serif italic
  const accentPhrase = locale === 'id' ? 'Siap Pakai' : 'Launch-Ready';
  const headlineParts = headline.split(accentPhrase);
  const hasAccent = headlineParts.length > 1;

  const safeGithub = safeExternalUrl(profile.github_url);
  const safeLinkedin = safeExternalUrl(profile.linkedin_url);
  const safeEmail = profile.email ? `mailto:${profile.email.trim()}` : null;

  return (
    <section id="home" className="pt-8 pb-10 sm:pt-12 lg:pt-16 lg:pb-12">
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Primary Typographic Anchor */}
        <div className="flex flex-col justify-center lg:col-span-8">
          <div
            className="mb-4 inline-flex items-center gap-2 text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: profile.is_available ? '#22c55e' : '#f59e0b',
              }}
              aria-hidden="true"
            />
            <span>
              {profile.is_available ? t.header.available : t.header.busy}
            </span>
          </div>

          <h1
            className="font-display max-w-3xl font-bold leading-[1.08] tracking-tight"
            style={{
              fontSize: 'clamp(2.05rem, 4.4vw, 3.65rem)',
              textWrap: 'balance',
              color: 'var(--text-primary)',
            }}
          >
            {hasAccent ? (
              <>
                {headlineParts[0]}
                <span
                  className="font-serif-accent px-0.5 font-normal"
                  style={{ color: 'var(--accent-blue)' }}
                >
                  {accentPhrase}
                </span>
                {headlineParts.slice(1).join(accentPhrase)}
              </>
            ) : (
              headline
            )}
          </h1>

          <p
            className="mt-5 max-w-2xl text-[15px] leading-[1.68] sm:text-base"
            style={{ color: 'var(--text-secondary)' }}
          >
            {subheadline}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartProject}
              style={{
                backgroundColor: 'var(--accent-blue-strong)',
                boxShadow: '0 10px 26px -10px var(--accent-glow)',
              }}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium text-white transition-transform active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span>{t.hero.ctaPrimary}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.9} />
            </button>

            <button
              type="button"
              onClick={onExploreWork}
              style={{
                backgroundColor: 'var(--surface-card)',
                borderColor: 'var(--surface-border-strong)',
                color: 'var(--text-primary)',
              }}
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl border px-5 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              {t.hero.ctaSecondary}
            </button>
          </div>
        </div>

        {/* Right: Clean Single-Owner Profile Card */}
        <aside className="public-glass flex flex-col justify-between rounded-[22px] p-6 lg:col-span-4 lg:self-center">
          <div className="flex items-center gap-4">
            <ProfileAvatar
              src={profile.avatar_url}
              name={profile.full_name}
              sizeClass="h-18 w-18 ring-2 ring-white/10"
              textClass="text-xl"
              variant="public"
            />
            <div className="min-w-0">
              <p className="font-display truncate text-lg font-semibold leading-tight">
                {profile.full_name}
              </p>
              <p
                className="mt-1 text-xs leading-snug"
                style={{ color: 'var(--text-secondary)' }}
              >
                {role}
              </p>
              {profile.location ? (
                <p
                  className="mt-1.5 inline-flex items-center gap-1 text-xs"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.65} />
                  <span>{profile.location}</span>
                </p>
              ) : null}
            </div>
          </div>

          <div
            className="mt-5 grid grid-cols-2 gap-3 border-t pt-4 text-xs"
            style={{ borderColor: 'var(--surface-border)' }}
          >
            <div>
              <p style={{ color: 'var(--text-muted)' }}>
                {locale === 'id' ? 'Fokus Utama' : 'Core Focus'}
              </p>
              <p className="mt-0.5 font-medium" style={{ color: 'var(--text-primary)' }}>
                {locale === 'id' ? 'Web & MVP App' : 'Web & MVP Apps'}
              </p>
            </div>
            <div>
              <p style={{ color: 'var(--text-muted)' }}>
                {locale === 'id' ? 'Pengalaman' : 'Approach'}
              </p>
              <p className="mt-0.5 font-medium" style={{ color: 'var(--text-primary)' }}>
                {locale === 'id' ? 'Mobile-First' : 'Mobile-First'}
              </p>
            </div>
          </div>

          <div
            className="mt-5 border-t pt-4"
            style={{ borderColor: 'var(--surface-border)' }}
          >
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {t.hero.quickNote}
            </p>
            <div className="mt-3.5 flex items-center gap-2">
              {safeEmail ? (
                <a
                  href={safeEmail}
                  aria-label="Email"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors"
                  style={{
                    borderColor: 'var(--surface-border)',
                    color: 'var(--text-secondary)',
                    backgroundColor: 'var(--surface-subtle)',
                  }}
                >
                  <Mail className="h-4 w-4" strokeWidth={1.7} />
                </a>
              ) : null}
              {safeGithub ? (
                <a
                  href={safeGithub}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors"
                  style={{
                    borderColor: 'var(--surface-border)',
                    color: 'var(--text-secondary)',
                    backgroundColor: 'var(--surface-subtle)',
                  }}
                >
                  <Github className="h-4 w-4" strokeWidth={1.7} />
                </a>
              ) : null}
              {safeLinkedin ? (
                <a
                  href={safeLinkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors"
                  style={{
                    borderColor: 'var(--surface-border)',
                    color: 'var(--text-secondary)',
                    backgroundColor: 'var(--surface-subtle)',
                  }}
                >
                  <Linkedin className="h-4 w-4" strokeWidth={1.7} />
                </a>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
