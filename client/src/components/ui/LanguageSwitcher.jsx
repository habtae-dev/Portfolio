import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Globe } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';

export default function LanguageSwitcher() {
  const { t } = useTranslation();
  const { locales, language, setLanguage } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  if (locales.length < 2) return null;
  const current = locales.find((l) => l.code === language);

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={t('nav.language')}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-full border border-hairline bg-paper/70 px-3 py-1.5 text-sm text-ink-soft transition-colors hover:border-ink/40">
        <Globe size={15} aria-hidden="true" />
        <span>{current?.nativeName || language}</span>
      </button>
      {open && (
        <ul role="listbox" aria-label={t('nav.language')}
          className="absolute end-0 top-full z-50 mt-2 min-w-[11rem] overflow-hidden rounded-xl border border-hairline bg-paper p-1 shadow-lift">
          {locales.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === language}>
              <button type="button" lang={l.code} dir={l.dir}
                onClick={() => { setOpen(false); if (l.code !== language) setLanguage(l.code); }}
                className="flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-start text-sm text-ink hover:bg-stone-50">
                <span>{l.nativeName}</span>
                {l.code === language && <Check size={15} className="text-cobalt" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
