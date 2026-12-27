import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { processCoverImage } from '../../lib/imageUtils';
import { slugify } from '../../lib/portfolioHelpers';
import { projectSchema } from '../../lib/validators';
import type { Project, ProjectCategory } from '../../types/portfolio';
import { BottomSheet } from '../mobile-ui/BottomSheet';
import { ScrollSnapCarousel, ScrollSnapItem } from '../mobile-ui/ScrollSnapCarousel';
import { SkeletonBlock } from '../mobile-ui/SkeletonBlock';
import { ProjectCoverArtwork } from '../public/ProjectCoverArtwork';

interface ProjectsEditorProps {
  onNotify: (msg: string) => void;
  externalCreateTrigger: number;
}

export function ProjectsEditor({
  onNotify,
  externalCreateTrigger,
}: ProjectsEditorProps) {
  const { store, saveProject, deleteProject, uploadProjectCover } = useData();
  const [editing, setEditing] = useState<Project | null>(null);
  const [stackInput, setStackInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [lastTrigger, setLastTrigger] = useState(externalCreateTrigger);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  const openNewProject = () => {
    setErrorMsg(null);
    setStackInput('React, TypeScript, Tailwind');
    setEditing({
      id: `proj-${Date.now()}`,
      slug: '',
      sort_order: store.projects.length + 1,
      category: 'web',
      is_featured: true,
      is_published: true,
      cover_url: null,
      cover_path: null,
      cover_variant: 'fintech',
      title_id: '',
      title_en: '',
      summary_id: '',
      summary_en: '',
      case_study_id: '',
      case_study_en: '',
      metrics_id: '',
      metrics_en: '',
      tech_stack: ['React', 'TypeScript', 'Tailwind'],
      live_url: '',
      repo_url: '',
      created_at: new Date().toISOString(),
    });
  };

  if (externalCreateTrigger !== lastTrigger) {
    setLastTrigger(externalCreateTrigger);
    openNewProject();
  }

  const openEditProject = (project: Project) => {
    setErrorMsg(null);
    setStackInput(project.tech_stack.join(', '));
    setEditing({ ...project });
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editing) return;
    setErrorMsg(null);
    setIsUploadingCover(true);
    try {
      const processed = await processCoverImage(file);
      const result = await uploadProjectCover(processed);
      setEditing((prev) =>
        prev ? { ...prev, cover_url: result.url, cover_path: result.path } : prev
      );
      onNotify('Cover proyek berhasil dikompres ke WebP');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengunggah cover.');
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setErrorMsg(null);

    const parsedStack = stackInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const autoSlug = editing.slug.trim() || slugify(editing.title_id || `proyek-${Date.now()}`);

    const parsed = projectSchema.safeParse({
      slug: autoSlug,
      sort_order: Number(editing.sort_order),
      category: editing.category,
      is_featured: editing.is_featured,
      is_published: editing.is_published,
      cover_variant: editing.cover_variant,
      title_id: editing.title_id,
      title_en: editing.title_en,
      summary_id: editing.summary_id,
      summary_en: editing.summary_en,
      case_study_id: editing.case_study_id,
      case_study_en: editing.case_study_en,
      metrics_id: editing.metrics_id,
      metrics_en: editing.metrics_en,
      tech_stack: parsedStack,
      live_url: editing.live_url,
      repo_url: editing.repo_url,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Periksa kembali data proyek.');
      return;
    }

    await saveProject({
      ...editing,
      ...parsed.data,
    });
    setEditing(null);
    onNotify('Proyek berhasil disimpan');
  };

  const inputStyle = {
    backgroundColor: 'var(--adm-card-subtle)',
    borderColor: 'var(--adm-border)',
    color: 'var(--adm-text-main)',
  };

  const sortedProjects = [...store.projects].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--adm-text-main)' }}>
            Manajemen Proyek & Urutan Carousel
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--adm-text-muted)' }}>
            Pratinjau horizontal (scroll snap) di mobile sebelum dipublikasikan ke halaman depan.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewProject}
          style={{ backgroundColor: 'var(--adm-accent)' }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-medium text-white"
        >
          <Plus className="h-4 w-4" strokeWidth={1.9} />
          <span>Tambah Proyek</span>
        </button>
      </div>

      {/* Scroll Snap Preview Grid */}
      <ScrollSnapCarousel desktopGridCols="2">
        {sortedProjects.map((project) => (
          <ScrollSnapItem key={project.id} className="h-full">
            <article className="admin-card flex h-full flex-col p-4">
              <ProjectCoverArtwork project={project} title={project.title_id} />

              <div className="mt-3.5 flex flex-1 flex-col">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className="font-mono-tag text-[11px] tabular-nums"
                    style={{ color: 'var(--adm-text-muted)' }}
                  >
                    #{project.sort_order} · {project.category.toUpperCase()}
                  </span>

                  <span
                    className="rounded-lg px-2 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: project.is_published
                        ? 'var(--adm-ok-bg)'
                        : 'var(--adm-warn-bg)',
                      color: project.is_published
                        ? 'var(--adm-ok-text)'
                        : 'var(--adm-warn-text)',
                    }}
                  >
                    {project.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>

                <h3
                  className="font-display mt-2 text-base font-semibold leading-snug"
                  style={{ color: 'var(--adm-text-main)' }}
                >
                  {project.title_id}
                </h3>

                <p
                  className="mt-1.5 flex-1 text-xs leading-relaxed"
                  style={{ color: 'var(--adm-text-body)' }}
                >
                  {project.summary_id}
                </p>

                <div
                  className="mt-4 flex items-center justify-between gap-2 border-t pt-3"
                  style={{ borderColor: 'var(--adm-border)' }}
                >
                  <button
                    type="button"
                    onClick={async () => {
                      await saveProject({ ...project, is_published: !project.is_published });
                      onNotify(
                        !project.is_published
                          ? 'Proyek dipublikasikan'
                          : 'Proyek dipindah ke Draft'
                      );
                    }}
                    className="text-xs font-medium transition-opacity hover:opacity-80"
                    style={{ color: 'var(--adm-accent)' }}
                  >
                    {project.is_published ? 'Jadikan Draft' : 'Publikasikan'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditProject(project)}
                      aria-label={`Edit ${project.title_id}`}
                      style={{
                        backgroundColor: 'var(--adm-card-subtle)',
                        color: 'var(--adm-text-body)',
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteProject(project.id);
                        onNotify('Proyek dihapus');
                      }}
                      aria-label={`Hapus ${project.title_id}`}
                      style={{
                        backgroundColor: 'var(--adm-danger-bg)',
                        color: 'var(--adm-danger-text)',
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </ScrollSnapItem>
        ))}
      </ScrollSnapCarousel>

      {/* Bottom Sheet Form: Edit / Create Project */}
      <BottomSheet
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.title_id ? `Edit: ${editing.title_id}` : 'Tambah Proyek Baru'}
        subtitle="Gunakan tombol cover untuk upload gambar WebP otomatis."
        variant="admin"
        closeLabel="Tutup"
      >
        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            {/* Cover Preview & Upload */}
            <div className="space-y-2.5">
              {isUploadingCover ? (
                <SkeletonBlock className="aspect-[16/10] w-full rounded-xl" />
              ) : (
                <ProjectCoverArtwork
                  project={editing}
                  title={editing.title_id || 'Preview cover'}
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverUpload}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    disabled={isUploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                    style={{
                      backgroundColor: 'var(--adm-accent-tint)',
                      color: 'var(--adm-accent)',
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.85} />
                    <span>Upload Cover WebP</span>
                  </button>
                  {editing.cover_url ? (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, cover_url: null, cover_path: null })}
                      className="text-xs font-medium"
                      style={{ color: 'var(--adm-danger-text)' }}
                    >
                      Hapus
                    </button>
                  ) : null}
                </div>

                <select
                  value={editing.cover_variant}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      cover_variant: e.target.value as Project['cover_variant'],
                    })
                  }
                  style={inputStyle}
                  aria-label="Tema visual fallback cover"
                  className="h-9 rounded-lg border px-2.5 text-xs"
                >
                  <option value="fintech">Visual: Navy Tech</option>
                  <option value="commerce">Visual: Slate Commerce</option>
                  <option value="workflow">Visual: Indigo Workflow</option>
                  <option value="editorial">Visual: Soft Editorial</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Kategori
                </label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as ProjectCategory })
                  }
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-xs"
                >
                  <option value="web">Website</option>
                  <option value="app">Web App</option>
                  <option value="mvp">MVP</option>
                  <option value="ai">AI & Otomasi</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  min={1}
                  value={editing.sort_order}
                  onChange={(e) =>
                    setEditing({ ...editing, sort_order: Number(e.target.value) || 1 })
                  }
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-xs tabular-nums"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Slug URL
                </label>
                <input
                  type="text"
                  placeholder="auto-dari-judul"
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  style={inputStyle}
                  className="font-mono-tag h-10 w-full rounded-xl border px-3 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Judul Proyek (ID)
                </label>
                <input
                  type="text"
                  value={editing.title_id}
                  onChange={(e) => setEditing({ ...editing, title_id: e.target.value })}
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Project Title (EN — opsional)
                </label>
                <input
                  type="text"
                  value={editing.title_en}
                  onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Ringkasan Singkat (ID)
                </label>
                <textarea
                  rows={2}
                  value={editing.summary_id}
                  onChange={(e) => setEditing({ ...editing, summary_id: e.target.value })}
                  style={inputStyle}
                  className="w-full rounded-xl border px-3 py-2 text-xs leading-relaxed"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Summary (EN — opsional)
                </label>
                <textarea
                  rows={2}
                  value={editing.summary_en}
                  onChange={(e) => setEditing({ ...editing, summary_en: e.target.value })}
                  style={inputStyle}
                  className="w-full rounded-xl border px-3 py-2 text-xs leading-relaxed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Studi Kasus (ID)
                </label>
                <textarea
                  rows={3}
                  value={editing.case_study_id}
                  onChange={(e) => setEditing({ ...editing, case_study_id: e.target.value })}
                  style={inputStyle}
                  className="w-full rounded-xl border px-3 py-2 text-xs leading-relaxed"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Case Study (EN — opsional)
                </label>
                <textarea
                  rows={3}
                  value={editing.case_study_en}
                  onChange={(e) => setEditing({ ...editing, case_study_en: e.target.value })}
                  style={inputStyle}
                  className="w-full rounded-xl border px-3 py-2 text-xs leading-relaxed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Dampak / Hasil (ID)
                </label>
                <input
                  type="text"
                  value={editing.metrics_id}
                  onChange={(e) => setEditing({ ...editing, metrics_id: e.target.value })}
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Outcome (EN — opsional)
                </label>
                <input
                  type="text"
                  value={editing.metrics_en}
                  onChange={(e) => setEditing({ ...editing, metrics_en: e.target.value })}
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                Tech Stack (pisahkan dengan koma)
              </label>
              <input
                type="text"
                value={stackInput}
                onChange={(e) => setStackInput(e.target.value)}
                placeholder="React, TypeScript, Tailwind, Supabase"
                style={inputStyle}
                className="font-mono-tag h-10 w-full rounded-xl border px-3 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Live Preview URL
                </label>
                <input
                  type="url"
                  value={editing.live_url}
                  onChange={(e) => setEditing({ ...editing, live_url: e.target.value })}
                  placeholder="https://..."
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Repository URL
                </label>
                <input
                  type="url"
                  value={editing.repo_url}
                  onChange={(e) => setEditing({ ...editing, repo_url: e.target.value })}
                  placeholder="https://github.com/..."
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-xs"
                />
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium" style={{ color: 'var(--adm-text-main)' }}>
              <input
                type="checkbox"
                checked={editing.is_published}
                onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                className="h-4 w-4 rounded accent-[#637ae8]"
              />
              <span>Publikasikan langsung di halaman portofolio</span>
            </label>

            {errorMsg ? (
              <p role="alert" className="text-xs font-medium" style={{ color: 'var(--adm-danger-text)' }}>
                {errorMsg}
              </p>
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                style={{
                  backgroundColor: 'var(--adm-card-subtle)',
                  color: 'var(--adm-text-body)',
                }}
                className="min-h-[42px] rounded-xl px-4 text-xs font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                style={{ backgroundColor: 'var(--adm-accent)' }}
                className="min-h-[42px] rounded-xl px-5 text-xs font-medium text-white"
              >
                Simpan Proyek
              </button>
            </div>
          </form>
        ) : null}
      </BottomSheet>
    </div>
  );
}
