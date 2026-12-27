import type { ReactNode } from 'react';

interface ScrollSnapCarouselProps {
  children: ReactNode;
  className?: string;
  desktopGridCols?: '2' | '3';
}

/**
 * Horizontal scroll-snap carousel on mobile with ~15% peek of the next card.
 * Widens into a structured 2 or 3 column grid on desktop (>= 1024px).
 */
export function ScrollSnapCarousel({
  children,
  className = '',
  desktopGridCols = '3',
}: ScrollSnapCarouselProps) {
  const gridColsClass = desktopGridCols === '2' ? 'lg:grid-cols-2' : 'lg:grid-cols-3';

  return (
    <div
      className={`snap-carousel -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid ${gridColsClass} lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0 ${className}`}
    >
      {children}
    </div>
  );
}

export function ScrollSnapItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`snap-carousel-item w-[84%] shrink-0 sm:w-[68%] lg:w-auto lg:shrink ${className}`}
    >
      {children}
    </div>
  );
}
