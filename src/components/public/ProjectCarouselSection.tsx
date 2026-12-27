import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { filterPublicProjects, safeExternalUrl } from '../../lib/portfolioHelpers';
import type { Project, ProjectCategory } from '../../types/portfolio';
import { BottomSheet } from '../mobile-ui/BottomSheet';
import { ScrollSnapCarousel, ScrollSnapItem } from '../mobile-ui/ScrollSnapCarousel';
import { ProjectCardSkeleton } from '../mobile-ui/SkeletonBlock';
import { ProjectCoverArtwork } from './ProjectCoverArtwork';

interface ProjectCarouselSectionProps {
  projects: Project[];
  isRefreshing: boolean;
}

type FilterOption = 'all' | ProjectCategory;

export function ProjectCarouselSection({
  projects,
  isRefreshing,
}: ProjectCarouselSectionProps) {
  const { t, pick, isSwitchingLocale } = useLanguage();
  const [filter, setFilter] = useState<FilterOption>('all');
  const [isFiltering, setIsFiltering] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const filters: { id: FilterOption; label: string }[] = [
    { id: 'all', label: t.projects.filterAll },
    { id: 'web', label: t.projects.filterWeb },
    { id: 'app', label: t.projects.filterApp },
    { id: 'mvp', label: t.projects.filterMvp },
    { id: 'ai', label: t.projects.filterAi },
  ];

  const handleFilterChange = (next: FilterOption) => {
    if (next === filter) return;
    setFilter(next);
    setIsFiltering(true);
    window.setTimeout(() => setIsFiltering(false), 240);
  };

  const visibleProjects = filterPublicProjects(projects, filter);
  const showSkeleton = isRefreshing || isFiltering || isSwitchingLocale;

  const selectedLiveUrl = selectedProject ? safeExternalUrl(selectedProject.live_url) : null;
  const selectedRepoUrl = selectedProject ? safeExternalUrl(selectedProject.repo_url) : null;

  return (
    <section id="projects" className="scroll-mt-16 py-10 lg:py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.projects.sectionTitle}
          </h2>
          <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {t.projects.sectionSubtitle}
          </p>
        </div>

        {/* Interactive Category Filter Buttons */}
        <div
          className="flex flex-nowrap items-center gap-0.5 overflow-x-auto rounded-xl border p-1 sm:gap-1"
          style={{
            backgroundColor: 'var(--surface-subtle)',
            borderColor: 'var(--surface-border)',
          }}
          role="tablist"
          aria-label="Filter proyek"
        >
          {filters.map((item) => {
            const active = item.id === filter;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleFilterChange(item.id)}
                className="min-h-[34px] rounded-lg px-2.5 text-[11.5px] font-medium transition-colors whitespace-nowrap shrink-0 sm:min-h-[36px] sm:px-3 sm:text-xs"
                style={{
                  backgroundColor: active ? 'var(--accent-blue-strong)' : 'transparent',
                  color: active ? '#ffffff' : 'var(--text-secondary)',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-xs lg:hidden" style={{ color: 'var(--text-muted)' }}>
        {t.projects.swipeHint}
      </p>

      <div className="mt-5">
        {showSkeleton ? (
          <ScrollSnapCarousel desktopGridCols="3">
            {[1, 2, 3].map((k) => (
              <ScrollSnapItem key={k}>
                <ProjectCardSkeleton />
              </ScrollSnapItem>
            ))}
          </ScrollSnapCarousel>
        ) : visibleProjects.length === 0 ? (
          <div className="public-glass rounded-[20px] p-10 text-center">
            <p className="font-display text-base font-semibold">{t.projects.emptyTitle}</p>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
              {t.projects.emptyDesc}
            </p>
          </div>
        ) : (
          <ScrollSnapCarousel desktopGridCols="3">
            {visibleProjects.map((project) => {
              const title = pick(project.title_id, project.title_en);
              const summary = pick(project.summary_id, project.summary_en);
              const stackText = project.tech_stack.slice(0, 4).join(' · ');

              return (
                <ScrollSnapItem key={project.id} className="h-full">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="public-glass group flex h-full w-full flex-col rounded-[20px] p-4 text-left transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99]"
                  >
                    <ProjectCoverArtwork project={project} title={title} />

                    <div className="mt-4 flex flex-1 flex-col">
                      <p
                        className="font-mono-tag text-[11px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {stackText || project.category}
                      </p>

                      <h3 className="font-display mt-1.5 text-[17px] font-semibold leading-snug">
                        {title}
                      </h3>

                      <p
                        className="mt-2 flex-1 text-[13.5px] leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {summary}
                      </p>

                      <div
                        className="mt-4 flex items-center justify-between border-t pt-3 text-xs font-medium"
                        style={{
                          borderColor: 'var(--surface-border)',
                          color: 'var(--accent-blue)',
                        }}
                      >
                        <span>{t.projects.viewCaseStudy}</span>
                        <ArrowUpRight
                          className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          strokeWidth={1.8}
                        />
                      </div>
                    </div>
                  </button>
                </ScrollSnapItem>
              );
            })}
          </ScrollSnapCarousel>
        )}
      </div>

      {/* Bottom Sheet: Project Case Study Detail */}
      <BottomSheet
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={
          selectedProject
            ? pick(selectedProject.title_id, selectedProject.title_en)
            : ''
        }
        subtitle={
          selectedProject
            ? selectedProject.tech_stack.join(' · ')
            : undefined
        }
        dragHint={t.projects.dragHint}
        closeLabel={t.projects.closeSheet}
        variant="public"
      >
        {selectedProject ? (
          <div className="space-y-5">
            <ProjectCoverArtwork
              project={selectedProject}
              title={pick(selectedProject.title_id, selectedProject.title_en)}
            />

            {pick(selectedProject.metrics_id, selectedProject.metrics_en) ? (
              <div
                className="rounded-xl border px-4 py-3 text-sm font-medium"
                style={{
                  backgroundColor: 'var(--accent-tint)',
                  borderColor: 'var(--surface-border)',
                  color: 'var(--text-primary)',
                }}
              >
                <span
                  className="mr-2 text-xs font-medium"
                  style={{ color: 'var(--accent-blue)' }}
                >
                  {t.projects.outcome}:
                </span>
                <span>{pick(selectedProject.metrics_id, selectedProject.metrics_en)}</span>
              </div>
            ) : null}

            <div>
              <h3 className="font-display text-sm font-semibold">
                {t.projects.caseStudy}
              </h3>
              <div
                className="mt-2 space-y-3 text-sm leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {pick(
                  selectedProject.case_study_id || selectedProject.summary_id,
                  selectedProject.case_study_en || selectedProject.summary_en
                )
                  .split('\n\n')
                  .map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
              </div>
            </div>

            {selectedProject.tech_stack.length > 0 ? (
              <div>
                <h3 className="font-display text-sm font-semibold">
                  {t.projects.techStack}
                </h3>
                <p
                  className="font-mono-tag mt-1.5 text-xs"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {selectedProject.tech_stack.join(' · ')}
                </p>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3 pt-2">
              {selectedLiveUrl ? (
                <a
                  href={selectedLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: 'var(--accent-blue-strong)' }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium text-white"
                >
                  <ExternalLink className="h-4 w-4" strokeWidth={1.8} />
                  <span>{t.projects.liveDemo}</span>
                </a>
              ) : null}
              {selectedRepoUrl ? (
                <a
                  href={selectedRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    borderColor: 'var(--surface-border-strong)',
                    color: 'var(--text-primary)',
                    backgroundColor: 'var(--surface-subtle)',
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-5 text-sm font-medium"
                >
                  <Github className="h-4 w-4" strokeWidth={1.8} />
                  <span>{t.projects.sourceCode}</span>
                </a>
              ) : null}
            </div>
          </div>
        ) : null}
      </BottomSheet>
    </section>
  );
}
