import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { profileSchema } from '../../lib/validators';
import { AvatarUploader } from './AvatarUploader';

interface ProfileEditorProps {
  onNotify: (msg: string) => void;
}

export function ProfileEditor({ onNotify }: ProfileEditorProps) {
  const { store, updateProfile } = useData();
  const [form, setForm] = useState(store.profile);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm(store.profile);
  }, [store.profile]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = profileSchema.safeParse({
      full_name: form.full_name,
      role_id: form.role_id,
      role_en: form.role_en,
      headline_id: form.headline_id,
      headline_en: form.headline_en,
      subheadline_id: form.subheadline_id,
      subheadline_en: form.subheadline_en,
      bio_id: form.bio_id,
      bio_en: form.bio_en,
      location: form.location,
      email: form.email,
      whatsapp: form.whatsapp,
      github_url: form.github_url,
      linkedin_url: form.linkedin_url,
      cv_url: form.cv_url,
      is_available: form.is_available,
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Periksa kembali data profil.');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile(parsed.data);
      onNotify('Profil berhasil disimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--adm-card-subtle)',
    borderColor: 'var(--adm-border)',
    color: 'var(--adm-text-main)',
  };

  return (
    <div className="space-y-6">
      <AvatarUploader onNotify={onNotify} />

      <form onSubmit={handleSubmit} className="admin-card space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--adm-border)' }}>
          <div>
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--adm-text-main)' }}>
              Data Profil & Copywriting (ID | EN)
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--adm-text-muted)' }}>
              Kolom EN boleh dikosongkan — sistem otomatis menampilkan versi ID sebagai fallback.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs font-medium" style={{ color: 'var(--adm-text-main)' }}>
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
              className="h-4 w-4 rounded accent-[#637ae8]"
            />
            <span>Status: Tersedia untuk proyek baru</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Nama Lengkap
            </label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              style={inputStyle}
              className="h-11 w-full rounded-xl border px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Lokasi
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              style={inputStyle}
              className="h-11 w-full rounded-xl border px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Peran / Role (ID)
            </label>
            <input
              type="text"
              value={form.role_id}
              onChange={(e) => setForm({ ...form, role_id: e.target.value })}
              style={inputStyle}
              className="h-11 w-full rounded-xl border px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Role (EN — opsional)
            </label>
            <input
              type="text"
              value={form.role_en}
              onChange={(e) => setForm({ ...form, role_en: e.target.value })}
              style={inputStyle}
              className="h-11 w-full rounded-xl border px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Headline Hero (ID)
            </label>
            <textarea
              rows={2}
              value={form.headline_id}
              onChange={(e) => setForm({ ...form, headline_id: e.target.value })}
              style={inputStyle}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Headline Hero (EN — opsional)
            </label>
            <textarea
              rows={2}
              value={form.headline_en}
              onChange={(e) => setForm({ ...form, headline_en: e.target.value })}
              style={inputStyle}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Subheadline Hero (ID)
            </label>
            <textarea
              rows={3}
              value={form.subheadline_id}
              onChange={(e) => setForm({ ...form, subheadline_id: e.target.value })}
              style={inputStyle}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Subheadline Hero (EN — opsional)
            </label>
            <textarea
              rows={3}
              value={form.subheadline_en}
              onChange={(e) => setForm({ ...form, subheadline_en: e.target.value })}
              style={inputStyle}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Tentang / Cara Kerja (ID)
            </label>
            <textarea
              rows={4}
              value={form.bio_id}
              onChange={(e) => setForm({ ...form, bio_id: e.target.value })}
              style={inputStyle}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              About / Approach (EN — opsional)
            </label>
            <textarea
              rows={4}
              value={form.bio_en}
              onChange={(e) => setForm({ ...form, bio_en: e.target.value })}
              style={inputStyle}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Email Kontak
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              style={inputStyle}
              className="h-11 w-full rounded-xl border px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              Nomor WhatsApp (kode negara, misal 62812...)
            </label>
            <input
              type="text"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              style={inputStyle}
              className="h-11 w-full rounded-xl border px-3.5 text-sm tabular-nums"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              GitHub URL
            </label>
            <input
              type="url"
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
              style={inputStyle}
              className="h-11 w-full rounded-xl border px-3.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
              LinkedIn URL
            </label>
            <input
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
              style={inputStyle}
              className="h-11 w-full rounded-xl border px-3.5 text-sm"
            />
          </div>
        </div>

        {errorMsg ? (
          <p role="alert" className="text-xs font-medium" style={{ color: 'var(--adm-danger-text)' }}>
            {errorMsg}
          </p>
        ) : null}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            style={{ backgroundColor: 'var(--adm-accent)' }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Save className="h-4 w-4" strokeWidth={1.85} />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Profil'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
