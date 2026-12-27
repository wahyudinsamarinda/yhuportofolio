import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { X } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  dragHint?: string;
  closeLabel?: string;
  variant?: 'public' | 'admin';
  children: ReactNode;
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  subtitle,
  dragHint,
  closeLabel = 'Close',
  variant = 'public',
  children,
}: BottomSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 550) {
      onClose();
    }
  };

  const isPublic = variant === 'public';

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center lg:items-center lg:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Spring Sheet */}
          <motion.div
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 480 }}
            dragElastic={{ top: 0.05, bottom: 0.55 }}
            onDragEnd={handleDragEnd}
            style={{
              backgroundColor: isPublic ? 'var(--surface-card-solid)' : 'var(--adm-card)',
              borderColor: isPublic ? 'var(--surface-border)' : 'var(--adm-border)',
              color: isPublic ? 'var(--text-primary)' : 'var(--adm-text-main)',
            }}
            className="relative z-10 flex max-h-[88svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[26px] border shadow-2xl lg:max-h-[86svh] lg:rounded-[22px]"
          >
            {/* Drag Handle */}
            <div className="flex flex-col items-center pt-2.5 lg:pt-3">
              <span
                className="h-1.5 w-11 rounded-full"
                style={{
                  backgroundColor: isPublic
                    ? 'rgba(148, 163, 184, 0.38)'
                    : 'var(--adm-border-strong)',
                }}
              />
              {dragHint ? (
                <span
                  className="mt-1 text-[11px] lg:hidden"
                  style={{ color: isPublic ? 'var(--text-muted)' : 'var(--adm-text-muted)' }}
                >
                  {dragHint}
                </span>
              ) : null}
            </div>

            {/* Header */}
            <div
              className="flex items-start justify-between gap-4 border-b px-5 pb-3.5 pt-2.5"
              style={{
                borderColor: isPublic ? 'var(--surface-border)' : 'var(--adm-border)',
              }}
            >
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold leading-snug">{title}</h2>
                {subtitle ? (
                  <p
                    className="mt-0.5 text-xs"
                    style={{ color: isPublic ? 'var(--text-muted)' : 'var(--adm-text-muted)' }}
                  >
                    {subtitle}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors"
                style={{
                  backgroundColor: isPublic ? 'var(--surface-subtle)' : 'var(--adm-card-subtle)',
                  color: isPublic ? 'var(--text-secondary)' : 'var(--adm-text-body)',
                }}
              >
                <X className="h-4.5 w-4.5" strokeWidth={1.75} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 pb-safe">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
