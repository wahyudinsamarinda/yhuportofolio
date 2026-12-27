import { useState } from 'react';
import type { Project } from '../../types/portfolio';

interface ProjectCoverArtworkProps {
  project: Project;
  title: string;
  className?: string;
}

export function ProjectCoverArtwork({
  project,
  title,
  className = '',
}: ProjectCoverArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if (project.cover_url && !imgError) {
    return (
      <div className={`relative aspect-[16/10] w-full overflow-hidden rounded-xl ${className}`}>
        <img
          src={project.cover_url}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const variantPalette: Record<
    Project['cover_variant'],
    { bg: string; surface: string; accent: string; secondary: string; bars: number[] }
  > = {
    fintech: {
      bg: 'linear-gradient(145deg, #0b1938 0%, #112a5c 58%, #0a142b 100%)',
      surface: 'rgba(15, 23, 42, 0.72)',
      accent: '#4f86f7',
      secondary: '#93c5fd',
      bars: [42, 64, 51, 78, 69, 92],
    },
    commerce: {
      bg: 'linear-gradient(145deg, #10203a 0%, #1c3354 55%, #0f172a 100%)',
      surface: 'rgba(255, 255, 255, 0.08)',
      accent: '#637ae8',
      secondary: '#c7d2fe',
      bars: [58, 72, 46, 84, 75, 68],
    },
    workflow: {
      bg: 'linear-gradient(145deg, #0b1324 0%, #18294f 60%, #09101f 100%)',
      surface: 'rgba(255, 255, 255, 0.07)',
      accent: '#7088f5',
      secondary: '#a5b4fc',
      bars: [36, 52, 68, 60, 82, 90],
    },
    editorial: {
      bg: 'linear-gradient(145deg, #1b2234 0%, #2a344d 58%, #151a28 100%)',
      surface: 'rgba(255, 255, 255, 0.09)',
      accent: '#8ea1fa',
      secondary: '#dbeafe',
      bars: [60, 48, 70, 56, 74, 62],
    },
  };

  const p = variantPalette[project.cover_variant] ?? variantPalette.fintech;

  return (
    <div
      className={`relative aspect-[16/10] w-full overflow-hidden rounded-xl border p-3.5 ${className}`}
      style={{
        background: p.bg,
        borderColor: 'rgba(148, 163, 184, 0.16)',
      }}
      aria-label={title}
    >
      {/* Subtle architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Minimalist App Frame Preview */}
      <div
        className="relative flex h-full w-full flex-col justify-between rounded-lg border p-3 backdrop-blur-sm"
        style={{
          backgroundColor: p.surface,
          borderColor: 'rgba(255, 255, 255, 0.14)',
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/30" />
            <span className="h-2 w-2 rounded-full bg-white/20" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
          </div>
          <span className="font-mono-tag text-[10px] text-white/60">/{project.slug}</span>
        </div>

        <div className="grid flex-1 grid-cols-12 items-end gap-2 pt-3">
          <div className="col-span-5 flex h-full flex-col justify-end gap-1.5 pb-0.5">
            <div className="h-2 w-10 rounded-full bg-white/25" />
            <div className="h-2.5 w-full rounded-full bg-white/80" />
            <div className="h-2 w-4/5 rounded-full bg-white/35" />
            <div
              className="mt-1.5 h-5 w-16 rounded-md"
              style={{ backgroundColor: p.accent, opacity: 0.92 }}
            />
          </div>
          <div className="col-span-7 flex h-full items-end justify-between gap-1.5 rounded-md bg-white/[0.05] p-2">
            {p.bars.map((val, i) => (
              <div
                key={i}
                className="w-full rounded-sm"
                style={{
                  height: `${val}%`,
                  background:
                    i === p.bars.length - 1
                      ? p.accent
                      : `linear-gradient(to top, ${p.accent}66, ${p.secondary}aa)`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
