import { useLanguage } from '../../i18n/LanguageContext';
import type { PinnedItem } from '../../types/portfolio';
import { SkeletonBlock } from '../mobile-ui/SkeletonBlock';

interface PinnedCardProps {
  items: PinnedItem[];
}

export function PinnedCard({ items }: PinnedCardProps) {
  const { t, pick, isSwitchingLocale } = useLanguage();
  const sorted = [...items].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <section id="services" className="scroll-mt-16 py-6 lg:py-8">
      <div className="public-glass rounded-[22px] p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2
              className="font-mono-tag text-xs font-medium tracking-[0.14em]"
              style={{ color: 'var(--accent-blue)' }}
            >
              {t.hero.featuredHeading}
            </h2>
            <p
              className="mt-1.5 text-sm leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.hero.featuredSub}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {isSwitchingLocale
            ? sorted.map((item) => (
                <div key={item.id} className="flex items-start gap-3.5">
                  <SkeletonBlock className="h-8 w-8 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <SkeletonBlock className="h-4 w-3/4" />
                    <SkeletonBlock className="h-3.5 w-full" />
                  </div>
                </div>
              ))
            : sorted.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3.5 border-b pb-4 last:border-b-0 sm:border-b-0 sm:pb-0"
                  style={{ borderColor: 'var(--surface-border)' }}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-semibold tabular-nums"
                    style={{
                      backgroundColor: 'var(--accent-tint)',
                      color: 'var(--accent-blue)',
                    }}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h3
                      className="font-display text-[15px] font-semibold leading-snug"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {pick(item.title_id, item.title_en)}
                    </h3>
                    <p
                      className="mt-1 text-[13px] leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {pick(item.desc_id, item.desc_en)}
                    </p>
                  </div>
                </div>
              ))}
        </div>
      </div>
    </section>
  );
}
