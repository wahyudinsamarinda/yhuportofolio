import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface FloatingActionButtonProps {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  variant?: 'public' | 'admin';
  showLabelDesktop?: boolean;
}

export function FloatingActionButton({
  label,
  icon: Icon,
  onClick,
  variant = 'public',
  showLabelDesktop = true,
}: FloatingActionButtonProps) {
  const isPublic = variant === 'public';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      style={{
        backgroundColor: isPublic ? 'var(--accent-blue-strong)' : 'var(--adm-accent)',
        boxShadow: isPublic
          ? '0 10px 28px -8px var(--accent-glow)'
          : '0 10px 24px -8px rgba(99, 122, 232, 0.5)',
      }}
      className="fixed bottom-[calc(74px+env(safe-area-inset-bottom,0px))] right-4 z-40 flex h-13 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium text-white transition-colors lg:bottom-6 lg:right-6"
    >
      <Icon className="h-5 w-5 shrink-0" strokeWidth={1.9} />
      <span className={showLabelDesktop ? 'whitespace-nowrap' : 'sr-only'}>{label}</span>
    </motion.button>
  );
}
