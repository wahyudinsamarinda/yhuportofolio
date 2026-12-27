import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { quickMessageSchema } from '../../lib/validators';

interface QuickMessageBarProps {
  onSubmitMessage: (payload: {
    sender_name: string;
    sender_contact: string;
    body: string;
  }) => Promise<void>;
  onSuccess: () => void;
  compact?: boolean;
}

export function QuickMessageBar({
  onSubmitMessage,
  onSuccess,
  compact = false,
}: QuickMessageBarProps) {
  const { t } = useLanguage();
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [body, setBody] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Silent honeypot protection against bots
    if (honeypot.trim().length > 0) {
      setSenderName('');
      setSenderContact('');
      setBody('');
      onSuccess();
      return;
    }

    const parsed = quickMessageSchema.safeParse({
      sender_name: senderName,
      sender_contact: senderContact,
      body,
      website_url: honeypot,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? t.contact.errorGeneric);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitMessage({
        sender_name: parsed.data.sender_name,
        sender_contact: parsed.data.sender_contact,
        body: parsed.data.body,
      });
      setSenderName('');
      setSenderContact('');
      setBody('');
      onSuccess();
    } catch {
      setErrorMsg(t.contact.errorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = {
    backgroundColor: 'var(--surface-subtle)',
    borderColor: 'var(--surface-border)',
    color: 'var(--text-primary)',
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
      {/* Hidden Honeypot Field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={compact ? 'hp-sheet' : 'hp-footer'}>Website URL</label>
        <input
          id={compact ? 'hp-sheet' : 'hp-footer'}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className={`grid grid-cols-1 gap-3 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div>
          <label
            htmlFor={compact ? 'msg-name-sheet' : 'msg-name-bar'}
            className="mb-1.5 block text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.contact.nameLabel}
          </label>
          <input
            id={compact ? 'msg-name-sheet' : 'msg-name-bar'}
            type="text"
            required
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder={t.contact.namePlaceholder}
            style={inputStyle}
            className="h-11 w-full rounded-xl border px-3.5 text-sm placeholder:opacity-55 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <div>
          <label
            htmlFor={compact ? 'msg-contact-sheet' : 'msg-contact-bar'}
            className="mb-1.5 block text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.contact.contactLabel}
          </label>
          <input
            id={compact ? 'msg-contact-sheet' : 'msg-contact-bar'}
            type="text"
            required
            value={senderContact}
            onChange={(e) => setSenderContact(e.target.value)}
            placeholder={t.contact.contactPlaceholder}
            style={inputStyle}
            className="h-11 w-full rounded-xl border px-3.5 text-sm placeholder:opacity-55 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor={compact ? 'msg-body-sheet' : 'msg-body-bar'}
          className="mb-1.5 block text-xs font-medium"
          style={{ color: 'var(--text-secondary)' }}
        >
          {t.contact.messageLabel}
        </label>
        <textarea
          id={compact ? 'msg-body-sheet' : 'msg-body-bar'}
          required
          rows={compact ? 4 : 3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t.contact.messagePlaceholder}
          style={inputStyle}
          className="w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed placeholder:opacity-55 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        />
      </div>

      {errorMsg ? (
        <p role="alert" className="text-xs font-medium text-rose-400">
          {errorMsg}
        </p>
      ) : null}

      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            backgroundColor: 'var(--accent-blue-strong)',
            boxShadow: '0 8px 22px -10px var(--accent-glow)',
          }}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium text-white transition-transform active:scale-[0.98] disabled:opacity-60 sm:w-auto"
        >
          <Send className="h-4 w-4" strokeWidth={1.8} />
          <span>{isSubmitting ? t.contact.sendingBtn : t.contact.sendBtn}</span>
        </button>
      </div>
    </form>
  );
}
