import { useLanguage } from '../../i18n/LanguageContext';
import type { Profile } from '../../types/portfolio';

export function AboutSection({ profile }: { profile: Profile }) {
  const { t, pick } = useLanguage();
  const bio = pick(profile.bio_id, profile.bio_en);

  const steps = [
    { num: '01', title: t.about.step1Title.replace(/^1\.\s*/, ''), desc: t.about.step1Desc },
    { num: '02', title: t.about.step2Title.replace(/^2\.\s*/, ''), desc: t.about.step2Desc },
    { num: '03', title: t.about.step3Title.replace(/^3\.\s*/, ''), desc: t.about.step3Desc },
  ];

  return (
    <section id="about" className="scroll-mt-16 py-10 lg:py-12">
      <div className="public-glass rounded-[22px] p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {t.about.sectionTitle}
            </h2>
            <p
              className="mt-4 text-[15px] leading-[1.72]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {bio}
            </p>
          </div>

          <div
            className="grid grid-cols-1 gap-6 border-t pt-6 sm:grid-cols-3 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
            style={{ borderColor: 'var(--surface-border)' }}
          >
            {steps.map((step) => (
              <div key={step.num}>
                <span
                  className="font-mono-tag text-xs font-medium tabular-nums"
                  style={{ color: 'var(--accent-blue)' }}
                >
                  {step.num}
                </span>
                <h3 className="font-display mt-2 text-base font-semibold leading-snug">
                  {step.title}
                </h3>
                <p
                  className="mt-1.5 text-[13.5px] leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
