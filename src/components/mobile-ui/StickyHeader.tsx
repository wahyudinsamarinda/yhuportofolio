import { useEffect, useState, type ReactNode } from 'react';

interface StickyHeaderProps {
  children: ReactNode;
  variant?: 'public' | 'admin';
  className?: string;
}

export function StickyHeader({
  children,
  variant = 'public',
  className = '',
}: StickyHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const surfaceStyle =
    variant === 'public'
      ? scrolled
        ? {
            backgroundColor: 'var(--header-scrolled)',
            borderColor: 'var(--surface-border)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }
        : {
            backgroundColor: 'transparent',
            borderColor: 'transparent',
          }
      : scrolled
        ? {
            backgroundColor: 'var(--adm-header-bg)',
            borderColor: 'var(--adm-border)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }
        : {
            backgroundColor: 'var(--adm-canvas)',
            borderColor: 'transparent',
          };

  return (
    <header
      data-scrolled={scrolled ? 'true' : 'false'}
      style={surfaceStyle}
      className={`sticky top-0 z-40 h-14 border-b transition-colors duration-200 ${className}`}
    >
      {children}
    </header>
  );
}
