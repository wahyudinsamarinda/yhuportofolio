import { Link } from 'react-router-dom';
import { ExternalLink, LogOut, RotateCcw, type LucideIcon } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export interface AdminTabDef {
  id: 'profile' | 'pinned' | 'projects' | 'inbox';
  label: string;
  icon: LucideIcon;
  badgeCount?: number;
}

interface SoftSidebarProps {
  brandName: string;
  tabs: AdminTabDef[];
  activeTab: AdminTabDef['id'];
  onSelect: (id: AdminTabDef['id']) => void;
  isDemoMode: boolean;
  onResetDemo: () => void;
  onLogout: () => void;
}

export function SoftSidebar({
  brandName,
  tabs,
  activeTab,
  onSelect,
  isDemoMode,
  onResetDemo,
  onLogout,
}: SoftSidebarProps) {
  const { t } = useLanguage();

  return (
    <aside
      className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r px-4 py-5 lg:flex"
      style={{
        backgroundColor: 'var(--adm-card)',
        borderColor: 'var(--adm-border)',
      }}
    >
      <div>
        <div className="px-2">
          <p
            className="font-display truncate text-base font-semibold tracking-tight"
            style={{ color: 'var(--adm-text-main)' }}
          >
            {brandName}
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--adm-text-muted)' }}>
            {isDemoMode ? t.admin.demoBadge : t.admin.supabaseBadge}
          </p>
        </div>

        <nav className="mt-7 space-y-1" aria-label="Admin sidebar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelect(tab.id)}
                className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-sm font-medium transition-colors"
                style={{
                  backgroundColor: active ? 'var(--adm-accent-tint)' : 'transparent',
                  color: active ? 'var(--adm-accent)' : 'var(--adm-text-body)',
                }}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2 : 1.75} />
                  <span className="truncate">{tab.label}</span>
                </span>
                {tab.badgeCount && tab.badgeCount > 0 ? (
                  <span
                    className="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold text-white tabular-nums"
                    style={{ backgroundColor: 'var(--adm-accent)' }}
                  >
                    {tab.badgeCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      <div
        className="space-y-1.5 border-t pt-4"
        style={{ borderColor: 'var(--adm-border)' }}
      >
        <Link
          to="/"
          className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-3 text-xs font-medium transition-colors"
          style={{ color: 'var(--adm-text-body)' }}
        >
          <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
          <span>{t.admin.viewWeb}</span>
        </Link>

        {isDemoMode ? (
          <button
            type="button"
            onClick={onResetDemo}
            className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-3 text-xs font-medium transition-colors"
            style={{ color: 'var(--adm-warn-text)' }}
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            <span>{t.admin.resetDemo}</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-3 text-xs font-medium transition-colors"
          style={{ color: 'var(--adm-danger-text)' }}
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
          <span>{t.admin.logout}</span>
        </button>
      </div>
    </aside>
  );
}
