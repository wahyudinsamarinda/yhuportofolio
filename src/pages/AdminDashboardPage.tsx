import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  Inbox,
  Layers,
  LogOut,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../i18n/LanguageContext';
import { BottomNav, type BottomNavItem } from '../components/mobile-ui/BottomNav';
import { FloatingActionButton } from '../components/mobile-ui/FloatingActionButton';
import { PullToRefresh } from '../components/mobile-ui/PullToRefresh';
import { StickyHeader } from '../components/mobile-ui/StickyHeader';
import { SwipeToast } from '../components/mobile-ui/SwipeToast';
import { InboxAndUpdatesEditor } from '../components/admin/InboxAndUpdatesEditor';
import { PinnedEditor } from '../components/admin/PinnedEditor';
import { ProfileEditor } from '../components/admin/ProfileEditor';
import { ProjectsEditor } from '../components/admin/ProjectsEditor';
import { SoftSidebar, type AdminTabDef } from '../components/admin/SoftSidebar';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, isDemoMode, signOut } = useAuth();
  const { adminTheme, toggleAdminTheme } = useTheme();
  const { locale, t, setLocale } = useLanguage();
  const { store, saveStatus, refreshData, resetDemoData } = useData();

  const [activeTab, setActiveTab] = useState<AdminTabDef['id']>('profile');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [createProjectTrigger, setCreateProjectTrigger] = useState(0);

  const unreadCount = store.messages.filter((m) => !m.is_read).length;
  const publishedCount = store.projects.filter((p) => p.is_published).length;
  const draftCount = store.projects.length - publishedCount;

  const tabs: AdminTabDef[] = useMemo(
    () => [
      { id: 'profile', label: t.admin.tabs.profile, icon: UserCircle2 },
      { id: 'pinned', label: t.admin.tabs.pinned, icon: Layers },
      { id: 'projects', label: t.admin.tabs.projects, icon: FolderKanban },
      {
        id: 'inbox',
        label: t.admin.tabs.inbox,
        icon: Inbox,
        badgeCount: unreadCount,
      },
    ],
    [t, unreadCount]
  );

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const handleResetDemo = () => {
    resetDemoData();
    setToastMsg('Data demo dikembalikan ke bawaan');
  };

  const mobileNavItems: BottomNavItem[] = useMemo(
    () => [
      { id: 'profile', label: locale === 'id' ? 'Profil' : 'Profile', icon: UserCircle2 },
      { id: 'pinned', label: locale === 'id' ? 'Sorotan' : 'Featured', icon: Layers },
      { id: 'projects', label: locale === 'id' ? 'Proyek' : 'Projects', icon: FolderKanban },
      {
        id: 'inbox',
        label: locale === 'id' ? 'Pesan' : 'Inbox',
        icon: Inbox,
        badgeCount: unreadCount,
      },
      { id: 'logout', label: t.admin.logout, icon: LogOut },
    ],
    [locale, unreadCount, t.admin.logout]
  );

  if (isLoading) {
    return (
      <div className="admin-canvas flex items-center justify-center p-6">
        <p className="text-sm" style={{ color: 'var(--adm-text-muted)' }}>
          Memuat sesi...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const activeTabLabel = tabs.find((tab) => tab.id === activeTab)?.label ?? '';

  return (
    <div className="admin-canvas flex">
      {/* Desktop Soft Sidebar */}
      <SoftSidebar
        brandName={store.profile.full_name}
        tabs={tabs}
        activeTab={activeTab}
        onSelect={setActiveTab}
        isDemoMode={isDemoMode}
        onResetDemo={handleResetDemo}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Admin Header */}
        <StickyHeader variant="admin">
          <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <h1
                className="font-display truncate text-base font-semibold tracking-tight sm:text-lg"
                style={{ color: 'var(--adm-text-main)' }}
              >
                {activeTabLabel}
              </h1>
              {saveStatus !== 'idle' ? (
                <span
                  className="hidden items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-medium sm:inline-flex"
                  style={{
                    backgroundColor: 'var(--adm-ok-bg)',
                    color: 'var(--adm-ok-text)',
                  }}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  <span>{saveStatus === 'saving' ? t.admin.saving : t.admin.saved}</span>
                </span>
              ) : null}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* ID | EN */}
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

              {/* Soft Light / Soft Dark Toggle */}
              <button
                type="button"
                onClick={toggleAdminTheme}
                aria-label={
                  adminTheme === 'soft-light' ? t.admin.themeSoftDark : t.admin.themeSoftLight
                }
                title={
                  adminTheme === 'soft-light' ? t.admin.themeSoftDark : t.admin.themeSoftLight
                }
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

              {/* View Site */}
              <Link
                to="/"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-medium whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--adm-card)',
                  borderColor: 'var(--adm-border)',
                  color: 'var(--adm-text-main)',
                }}
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span className="hidden sm:inline">{t.admin.viewWeb}</span>
              </Link>
            </div>
          </div>
        </StickyHeader>

        <SwipeToast
          message={toastMsg}
          onDismiss={() => setToastMsg(null)}
          variant="admin"
        />

        <PullToRefresh
          onRefresh={async () => {
            await refreshData();
            setToastMsg('Data & kotak masuk disegarkan');
          }}
          pullLabel={t.projects.pullToRefresh}
          releaseLabel={t.projects.releaseToRefresh}
          refreshingLabel={t.projects.refreshing}
          variant="admin"
        >
          <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:pb-12">
            {/* Soft KPI Summary Strip */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <div className="admin-card p-4 sm:p-5">
                <p className="text-xs font-medium" style={{ color: 'var(--adm-text-muted)' }}>
                  {t.admin.kpi.projects}
                </p>
                <p
                  className="font-display mt-1.5 text-2xl font-semibold tabular-nums"
                  style={{ color: 'var(--adm-text-main)' }}
                >
                  {publishedCount}
                </p>
              </div>
              <div className="admin-card p-4 sm:p-5">
                <p className="text-xs font-medium" style={{ color: 'var(--adm-text-muted)' }}>
                  {t.admin.kpi.drafts}
                </p>
                <p
                  className="font-display mt-1.5 text-2xl font-semibold tabular-nums"
                  style={{ color: 'var(--adm-text-main)' }}
                >
                  {draftCount}
                </p>
              </div>
              <div className="admin-card p-4 sm:p-5">
                <p className="text-xs font-medium" style={{ color: 'var(--adm-text-muted)' }}>
                  {t.admin.kpi.pinned}
                </p>
                <p
                  className="font-display mt-1.5 text-2xl font-semibold tabular-nums"
                  style={{ color: 'var(--adm-text-main)' }}
                >
                  {store.pinned_items.length}
                </p>
              </div>
              <div className="admin-card p-4 sm:p-5">
                <p className="text-xs font-medium" style={{ color: 'var(--adm-text-muted)' }}>
                  {t.admin.kpi.unread}
                </p>
                <p
                  className="font-display mt-1.5 text-2xl font-semibold tabular-nums"
                  style={{
                    color: unreadCount > 0 ? 'var(--adm-accent)' : 'var(--adm-text-main)',
                  }}
                >
                  {unreadCount}
                </p>
              </div>
            </div>

            {/* Active Tab Body */}
            {activeTab === 'profile' ? <ProfileEditor onNotify={setToastMsg} /> : null}
            {activeTab === 'pinned' ? <PinnedEditor onNotify={setToastMsg} /> : null}
            {activeTab === 'projects' ? (
              <ProjectsEditor
                onNotify={setToastMsg}
                externalCreateTrigger={createProjectTrigger}
              />
            ) : null}
            {activeTab === 'inbox' ? <InboxAndUpdatesEditor onNotify={setToastMsg} /> : null}

            {/* Mobile-only Reset Demo trigger */}
            {isDemoMode ? (
              <div className="flex justify-center pt-2 lg:hidden">
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--adm-warn-bg)',
                    color: 'var(--adm-warn-text)',
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>{t.admin.resetDemo}</span>
                </button>
              </div>
            ) : null}
          </main>
        </PullToRefresh>
      </div>

      {/* Mobile Bottom Nav */}
      <BottomNav
        items={mobileNavItems}
        activeId={activeTab}
        onSelect={(id) => {
          if (id === 'logout') {
            void handleLogout();
          } else {
            setActiveTab(id as AdminTabDef['id']);
          }
        }}
        layoutId="admin-bottom-nav-pill"
        variant="admin"
        ariaLabel="Navigasi Admin"
      />

      {/* Admin FAB: + Proyek (mobile quick action) */}
      <div className="lg:hidden">
        <FloatingActionButton
          label={locale === 'id' ? 'Proyek' : 'Project'}
          icon={Plus}
          variant="admin"
          onClick={() => {
            setActiveTab('projects');
            setCreateProjectTrigger((n) => n + 1);
          }}
        />
      </div>
    </div>
  );
}
