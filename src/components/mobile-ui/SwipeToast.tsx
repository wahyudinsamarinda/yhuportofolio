import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import { SwipeToDismiss } from './SwipeToDismiss';

interface SwipeToastProps {
  message: string | null;
  onDismiss: () => void;
  variant?: 'public' | 'admin';
}

export function SwipeToast({
  message,
  onDismiss,
  variant = 'public',
}: SwipeToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, 4200);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  const isPublic = variant === 'public';

  return (
    <div
      className="pointer-events-none fixed left-4 right-4 top-16 z-50 flex justify-center lg:left-auto lg:right-6 lg:top-20"
      aria-live="polite"
    >
      <AnimatePresence>
        {message ? (
          <SwipeToDismiss onDismiss={onDismiss} className="pointer-events-auto w-full max-w-sm">
            <div
              className="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl"
              style={{
                backgroundColor: isPublic ? 'var(--surface-elevated)' : 'var(--adm-card)',
                borderColor: isPublic ? 'var(--surface-border-strong)' : 'var(--adm-border)',
                color: isPublic ? 'var(--text-primary)' : 'var(--adm-text-main)',
                backdropFilter: 'blur(16px)',
              }}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <CheckCircle2
                  className="h-4.5 w-4.5 shrink-0"
                  style={{ color: isPublic ? 'var(--ok-text)' : 'var(--adm-ok-text)' }}
                />
                <span className="leading-snug">{message}</span>
              </div>
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss notification"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg opacity-70 transition-opacity hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </SwipeToDismiss>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
