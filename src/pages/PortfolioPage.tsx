import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Home,
  Layers,
  Lock,
  MessageCircle,
  Moon,
  Send,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useData } from '../context/DataContext';
import { useLanguage } from '../i18n/LanguageContext';
import { buildWhatsAppUrl } from '../lib/portfolioHelpers';
import type { PublicTheme } from '../types/portfolio';
import { BottomNav, type BottomNavItem } from '../components/mobile-ui/BottomNav';
import { BottomSheet } from '../components/mobile-ui/BottomSheet';
import { FloatingActionButton } from '../components/mobile-ui/FloatingActionButton';
import { ProfileAvatar } from '../components/mobile-ui/ProfileAvatar';
import { PullToRefresh } from '../components/mobile-ui/PullToRefresh';
import { StickyHeader } from '../components/mobile-ui/StickyHeader';
import { SwipeToast } from '../components/mobile-ui/SwipeToast';
import { AboutSection } from '../components/public/AboutSection';
import { HeroSection } from '../components/public/HeroSection';
import { PinnedCard } from '../components/public/PinnedCard';
import { ProjectCarouselSection } from '../components/public/ProjectCarouselSection';
import { QuickMessageBar } from '../components/public/QuickMessageBar';
import { UpdatesFeed } from '../components/public/UpdatesFeed';

export function PortfolioPage() {
  const { publicTheme, setPublicTheme } = useTheme();
  const { locale, t, setLocale } = useLanguage();
  const { store, isRefreshing, refreshData, submitMessage } = useData();

  const [activeNav, setActiveNav] = useState('home');
  const [contactSheetOpen, setContactSheetOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const navItems: BottomNavItem[] = useMemo(
    () => [
      { id: 'home', label: t.nav.home, icon: Home },
      { id: 'projects', label: t.nav.projects, icon: Briefcase },
      { id: 'services', label: t.nav.services, icon: Layers },
      { id: 'about', label: t.nav.about, icon: User },
      { id: 'contact', label: t.nav.contact, icon: Send },
    ],
    [t]
  );

  // Sync active navigation indicator on scroll
  useEffect(() => {
    const sectionIds = ['home', 'services', 'projects', 'about', 'contact'];
    const handleScroll = () => {
      const marker = window.scrollY + 180;
      let current = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= marker) {
          current = id;
        }
      }
      setActiveNav(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = useCallback((id: string) => {
    setActiveNav(id);
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleRefresh = useCallback(async () => {
    await refreshData();
    setToastMessage(t.projects.refreshed);
  }, [refreshData, t.projects.refreshed]);

  const themeOptions: { id: PublicTheme; label: string; icon: typeof Moon }[] = [
    { id: 'navy', label: t.header.themeNavy, icon: Sparkles },
    { id: 'black', label: t.header.themeBlack, icon: Moon },
    { id: 'light', label: t.header.themeLight, icon: Sun },
  ];

  const whatsappUrl = buildWhatsAppUrl(
    store.profile.whatsapp,
    locale === 'id'
      ? `Halo ${store.profile.full_name}, saya tertarik mendiskusikan proyek website.`
      : `Hi ${store.profile.full_name}, I'd like to discuss a website project.`
  );

  return (
    <div className="public-canvas">
      {/* 1. Sticky Header (glass blur after scrollY > 24px) */}
      <StickyHeader variant="public">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex min-w-0 items-center gap-2.5 text-left whitespace-nowrap shrink-0"
          >
            <ProfileAvatar
              src={store.profile.avatar_url}
              name={store.profile.full_name}
              sizeClass="h-8 w-8"
              textClass="text-xs"
              variant="public"
            />
            <span className="font-display truncate text-sm font-semibold sm:text-[15px]">
              {store.profile.full_name}
            </span>
          </button>

          {/* Desktop Text Nav */}
          <nav
            aria-label="Navigasi desktop"
            className="hidden items-center gap-6 text-sm font-medium lg:flex"
          >
            {navItems.slice(1).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="transition-colors whitespace-nowrap shrink-0"
                style={{
                  color:
                    activeNav === item.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Bilingual ID|EN & 3-Theme Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* ID | EN */}
            <div
              role="group"
              aria-label={t.header.languageLabel}
              className="flex items-center rounded-lg border p-0.5 text-[11px] font-medium"
              style={{
                backgroundColor: 'var(--surface-subtle)',
                borderColor: 'var(--surface-border)',
              }}
            >
              {(['id', 'en'] as const).map((lang) => {
                const active = locale === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLocale(lang)}
                    aria-pressed={active}
                    className="min-h-[28px] rounded-md px-2 uppercase transition-colors whitespace-nowrap"
                    style={{
                      backgroundColor: active ? 'var(--accent-blue-strong)' : 'transparent',
                      color: active ? '#ffffff' : 'var(--text-secondary)',
                    }}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>

            {/* Theme: Navy / OLED Black / Light */}
            <div
              role="group"
              aria-label={t.header.themeLabel}
              className="flex items-center rounded-lg border p-0.5"
              style={{
                backgroundColor: 'var(--surface-subtle)',
                borderColor: 'var(--surface-border)',
              }}
            >
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = publicTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPublicTheme(opt.id)}
                    aria-label={`${t.header.themeLabel}: ${opt.label}`}
                    aria-pressed={active}
                    title={opt.label}
                    className="flex h-7 w-7 items-center justify-center rounded-md transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-tint)' : 'transparent',
                      color: active ? 'var(--accent-blue)' : 'var(--text-muted)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.85} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </StickyHeader>

      {/* Swipe-to-dismiss Toast */}
      <SwipeToast
        message={toastMessage}
        onDismiss={() => setToastMessage(null)}
        variant="public"
      />

      {/* 2. Pull to Refresh Container */}
      <PullToRefresh
        onRefresh={handleRefresh}
        pullLabel={t.projects.pullToRefresh}
        releaseLabel={t.projects.releaseToRefresh}
        refreshingLabel={t.projects.refreshing}
        variant="public"
      >
        <main className="mx-auto max-w-6xl px-4 pb-28 sm:px-6 lg:pb-16">
          <HeroSection
            profile={store.profile}
            onStartProject={() => setContactSheetOpen(true)}
            onExploreWork={() => scrollToSection('projects')}
          />

          <PinnedCard items={store.pinned_items} />

          <ProjectCarouselSection
            projects={store.projects}
            isRefreshing={isRefreshing}
          />

          <AboutSection profile={store.profile} />

          <UpdatesFeed items={store.updates_feed} />

          {/* Recessed Quick Message Bar above footer */}
          <section id="contact" className="scroll-mt-16 pt-8 pb-4 lg:pt-10">
            <div className="public-glass rounded-[22px] p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <h2 className="font-display text-2xl font-semibold tracking-tight">
                    {t.contact.sectionTitle}
                  </h2>
                  <p
                    className="mt-2.5 text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.contact.sectionSubtitle}
                  </p>
                  <div className="mt-5">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 text-xs font-medium transition-colors"
                      style={{
                        borderColor: 'var(--surface-border-strong)',
                        backgroundColor: 'var(--surface-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
                      <span>{t.contact.whatsappCta}</span>
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <QuickMessageBar
                    onSubmitMessage={submitMessage}
                    onSuccess={() => setToastMessage(t.contact.successToast)}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Quiet Footer with subtle Admin Lock icon */}
          <footer
            className="mt-10 flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center"
            style={{
              borderColor: 'var(--surface-border)',
              color: 'var(--text-muted)',
            }}
          >
            <p>
              © {new Date().getFullYear()} {store.profile.full_name} · {t.footer.rights}
            </p>
            <div className="flex items-center gap-4">
              <span>{t.footer.builtNote}</span>
              <Link
                to="/admin/login"
                aria-label={t.footer.adminLink}
                title={t.footer.adminLink}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors hover:opacity-100 opacity-75"
                style={{
                  borderColor: 'var(--surface-border)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Lock className="h-3.5 w-3.5" strokeWidth={1.8} />
              </Link>
            </div>
          </footer>
        </main>
      </PullToRefresh>

      {/* 3. Mobile Bottom Navigation (layoutId Framer Motion) */}
      <BottomNav
        items={navItems}
        activeId={activeNav}
        onSelect={scrollToSection}
        layoutId="public-bottom-nav-pill"
        variant="public"
      />

      {/* 4. Floating Action Button (FAB) */}
      <FloatingActionButton
        label={t.contact.fabLabel}
        icon={MessageCircle}
        onClick={() => setContactSheetOpen(true)}
        variant="public"
      />

      {/* 5. Quick Contact Bottom Sheet */}
      <BottomSheet
        isOpen={contactSheetOpen}
        onClose={() => setContactSheetOpen(false)}
        title={t.contact.sheetTitle}
        subtitle={t.hero.quickNote}
        dragHint={t.projects.dragHint}
        closeLabel={t.projects.closeSheet}
        variant="public"
      >
        <div className="space-y-5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              backgroundColor: 'var(--ok-bg)',
              color: 'var(--ok-text)',
              borderColor: 'var(--surface-border)',
            }}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-opacity hover:opacity-90"
          >
            <MessageCircle className="h-4.5 w-4.5" strokeWidth={1.9} />
            <span>{t.contact.whatsappCta}</span>
          </a>

          <div
            className="border-t pt-4"
            style={{ borderColor: 'var(--surface-border)' }}
          >
            <QuickMessageBar
              compact
              onSubmitMessage={submitMessage}
              onSuccess={() => {
                setContactSheetOpen(false);
                setToastMessage(t.contact.successToast);
              }}
            />
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
