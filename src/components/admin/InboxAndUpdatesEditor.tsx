import { useState, type FormEvent } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Check, MailOpen, Plus, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatShortDate } from '../../lib/portfolioHelpers';
import { updateItemSchema } from '../../lib/validators';
import type { UpdateBadgeType, UpdateFeedItem } from '../../types/portfolio';
import { BottomSheet } from '../mobile-ui/BottomSheet';
import { InboxRowSkeleton } from '../mobile-ui/SkeletonBlock';
import { SwipeToDismiss } from '../mobile-ui/SwipeToDismiss';

interface InboxAndUpdatesEditorProps {
  onNotify: (msg: string) => void;
}

export function InboxAndUpdatesEditor({ onNotify }: InboxAndUpdatesEditorProps) {
  const { locale } = useLanguage();
  const {
    store,
    isRefreshing,
    markMessageRead,
    deleteMessage,
    saveUpdateItem,
    deleteUpdateItem,
  } = useData();
  const [editingUpdate, setEditingUpdate] = useState<UpdateFeedItem | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openNewUpdate = () => {
    setErrorMsg(null);
    setEditingUpdate({
      id: `upd-${Date.now()}`,
      badge_type: 'update',
      author_name: store.profile.full_name,
      author_role: 'Update Ketersediaan',
      content_id: '',
      content_en: '',
      is_active: true,
      created_at: new Date().toISOString(),
    });
  };

  const handleSaveUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUpdate) return;
    setErrorMsg(null);

    const parsed = updateItemSchema.safeParse({
      badge_type: editingUpdate.badge_type,
      author_name: editingUpdate.author_name,
      author_role: editingUpdate.author_role,
      content_id: editingUpdate.content_id,
      content_en: editingUpdate.content_en,
      is_active: editingUpdate.is_active,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Periksa kembali isi update.');
      return;
    }

    await saveUpdateItem({ ...editingUpdate, ...parsed.data });
    setEditingUpdate(null);
    onNotify('Feed update diperbarui');
  };

  const inputStyle = {
    backgroundColor: 'var(--adm-card-subtle)',
    borderColor: 'var(--adm-border)',
    color: 'var(--adm-text-main)',
  };

  return (
    <div className="space-y-8">
      {/* 1. Client Messages Inbox */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--adm-text-main)' }}>
            Kotak Masuk Pesan Klien
          </h2>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--adm-text-muted)' }}>
            Di layar HP, geser kartu pesan ke kiri/kanan untuk menghapus cepat.
          </p>
        </div>

        <div className="space-y-3">
          {isRefreshing ? (
            <>
              <InboxRowSkeleton />
              <InboxRowSkeleton />
            </>
          ) : store.messages.length === 0 ? (
            <div className="admin-card p-8 text-center">
              <MailOpen
                className="mx-auto h-7 w-7 opacity-40"
                style={{ color: 'var(--adm-text-muted)' }}
              />
              <p className="mt-2 text-sm font-medium" style={{ color: 'var(--adm-text-main)' }}>
                Kotak masuk kosong
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--adm-text-muted)' }}>
                Pesan baru dari Quick Message Bar akan muncul di sini.
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {store.messages.map((msg) => (
                <SwipeToDismiss
                  key={msg.id}
                  onDismiss={async () => {
                    await deleteMessage(msg.id);
                    onNotify('Pesan dihapus');
                  }}
                >
                  <article className="admin-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3
                            className="font-display text-sm font-semibold"
                            style={{ color: 'var(--adm-text-main)' }}
                          >
                            {msg.sender_name}
                          </h3>
                          {!msg.is_read ? (
                            <span
                              className="rounded-md px-2 py-0.5 text-[10px] font-medium"
                              style={{
                                backgroundColor: 'var(--adm-accent-tint)',
                                color: 'var(--adm-accent)',
                              }}
                            >
                              Baru
                            </span>
                          ) : null}
                        </div>
                        <p
                          className="font-mono-tag mt-0.5 text-xs"
                          style={{ color: 'var(--adm-text-muted)' }}
                        >
                          {msg.sender_contact}
                        </p>
                      </div>
                      <span
                        className="text-[11px] tabular-nums"
                        style={{ color: 'var(--adm-text-muted)' }}
                      >
                        {formatShortDate(msg.created_at, locale)}
                      </span>
                    </div>

                    <p
                      className="mt-3 text-sm leading-relaxed"
                      style={{ color: 'var(--adm-text-body)' }}
                    >
                      {msg.body}
                    </p>

                    <div
                      className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t pt-3"
                      style={{ borderColor: 'var(--adm-border)' }}
                    >
                      <button
                        type="button"
                        onClick={async () => {
                          await markMessageRead(msg.id, !msg.is_read);
                          onNotify(msg.is_read ? 'Ditandai belum dibaca' : 'Ditandai sudah dibaca');
                        }}
                        style={{
                          backgroundColor: msg.is_read
                            ? 'var(--adm-card-subtle)'
                            : 'var(--adm-ok-bg)',
                          color: msg.is_read ? 'var(--adm-text-body)' : 'var(--adm-ok-text)',
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={1.85} />
                        <span>{msg.is_read ? 'Tandai Belum Dibaca' : 'Tandai Dibaca'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          await deleteMessage(msg.id);
                          onNotify('Pesan dihapus');
                        }}
                        aria-label={`Hapus pesan dari ${msg.sender_name}`}
                        style={{
                          backgroundColor: 'var(--adm-danger-bg)',
                          color: 'var(--adm-danger-text)',
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-3 text-xs font-medium"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </article>
                </SwipeToDismiss>
              ))}
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* 2. Updates & Testimonials Manager */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold" style={{ color: 'var(--adm-text-main)' }}>
              Feed Update & Testimoni
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--adm-text-muted)' }}>
              Kartu pengumuman atau kutipan klien yang dapat di-swipe pengunjung.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewUpdate}
            style={{ backgroundColor: 'var(--adm-accent)' }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 text-xs font-medium text-white"
          >
            <Plus className="h-4 w-4" strokeWidth={1.9} />
            <span>Tambah Update</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {store.updates_feed.map((item) => (
            <div key={item.id} className="admin-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium capitalize" style={{ color: 'var(--adm-accent)' }}>
                    {item.badge_type}
                  </span>
                  <span style={{ color: 'var(--adm-text-muted)' }}>
                    {item.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--adm-text-body)' }}>
                  {item.content_id}
                </p>
                <p className="mt-2 text-xs font-medium" style={{ color: 'var(--adm-text-main)' }}>
                  {item.author_name} ·{' '}
                  <span style={{ color: 'var(--adm-text-muted)' }}>{item.author_role}</span>
                </p>
              </div>
              <div
                className="mt-4 flex justify-end gap-2 border-t pt-3"
                style={{ borderColor: 'var(--adm-border)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setEditingUpdate(item);
                  }}
                  style={{
                    backgroundColor: 'var(--adm-card-subtle)',
                    color: 'var(--adm-text-body)',
                  }}
                  className="min-h-[34px] rounded-lg px-3 text-xs font-medium"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteUpdateItem(item.id);
                    onNotify('Item update dihapus');
                  }}
                  style={{
                    backgroundColor: 'var(--adm-danger-bg)',
                    color: 'var(--adm-danger-text)',
                  }}
                  className="min-h-[34px] rounded-lg px-3 text-xs font-medium"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <BottomSheet
        isOpen={Boolean(editingUpdate)}
        onClose={() => setEditingUpdate(null)}
        title="Edit Update / Testimoni"
        variant="admin"
        closeLabel="Tutup"
      >
        {editingUpdate ? (
          <form onSubmit={handleSaveUpdate} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Tipe
                </label>
                <select
                  value={editingUpdate.badge_type}
                  onChange={(e) =>
                    setEditingUpdate({
                      ...editingUpdate,
                      badge_type: e.target.value as UpdateBadgeType,
                    })
                  }
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-xs"
                >
                  <option value="update">Update</option>
                  <option value="testimonial">Testimoni</option>
                  <option value="launch">Rilis</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Nama Penulis
                </label>
                <input
                  type="text"
                  value={editingUpdate.author_name}
                  onChange={(e) =>
                    setEditingUpdate({ ...editingUpdate, author_name: e.target.value })
                  }
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                  Peran / Label
                </label>
                <input
                  type="text"
                  value={editingUpdate.author_role}
                  onChange={(e) =>
                    setEditingUpdate({ ...editingUpdate, author_role: e.target.value })
                  }
                  style={inputStyle}
                  className="h-10 w-full rounded-xl border px-3 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                Konten (ID)
              </label>
              <textarea
                rows={3}
                value={editingUpdate.content_id}
                onChange={(e) =>
                  setEditingUpdate({ ...editingUpdate, content_id: e.target.value })
                }
                style={inputStyle}
                className="w-full rounded-xl border px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium" style={{ color: 'var(--adm-text-body)' }}>
                Content (EN — opsional)
              </label>
              <textarea
                rows={3}
                value={editingUpdate.content_en}
                onChange={(e) =>
                  setEditingUpdate({ ...editingUpdate, content_en: e.target.value })
                }
                style={inputStyle}
                className="w-full rounded-xl border px-3 py-2 text-sm"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium" style={{ color: 'var(--adm-text-main)' }}>
              <input
                type="checkbox"
                checked={editingUpdate.is_active}
                onChange={(e) =>
                  setEditingUpdate({ ...editingUpdate, is_active: e.target.checked })
                }
                className="h-4 w-4 rounded accent-[#637ae8]"
              />
              <span>Tampilkan di halaman publik</span>
            </label>

            {errorMsg ? (
              <p role="alert" className="text-xs font-medium" style={{ color: 'var(--adm-danger-text)' }}>
                {errorMsg}
              </p>
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingUpdate(null)}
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
