import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

export interface BottomNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badgeCount?: number;
}

interface BottomNavProps {
  items: BottomNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  layoutId?: string;
  variant?: 'public' | 'admin';
  ariaLabel?: string;
}

export function BottomNav({
  items,
  activeId,
  onSelect,
  layoutId = 'bottom-nav-pill',
  variant = 'public',
  ariaLabel = 'Navigasi Utama',
}: BottomNavProps) {
  const isPublic = variant === 'public';

  return (
    <nav
      aria-label={ariaLabel}
      style={{
        backgroundColor: isPublic ? 'var(--nav-bg)' : 'var(--adm-nav-bg)',
        borderColor: isPublic ? 'var(--surface-border)' : 'var(--adm-border)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
      }}
      className="fixed bottom-0 left-0 right-0 z-40 border-t lg:hidden pb-safe"
    >
      <div
        className="mx-auto grid h-[62px] max-w-lg items-center px-1.5"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className="relative flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors whitespace-nowrap"
              style={{
                color: isActive
                  ? isPublic
                    ? 'var(--accent-blue)'
                    : 'var(--adm-accent)'
                  : isPublic
                    ? 'var(--text-muted)'
                    : 'var(--adm-text-muted)',
              }}
            >
              {isActive && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-x-1.5 inset-y-1 rounded-xl"
                  style={{
                    backgroundColor: isPublic ? 'var(--nav-pill)' : 'var(--adm-accent-tint)',
                  }}
                />
              )}
              <span className="relative z-10 flex items-center justify-center">
                <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2 : 1.65} />
                {item.badgeCount && item.badgeCount > 0 ? (
                  <span
                    className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white tabular-nums"
                    style={{
                      backgroundColor: isPublic ? 'var(--accent-blue-strong)' : 'var(--adm-accent)',
                    }}
                  >
                    {item.badgeCount > 9 ? '9+' : item.badgeCount}
                  </span>
                ) : null}
              </span>
              <span className="relative z-10 truncate text-[10px] font-medium leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
