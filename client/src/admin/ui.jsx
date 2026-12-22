import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowUp, FileText, ImagePlus, Loader2, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useLocale } from '../context/LocaleContext';
import { assetUrl } from '../utils/assetUrl';
import { errMsg } from '../utils/errors';

/* ---------- layout bits ---------- */
export const PageHeader = ({ title, children }) => (
  <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
    <h1 className="font-display text-3xl font-medium">{title}</h1>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </div>
);

export const Spinner = ({ className = '' }) => <Loader2 className={`animate-spin ${className}`} size={18} aria-hidden="true" />;

export const LoadingBlock = () => {
  const { t } = useTranslation();
  return <div role="status" className="flex items-center gap-3 py-16 text-ink-muted"><Spinner /> {t('admin.common.loading')}</div>;
};

export const Panel = ({ title, hint, children, className = '' }) => (
  <section className={`rounded-2xl border border-hairline bg-paper p-6 ${className}`}>
    {title && <h2 className="font-display text-xl font-medium">{title}</h2>}
    {hint && <p className="mt-1 text-sm text-ink-muted">{hint}</p>}
    <div className={title ? 'mt-5' : ''}>{children}</div>
  </section>
);

export const Field = ({ label, hint, children, className = '' }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
  </label>
);

export const Badge = ({ children, tone = 'stone' }) => {
  const tones = { stone: 'bg-stone-100 text-ink-soft', cobalt: 'bg-cobalt-soft text-cobalt-deep', jade: 'bg-jade-soft text-jade' };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
};

export const IconBtn = ({ label, onClick, children, danger = false, disabled = false, pressed }) => (
  <button type="button" title={label} aria-label={label} aria-pressed={pressed} disabled={disabled} onClick={onClick}
    className={`grid h-9 w-9 place-items-center rounded-lg border border-transparent transition-colors disabled:opacity-30 ${danger ? 'text-red-600 hover:bg-red-50' : 'text-ink-soft hover:bg-stone-100 hover:text-ink'}`}>
    {children}
  </button>
);

export const MoveButtons = ({ index, total, onMove }) => {
  const { t } = useTranslation();
  return (
    <span className="inline-flex">
      <IconBtn label={t('admin.common.moveUp')} disabled={index === 0} onClick={() => onMove(index, -1)}><ArrowUp size={16} /></IconBtn>
      <IconBtn label={t('admin.common.moveDown')} disabled={index === total - 1} onClick={() => onMove(index, 1)}><ArrowDown size={16} /></IconBtn>
    </span>
  );
};

export function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={!!checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-cobalt' : 'bg-stone-300'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'start-[1.375rem]' : 'start-0.5'}`} />
    </button>
  );
}

/* ---------- modal + confirm ---------- */
const modalStack = [];

export function Modal({ open, title, onClose, children, footer, size = 'md' }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const id = Symbol('modal'); modalStack.push(id);
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.querySelector('[data-autofocus],input,textarea,select')?.focus();
    const onKey = (e) => {
      if (modalStack[modalStack.length - 1] !== id) return;
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const f = ref.current.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),textarea,select');
      if (!f.length) return;
      const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      modalStack.splice(modalStack.indexOf(id), 1);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  const width = size === 'lg' ? 'max-w-3xl' : size === 'sm' ? 'max-w-md' : 'max-w-xl';
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className={`my-8 w-full ${width} rounded-2xl bg-paper shadow-lift`}>
        <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
          <h2 className="font-display text-xl font-medium">{title}</h2>
          <IconBtn label={t('admin.common.close')} onClick={onClose}><X size={18} /></IconBtn>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-hairline px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

const ConfirmContext = createContext(null);
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }) {
  const { t } = useTranslation();
  const [state, setState] = useState(null);
  const confirm = useCallback((opts = {}) => new Promise((resolve) => setState({ ...opts, resolve })), []);
  const close = (v) => { state?.resolve(v); setState(null); };
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal open={!!state} size="sm" title={state?.title || t('admin.common.deleteTitle')} onClose={() => close(false)}
        footer={<>
          <button type="button" className="btn-ghost btn-sm" onClick={() => close(false)}>{t('admin.common.cancel')}</button>
          <button type="button" data-autofocus className={`${state?.danger === false ? 'btn-primary' : 'btn-danger'} btn-sm`} onClick={() => close(true)}>{state?.confirmLabel || t('admin.common.delete')}</button>
        </>}>
        <p className="text-ink-soft">{state?.body || t('admin.common.deleteBody')}</p>
      </Modal>
    </ConfirmContext.Provider>
  );
}

/* ---------- localized input: one tab per enabled language ---------- */
export function LocalizedField({ label, value, onChange, multiline = false, rows = 4, hint }) {
  const { t } = useTranslation();
  const { locales, defaultLocale } = useLocale();
  const [active, setActive] = useState(defaultLocale);
  const v = value && typeof value === 'object' ? value : {};
  const cur = locales.find((l) => l.code === active) || locales[0];
  const fallback = (v[defaultLocale] || v.en || '').slice(0, 90);
  const props = {
    className: 'field', dir: cur.dir, lang: cur.code, value: v[cur.code] || '',
    onChange: (e) => onChange({ ...v, [cur.code]: e.target.value }),
    placeholder: cur.code !== defaultLocale && fallback ? t('admin.common.fallbackHint', { value: fallback }) : '',
  };
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-end justify-between gap-2">
        <span className="text-sm font-medium text-ink-soft">{label}</span>
        <div role="tablist" aria-label={label} className="flex gap-1">
          {locales.map((l) => {
            const filled = !!v[l.code]?.trim();
            return (
              <button key={l.code} type="button" role="tab" aria-selected={l.code === cur.code} title={l.name} onClick={() => setActive(l.code)}
                className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors ${l.code === cur.code ? 'bg-ink text-canvas' : 'text-ink-muted hover:bg-stone-100'}`}>
                {l.code.toUpperCase()}
                <span className={`h-1.5 w-1.5 rounded-full ${filled ? 'bg-jade' : 'bg-stone-300'}`} aria-label={filled ? '✓' : '–'} />
              </button>
            );
          })}
        </div>
      </div>
      {multiline ? <textarea rows={rows} {...props} /> : <input type="text" {...props} />}
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

/* ---------- uploads ---------- */
async function upload(file) {
  const fd = new FormData(); fd.append('file', file);
  const { data } = await api.post('/admin/upload', fd);
  return data.url;
}

export function FileField({ label, value, onChange, accept = 'image/*', kind = 'image' }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const pick = async (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    setBusy(true);
    try { onChange(await upload(file)); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
      <div className="flex items-center gap-3 rounded-lg border border-dashed border-hairline bg-stone-50/60 p-3">
        {value && kind === 'image' ? <img src={assetUrl(value)} alt="" className="h-16 w-16 rounded-md object-cover" />
          : value ? <a href={assetUrl(value)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-cobalt hover:underline"><FileText size={18} />{value.split('/').pop()}</a>
            : <span className="grid h-16 w-16 place-items-center rounded-md bg-stone-100 text-ink-muted"><ImagePlus size={20} /></span>}
        <div className="ms-auto flex gap-2">
          <input ref={input} type="file" accept={accept} className="sr-only" onChange={pick} tabIndex={-1} />
          <button type="button" className="btn-ghost btn-sm" disabled={busy} onClick={() => input.current.click()}>
            {busy ? <Spinner /> : <Upload size={15} />} {busy ? t('admin.common.uploading') : value ? t('admin.common.replace') : t('admin.common.upload')}
          </button>
          {value && <IconBtn danger label={t('admin.common.remove')} onClick={() => onChange('')}><Trash2 size={16} /></IconBtn>}
        </div>
      </div>
    </div>
  );
}

export function MultiImageField({ label, value = [], onChange }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const add = async (e) => {
    const files = [...(e.target.files || [])]; e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    try {
      const urls = [];
      for (const f of files) urls.push(await upload(f));
      onChange([...value, ...urls]);
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const move = (i, d) => { const a = [...value]; [a[i], a[i + d]] = [a[i + d], a[i]]; onChange(a); };
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
      <ul className="mb-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((src, i) => (
          <li key={src} className="group relative overflow-hidden rounded-lg border border-hairline">
            <img src={assetUrl(src)} alt="" className="aspect-[4/3] w-full object-cover" />
            <div className="flex items-center justify-between bg-paper px-1">
              <MoveButtons index={i} total={value.length} onMove={move} />
              <IconBtn danger label={t('admin.common.remove')} onClick={() => onChange(value.filter((x) => x !== src))}><Trash2 size={16} /></IconBtn>
            </div>
          </li>
        ))}
      </ul>
      <input ref={input} type="file" multiple accept="image/*" className="sr-only" onChange={add} tabIndex={-1} />
      <button type="button" className="btn-ghost btn-sm" disabled={busy} onClick={() => input.current.click()}>
        {busy ? <Spinner /> : <ImagePlus size={15} />} {busy ? t('admin.common.uploading') : t('admin.common.add')}
      </button>
    </div>
  );
}

export function TagInput({ label, value = [], onChange, hint, suggestions = [], listId }) {
  const [draft, setDraft] = useState('');
  const commit = () => {
    const parts = draft.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length) onChange([...new Set([...value, ...parts])]);
    setDraft('');
  };
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-hairline bg-paper/80 p-2 focus-within:border-cobalt focus-within:ring-2 focus-within:ring-cobalt/20">
        {value.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-1 text-sm">
            {tag}<button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((x) => x !== tag))} className="text-ink-muted hover:text-red-600"><X size={13} /></button>
          </span>
        ))}
        <input value={draft} list={listId} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); } else if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1)); }}
          className="min-w-[8rem] flex-1 bg-transparent px-1 py-1 text-[15px] outline-none" />
        {listId && <datalist id={listId}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
      </div>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

/* ---------- data hook for ordered CRUD resources ---------- */
export function useResource(path) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { const { data } = await api.get(`/admin/${path}`); setItems(data.data); }
    catch (err) { toast.error(errMsg(err)); }
    finally { setLoading(false); }
  }, [path]);
  useEffect(() => { load(); }, [load]);

  const save = useCallback(async (item) => {
    const res = item._id ? await api.put(`/admin/${path}/${item._id}`, item) : await api.post(`/admin/${path}`, item);
    await load();
    return res.data.data;
  }, [path, load]);

  const remove = useCallback(async (id) => {
    await api.delete(`/admin/${path}/${id}`);
    setItems((prev) => prev.filter((x) => x._id !== id));
  }, [path]);

  const reorder = useCallback(async (ids) => {
    setItems((prev) => ids.map((id) => prev.find((x) => x._id === id)));
    try { await api.put(`/admin/${path}/reorder`, { ids }); } catch (err) { toast.error(errMsg(err)); load(); }
  }, [path, load]);

  const toggle = useCallback(async (id, field) => {
    try {
      const { data } = await api.patch(`/admin/${path}/${id}/${field}`, {});
      setItems((prev) => prev.map((x) => (x._id === id ? data.data : x)));
    } catch (err) { toast.error(errMsg(err)); }
  }, [path]);

  return { items, loading, reload: load, save, remove, reorder, toggle };
}

/** Title in the default language (falls back to any). */
export const useLocalizedText = () => {
  const { defaultLocale } = useLocale();
  return (v) => (typeof v === 'string' ? v : v?.[defaultLocale] || v?.en || Object.values(v || {}).find(Boolean) || '');
};
