import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  pullLabel: string;
  releaseLabel: string;
  refreshingLabel: string;
  variant?: 'public' | 'admin';
  children: ReactNode;
}

const THRESHOLD_PX = 64;
const MAX_PULL_PX = 104;

/**
 * Touch-friendly pull-to-refresh wrapper.
 * Activates strictly when window.scrollY === 0 with rubber-band damping.
 */
export function PullToRefresh({
  onRefresh,
  pullLabel,
  releaseLabel,
  refreshingLabel,
  variant = 'public',
  children,
}: PullToRefreshProps) {
  const startYRef = useRef<number | null>(null);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const triggerRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setPullDistance(THRESHOLD_PX);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
      setPullDistance(0);
    }
  }, [isRefreshing, onRefresh]);

  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (window.scrollY > 0 || isRefreshing) {
        startYRef.current = null;
        return;
      }
      startYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (startYRef.current === null || isRefreshing) return;
      if (window.scrollY > 0) {
        startYRef.current = null;
        setPullDistance(0);
        return;
      }
      const currentY = e.touches[0]?.clientY ?? 0;
      const rawDelta = currentY - startYRef.current;
      if (rawDelta > 0) {
        // Rubber-band damping
        const damped = Math.min(MAX_PULL_PX, Math.pow(rawDelta, 0.78) * 1.45);
        setPullDistance(damped);
      } else {
        setPullDistance(0);
      }
    };

    const onTouchEnd = () => {
      if (startYRef.current === null) return;
      startYRef.current = null;
      if (pullDistance >= THRESHOLD_PX && !isRefreshing) {
        void triggerRefresh();
      } else {
        setPullDistance(0);
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [isRefreshing, pullDistance, triggerRefresh]);

  const progress = Math.min(1, pullDistance / THRESHOLD_PX);
  const isReady = pullDistance >= THRESHOLD_PX;
  const isPublic = variant === 'public';

  return (
    <div className="relative" style={{ overscrollBehaviorY: 'contain' }}>
      {/* Pull Indicator */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed left-0 right-0 top-14 z-30 flex justify-center overflow-hidden"
        style={{
          height: pullDistance > 2 || isRefreshing ? `${Math.max(48, pullDistance)}px` : '0px',
          opacity: isRefreshing ? 1 : progress,
          transition: startYRef.current === null ? 'height 0.22s ease, opacity 0.2s ease' : 'none',
        }}
      >
        <div
          className="mt-2 inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium shadow-md"
          style={{
            backgroundColor: isPublic ? 'var(--surface-elevated)' : 'var(--adm-card)',
            borderColor: isPublic ? 'var(--surface-border)' : 'var(--adm-border)',
            color: isPublic ? 'var(--text-primary)' : 'var(--adm-text-main)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <motion.span
            animate={{ rotate: isRefreshing ? 360 : progress * 240 }}
            transition={
              isRefreshing
                ? { repeat: Infinity, duration: 0.8, ease: 'linear' }
                : { duration: 0.1 }
            }
            className="flex h-5 w-5 items-center justify-center rounded-full"
            style={{
              backgroundColor: isPublic ? 'var(--accent-tint)' : 'var(--adm-accent-tint)',
              color: isPublic ? 'var(--accent-blue)' : 'var(--adm-accent)',
            }}
          >
            <RefreshCw className="h-3 w-3" strokeWidth={2} />
          </motion.span>
          <span>{isRefreshing ? refreshingLabel : isReady ? releaseLabel : pullLabel}</span>
        </div>
      </div>

      <motion.div
        animate={{ y: pullDistance * 0.28 }}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
