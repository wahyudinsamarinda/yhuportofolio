import type { Locale, Project, ProjectCategory } from '../types/portfolio';

/**
 * Bilingual fallback helper:
 * When locale is 'en' and english text is empty/whitespace, fall back to Indonesian text.
 */
export function getLocalizedText(
  locale: Locale,
  idText?: string | null,
  enText?: string | null
): string {
  const safeId = (idText ?? '').trim();
  const safeEn = (enText ?? '').trim();
  if (locale === 'en') {
    return safeEn.length > 0 ? safeEn : safeId;
  }
  return safeId.length > 0 ? safeId : safeEn;
}

/**
 * Compute up to 2 crisp uppercase initials for avatar fallback.
 */
export function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'VC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Reject javascript:, data:, vbscript:, or malformed URLs in anchor hrefs.
 */
export function safeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Build a WhatsApp chat URL from a raw phone string and localized starter text.
 */
export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const cleanPhone = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const target = cleanPhone || '6281234567890';
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

/**
 * Convert title into a clean URL-safe slug.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Filter public projects by category and published state, ordered by sort_order.
 */
export function filterPublicProjects(
  projects: Project[],
  category: 'all' | ProjectCategory
): Project[] {
  return projects
    .filter((p) => p.is_published)
    .filter((p) => category === 'all' || p.category === category)
    .sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * Compute 1:1 center crop source rectangle for any image dimensions.
 */
export function calculateSquareCrop(width: number, height: number): {
  sx: number;
  sy: number;
  size: number;
} {
  const safeW = Math.max(1, Math.floor(width));
  const safeH = Math.max(1, Math.floor(height));
  const size = Math.min(safeW, safeH);
  const sx = Math.floor((safeW - size) / 2);
  const sy = Math.floor((safeH - size) / 2);
  return { sx, sy, size };
}

/**
 * Format ISO date string concisely in ID or EN.
 */
export function formatShortDate(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
