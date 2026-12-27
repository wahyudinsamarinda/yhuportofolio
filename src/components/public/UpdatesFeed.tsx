import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatShortDate } from '../../lib/portfolioHelpers';
import type { UpdateFeedItem } from '../../types/portfolio';
import { SwipeToDismiss } from '../mobile-ui/SwipeToDismiss';

export function UpdatesFeed({ items }: { items: UpdateFeedItem[] }) {
  const { locale, t, pick } = useLanguage();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const activeItems = items.filter(
    (item) => item.is_active && !dismissedIds.includes(item.id)
  );

  const badgeLabel = (type: UpdateFeedItem['badge_type']) => {
    if (type === 'testimonial') return t.updates.badgeTestimonial;
    if (type === 'launch') return t.updates.badgeLaunch;
    return t.updates.badgeUpdate;
  };

  return (
    <section className="py-6 lg:py-8">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
            {t.updates.sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            {t.updates.sectionSubtitle}
          </p>
        </div>

        {dismissedIds.length > 0 ? (
          <button
            type="button"
            onClick={() => setDismissedIds([])}
            className="inline-flex min-h-[38px] items-center gap-1.5 self-start rounded-xl border px-3 text-xs font-medium transition-colors sm:self-auto"
            style={{
              borderColor: 'var(--surface-border)',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--surface-subtle)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{t.updates.restoreAll}</span>
          </button>
        ) : null}
      </div>

      <div className="mt-4 space-y-3">
        <AnimatePresence initial={false}>
          {activeItems.length === 0 ? (
            <div
              className="public-glass rounded-[18px] px-5 py-6 text-center text-sm"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.updates.emptyTitle}
            </div>
          ) : (
            activeItems.map((item) => (
              <SwipeToDismiss
                key={item.id}
                onDismiss={() => setDismissedIds((prev) => [...prev, item.id])}
              >
                <article className="public-glass rounded-[18px] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div
                        className="flex flex-wrap items-center gap-2 text-xs"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <span
                          className="font-medium"
                          style={{ color: 'var(--accent-blue)' }}
                        >
                          {badgeLabel(item.badge_type)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatShortDate(item.created_at, locale)}</span>
                      </div>

                      <p
                        className="mt-2.5 text-[14.5px] leading-relaxed"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {pick(item.content_id, item.content_en)}
                      </p>

                      {item.author_name ? (
                        <p
                          className="mt-3 text-xs"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <span className="font-medium">{item.author_name}</span>
                          {item.author_role ? (
                            <>
                              <span className="mx-1.5" aria-hidden="true">
                                ·
                              </span>
                              <span style={{ color: 'var(--text-muted)' }}>
                                {item.author_role}
                              </span>
                            </>
                          ) : null}
                        </p>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => setDismissedIds((prev) => [...prev, item.id])}
                      aria-label={`${t.updates.dismiss} ${item.author_name}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors"
                      style={{
                        color: 'var(--text-muted)',
                        backgroundColor: 'var(--surface-subtle)',
                      }}
                    >
                      <X className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </article>
              </SwipeToDismiss>
            ))
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
