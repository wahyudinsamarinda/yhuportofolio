import { useRef, useState, type ChangeEvent } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { processAvatarImage } from '../../lib/imageUtils';
import { useData } from '../../context/DataContext';
import { ProfileAvatar } from '../mobile-ui/ProfileAvatar';
import { SkeletonBlock } from '../mobile-ui/SkeletonBlock';

interface AvatarUploaderProps {
  onNotify: (msg: string) => void;
}

export function AvatarUploader({ onNotify }: AvatarUploaderProps) {
  const { t } = useLanguage();
  const { store, uploadAvatar, removeAvatar } = useData();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastStats, setLastStats] = useState<{ kb: number; dim: number } | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    setIsProcessing(true);
    try {
      const processed = await processAvatarImage(file);
      await uploadAvatar(processed);
      setLastStats({
        kb: Math.max(1, Math.round(processed.sizeBytes / 1024)),
        dim: processed.width,
      });
      onNotify(t.admin.avatar.updatedToast);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses foto.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemove = async () => {
    setErrorMsg(null);
    setIsProcessing(true);
    try {
      await removeAvatar();
      setLastStats(null);
      onNotify(t.admin.avatar.removedToast);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="flex flex-col gap-5 rounded-2xl border p-5 sm:flex-row sm:items-center"
      style={{
        backgroundColor: 'var(--adm-card-subtle)',
        borderColor: 'var(--adm-border)',
      }}
    >
      {/* 1:1 Preview Frame / Skeleton during WebP processing */}
      <div className="relative h-24 w-24 shrink-0">
        {isProcessing ? (
          <SkeletonBlock className="h-24 w-24 rounded-full" />
        ) : (
          <ProfileAvatar
            src={store.profile.avatar_url}
            name={store.profile.full_name}
            sizeClass="h-24 w-24 ring-2 ring-[var(--adm-border-strong)]"
            textClass="text-2xl"
            variant="admin"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3
          className="font-display text-base font-semibold"
          style={{ color: 'var(--adm-text-main)' }}
        >
          {t.admin.avatar.title}
        </h3>
        <p
          className="mt-1 text-xs leading-relaxed"
          style={{ color: 'var(--adm-text-body)' }}
        >
          {isProcessing ? t.admin.avatar.processing : t.admin.avatar.subtitle}
        </p>

        {lastStats ? (
          <p
            className="font-mono-tag mt-1.5 text-[11px] tabular-nums"
            style={{ color: 'var(--adm-ok-text)' }}
          >
            WebP {lastStats.dim}×{lastStats.dim}px · {lastStats.kb} KB
          </p>
        ) : null}

        {errorMsg ? (
          <p
            role="alert"
            className="mt-2 text-xs font-medium"
            style={{ color: 'var(--adm-danger-text)' }}
          >
            {errorMsg}
          </p>
        ) : null}

        <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
            aria-label={t.admin.avatar.uploadBtn}
          />
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => inputRef.current?.click()}
            style={{ backgroundColor: 'var(--adm-accent)' }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.85} />
            <span>{t.admin.avatar.uploadBtn}</span>
          </button>

          {store.profile.avatar_url ? (
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleRemove}
              style={{
                backgroundColor: 'var(--adm-danger-bg)',
                color: 'var(--adm-danger-text)',
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>{t.admin.avatar.removeBtn}</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
