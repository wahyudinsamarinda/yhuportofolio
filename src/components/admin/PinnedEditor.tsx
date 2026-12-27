import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { pinnedItemSchema } from '../../lib/validators';
import type { PinnedItem } from '../../types/portfolio';
import { BottomSheet } from '../mobile-ui/BottomSheet';

interface PinnedEditorProps {
  onNotify: (msg: string) => void;
}

export function PinnedEditor({ onNotify }: PinnedEditorProps) {
  const { store, savePinnedItem, deletePinnedItem } = useData();
  const [editing, setEditing] = useState<PinnedItem | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openNew = () => {
    setErrorMsg(null);
    setEditing({
      id: `pin-${Date.now()}`,
      sort_order: store.pinned_items.length + 1,
      title_id: '',
      title_en: '',
      desc_id: '',
      desc_en: '',
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setErrorMsg(null);

    const parsed = pinnedItemSchema.safeParse({
      sort_order: Number(editing.sort_order),
      title_id: editing.title_id,
      title_en: editing.title_en,
      desc_id: editing.desc_id,
      desc_en: editing.desc_en,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Periksa data kartu.');
      return;
    }

    await savePinnedItem({
      ...editing,
      ...parsed.data,
    });
    setEditing(null);
    onNotify('Kartu sorotan disimpan');
  };

  const inputStyle = {
    backgroundColor: 'var(--adm-card-subtle)',
    borderColor: 'var(--adm-border)',
    color: 'var(--adm-text-main)',
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--adm-text-main)' }}>
            Kartu Disematkan / Sorotan (1–6)
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--adm-text-muted)' }}>
            Ditampilkan dalam grid bernomor biru di halaman depan.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          style={{ backgroundColor: 'var(--adm-accent)' }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-medium text-white"
        >
          <Plus className="h-4 w-4" strokeWidth={1.9} />
          <span>Tambah Sorotan</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[...store.pinned_items]
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((item, idx) => (
            <div key={item.id} className="admin-card flex flex-col justify-between p-5">
              <div className="flex items-start gap-3.5">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-semibold tabular-nums"
                  style={{
                    backgroundColor: 'var(--adm-accent-tint)',
                    color: 'var(--adm-accent)',
                  }}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-sm font-semibold" style={{ color: 'var(--adm-text-main)' }}>
                    {item.title_id}
                  </h3>
                  <p className="mt-0.5 text-xs" style={{ color: 'var(--adm-text-body)' }}>
                    {item.desc_id}
                  </p>
                  {item.title_en ? (
                    <p className="mt-1.5 text-[11px]" style={{ color: 'var(--adm-text-muted)' }}>
                      EN: {item.title_en}
                    </p>
                  ) : null}
                </div>
              </div>

              <div
                className="mt-4 flex items-center justify-end gap-2 border-t pt-3"
                style={{ borderColor: 'var(--adm-border)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setEditing(item);
                  }}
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
                    await deletePinnedItem(item.id);
                    onNotify('Kartu sorotan dihapus');
                  }}
                  style={{
                    backgroundColor: 'var(--adm-danger-bg)',
                    color: 'var(--adm-danger-text)',
                  }}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}
      </div>

      <BottomSheet
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit Kartu Sorotan"
        variant="admin"
        closeLabel="Tutup"
      >
        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                Urutan
              </label>
              <input
                type="number"
                min={1}
                value={editing.sort_order}
                onChange={(e) =>
                  setEditing({ ...editing, sort_order: Number(e.target.value) || 1 })
                }
                style={inputStyle}
                className="h-11 w-28 rounded-xl border px-3 text-sm tabular-nums"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Judul (ID)
                </label>
                <input
                  type="text"
                  value={editing.title_id}
                  onChange={(e) => setEditing({ ...editing, title_id: e.target.value })}
                  style={inputStyle}
                  className="h-11 w-full rounded-xl border px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Title (EN — opsional)
                </label>
                <input
                  type="text"
                  value={editing.title_en}
                  onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
                  style={inputStyle}
                  className="h-11 w-full rounded-xl border px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Deskripsi (ID)
                </label>
                <input
                  type="text"
                  value={editing.desc_id}
                  onChange={(e) => setEditing({ ...editing, desc_id: e.target.value })}
                  style={inputStyle}
                  className="h-11 w-full rounded-xl border px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Description (EN — opsional)
                </label>
                <input
                  type="text"
                  value={editing.desc_en}
                  onChange={(e) => setEditing({ ...editing, desc_en: e.target.value })}
                  style={inputStyle}
                  className="h-11 w-full rounded-xl border px-3 text-sm"
                />
              </div>
            </div>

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
                Simpan
              </button>
            </div>
          </form>
        ) : null}
      </BottomSheet>
    </div>
  );
}
