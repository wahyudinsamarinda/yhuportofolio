import { useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';

interface SwipeToDismissProps {
  children: ReactNode;
  onDismiss: () => void;
  className?: string;
}

/**
 * Horizontal drag-to-dismiss container.
 * Slides out with subtle rotation & fade when dragged >35% of its width.
 */
export function SwipeToDismiss({
  children,
  onDismiss,
  className = '',
}: SwipeToDismissProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 0, 240], [-4, 0, 4]);
  const opacity = useTransform(x, [-260, -100, 0, 100, 260], [0, 0.72, 1, 0.72, 0]);
  const [dismissDirection, setDismissDirection] = useState<'left' | 'right' | null>(null);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const width = containerRef.current?.offsetWidth ?? 320;
    const threshold = width * 0.35;
    if (Math.abs(info.offset.x) > threshold || Math.abs(info.velocity.x) > 600) {
      const dir = info.offset.x >= 0 ? 'right' : 'left';
      setDismissDirection(dir);
      window.setTimeout(() => {
        onDismiss();
      }, 220);
    }
  };

  return (
    <motion.div
      ref={containerRef}
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={
        dismissDirection
          ? {
              x: dismissDirection === 'right' ? 380 : -380,
              opacity: 0,
              rotate: dismissDirection === 'right' ? 5 : -5,
            }
          : { x: 0, opacity: 1, y: 0, rotate: 0 }
      }
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      drag={dismissDirection ? false : 'x'}
      dragConstraints={{ left: -320, right: 320 }}
      dragElastic={0.45}
      dragSnapToOrigin={!dismissDirection}
      onDragEnd={handleDragEnd}
      style={{ x, rotate, opacity }}
      className={`touch-pan-y cursor-grab active:cursor-grabbing ${className}`}
    >
      {children}
    </motion.div>
  );
}
