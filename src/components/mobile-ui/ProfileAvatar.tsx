import { useState } from 'react';
import { getInitials } from '../../lib/portfolioHelpers';

interface ProfileAvatarProps {
  src?: string | null;
  name: string;
  sizeClass?: string;
  textClass?: string;
  variant?: 'public' | 'admin';
  className?: string;
}

export function ProfileAvatar({
  src,
  name,
  sizeClass = 'h-10 w-10',
  textClass = 'text-sm',
  variant = 'public',
  className = '',
}: ProfileAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const initials = getInitials(name);
  const showImage = Boolean(src) && !imgError;

  const fallbackBg =
    variant === 'public'
      ? 'linear-gradient(135deg, #2563eb 0%, #637ae8 55%, #1e3a8a 100%)'
      : 'linear-gradient(135deg, #637ae8 0%, #8ea1fa 100%)';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full ${sizeClass} ${className}`}
      style={{
        background: showImage ? 'transparent' : fallbackBg,
      }}
    >
      {showImage ? (
        <img
          src={src ?? ''}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center font-display font-semibold tracking-tight text-white ${textClass}`}
          aria-label={name}
        >
          {initials}
        </div>
      )}
    </div>
  );
}
