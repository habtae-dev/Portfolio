import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import i18n from '../../i18n';
import en from '../../i18n/locales/en.json';
import am from '../../i18n/locales/am.json';
import { useLocale } from '../../context/LocaleContext';
import { flatten, unflatten } from '../../utils/flat';
import { errMsg } from '../../utils/errors';
import { Badge, Field, IconBtn, LoadingBlock, PageHeader, Panel, Spinner, Toggle, useConfirm } from '../ui';

const BUNDLED = { en, am };
const RTL = ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ckb', 'yi'];

/* ---------- 1. languages ---------- */
function LanguagesPanel() {
  const { t } = useTranslation();
  const { refreshLocales } = useLocale();
  const confirm = useConfirm();
  const [cfg, setCfg] = useState(null);
  const [saved, setSaved] = useState('');
  const [busy, setBusy] = useState(false);
  const [add, setAdd] = useState({ code: '', name: '', nativeName: '', dir: 'ltr' });

  const load = async () => { const { data } = await api.get('/admin/locales'); setCfg(data.data); setSaved(JSON.stringify({ d: data.data.defaultLocale, l: data.data.locales })); };
  useEffect(() => { load().catch((e) => toast.error(errMsg(e))); }, []);
  if (!cfg) return <LoadingBlock />;

  const dirty = JSON.stringify({ d: cfg.defaultLocale, l: cfg.locales }) !== saved;
  const patchLocale = (code, patch) => setCfg((c) => ({ ...c, locales: c.locales.map((l) => (l.code === code ? { ...l, ...patch } : l)) }));

  const save = async () => {
    setBusy(true);
    try { await api.put('/admin/locales', { defaultLocale: cfg.defaultLocale, locales: cfg.locales }); await load(); await refreshLocales(); toast.success(t('admin.common.saved')); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const addLocale = async (e) => {
    e.preventDefault();
    try {
      const code = add.code.trim().toLowerCase();
      await api.post('/admin/locales', { ...add, code, dir: RTL.includes(code.split('-')[0]) ? 'rtl' : add.dir, enabled: true });
      setAdd({ code: '', name: '', nativeName: '', dir: 'ltr' }); await load(); await refreshLocales(); toast.success(t('admin.languages.added'));
    } catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async (l) => {
    if (!(await confirm({ title: t('admin.languages.removeTitle'), body: t('admin.languages.removeBody', { lang: l.nativeName }) }))) return;
    try { await api.delete(`/admin/locales/${l.code}`); await load(); await refreshLocales(); toast.success(t('admin.common.deleted')); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <Panel title={t('admin.languages.title')} hint={t('admin.languages.hint')}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] text-start text-sm">
          <thead><tr className="text-ink-muted">
            <th className="py-2 text-start font-medium">{t('admin.languages.language')}</th><th className="text-start font-medium">{t('admin.languages.direction')}</th>
            <th className="text-start font-medium">{t('admin.languages.enabled')}</th><th className="text-start font-medium">{t('admin.languages.default')}</th><th /></tr></thead>
          <tbody className="divide-y divide-hairline">
            {cfg.locales.map((l) => (
              <tr key={l.code}>
                <td className="py-3"><span className="font-medium">{l.nativeName}</span> <span className="text-ink-muted">{l.name}</span> <Badge>{l.code}</Badge></td>
                <td><select className="field !w-24 !py-1.5" value={l.dir} onChange={(e) => patchLocale(l.code, { dir: e.target.value })} aria-label={t('admin.languages.direction')}><option value="ltr">LTR</option><option value="rtl">RTL</option></select></td>
                <td><Toggle checked={l.enabled} label={`${t('admin.languages.enabled')}: ${l.name}`} onChange={(v) => patchLocale(l.code, { enabled: v })} /></td>
                <td><input type="radio" name="default-locale" className="h-4 w-4 accent-[#2747D6]" aria-label={`${t('admin.languages.default')}: ${l.name}`} checked={cfg.defaultLocale === l.code} disabled={!l.enabled} onChange={() => setCfg((c) => ({ ...c, defaultLocale: l.code }))} /></td>
                <td className="text-end"><IconBtn danger label={t('admin.common.delete')} disabled={cfg.defaultLocale === l.code} onClick={() => remove(l)}><Trash2 size={16} /></IconBtn></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-end gap-3">
        {dirty && <span className="text-sm text-ink-muted">{t('admin.common.unsaved')}</span>}
        <button type="button" className="btn-primary btn-sm" disabled={!dirty || busy} onClick={save}>{busy ? <Spinner /> : t('admin.common.save')}</button>
      </div>

      <form onSubmit={addLocale} className="mt-8 border-t border-hairline pt-6">
        <h3 className="mb-4 font-medium">{t('admin.languages.addTitle')}</h3>
        <div className="grid gap-4 sm:grid-cols-[7rem_1fr_1fr_7rem_auto] sm:items-end">
          <Field label={t('admin.languages.code')}><input className="field" dir="ltr" placeholder="fr" required pattern="[a-zA-Z]{2,3}(-[A-Za-z0-9]{2,8})?" value={add.code} onChange={(e) => setAdd({ ...add, code: e.target.value })} /></Field>
          <Field label={t('admin.languages.name')}><input className="field" placeholder="French" required value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} /></Field>
          <Field label={t('admin.languages.nativeName')}><input className="field" placeholder="Français" required value={add.nativeName} onChange={(e) => setAdd({ ...add, nativeName: e.target.value })} /></Field>
          <Field label={t('admin.languages.direction')}><select className="field" value={add.dir} onChange={(e) => setAdd({ ...add, dir: e.target.value })}><option value="ltr">LTR</option><option value="rtl">RTL</option></select></Field>
          <button type="submit" className="btn-primary btn-sm"><Plus size={15} /> {t('admin.common.add')}</button>
        </div>
      </form>
    </Panel>
  );
}

/* ---------- 2. interface text ---------- */
function UiTextPanel() {
  const { t } = useTranslation();
  const { locales, defaultLocale } = useLocale();
  const [code, setCode] = useState(locales.find((l) => l.code !== 'en')?.code || defaultLocale);
  const [overrides, setOverrides] = useState(null);
  const [vals, setVals] = useState({});
  const [q, setQ] = useState('');
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);

  const ref = useMemo(() => flatten(en), []);
  const keys = useMemo(() => Object.keys(ref), [ref]);
  const bundled = useMemo(() => flatten(BUNDLED[code] || {}), [code]);
  const current = useMemo(() => {
    const o = flatten(overrides?.[code] || {});
    return Object.fromEntries(keys.map((k) => [k, o[k] ?? bundled[k] ?? '']));
  }, [overrides, code, keys, bundled]);

  useEffect(() => { api.get('/admin/locales/translations').then((r) => setOverrides(r.data.data)).catch((e) => toast.error(errMsg(e))); }, []);
  useEffect(() => { setVals(current); }, [current]);
  if (!overrides) return <LoadingBlock />;

  const dir = locales.find((l) => l.code === code)?.dir || 'ltr';
  const dirty = keys.some((k) => (vals[k] || '') !== (current[k] || ''));
  const needle = q.trim().toLowerCase();
  const rows = keys.filter((k) => (!missing || !vals[k]?.trim()) && (!needle || `${k} ${ref[k]} ${vals[k]}`.toLowerCase().includes(needle)));
  const filled = keys.filter((k) => vals[k]?.trim()).length;

  const save = async () => {
    setBusy(true);
    try {
      const out = {};
      keys.forEach((k) => { const v = vals[k]?.trim(); if (v && v !== bundled[k]) out[k] = v; }); // store only real overrides
      const nested = unflatten(out);
      await api.put(`/admin/locales/translations/${code}`, { translations: nested });
      i18n.removeResourceBundle(code, 'translation');
      i18n.addResourceBundle(code, 'translation', BUNDLED[code] || {}, true, true);
      i18n.addResourceBundle(code, 'translation', nested, true, true);
      i18n.emit('languageChanged', i18n.language); // re-render with new strings
      setOverrides((o) => ({ ...o, [code]: nested }));
      toast.success(t('admin.common.saved'));
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Panel title={t('admin.languages.uiTitle')} hint={t('admin.languages.uiHint')}>
      <div className="mb-4 flex flex-wrap items-end gap-4">
        <Field label={t('admin.languages.editing')}>
          <select className="field !w-auto" value={code} onChange={(e) => setCode(e.target.value)}>{locales.map((l) => <option key={l.code} value={l.code}>{l.nativeName} ({l.code})</option>)}</select>
        </Field>
        <Field label={t('admin.common.search')} className="min-w-[12rem] flex-1"><input className="field" type="search" value={q} onChange={(e) => setQ(e.target.value)} /></Field>
        <label className="flex items-center gap-2 pb-3 text-sm"><Toggle checked={missing} onChange={setMissing} label={t('admin.languages.onlyMissing')} />{t('admin.languages.onlyMissing')}</label>
      </div>
      <p className="mb-3 text-sm text-ink-muted">{t('admin.languages.progress', { filled, total: keys.length })}</p>

      <div className="max-h-[32rem] overflow-y-auto rounded-xl border border-hairline">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-stone-50 text-ink-muted"><tr><th className="px-3 py-2 text-start font-medium">{t('admin.languages.key')}</th><th className="px-3 py-2 text-start font-medium">{t('admin.languages.reference')}</th><th className="px-3 py-2 text-start font-medium">{t('admin.languages.value')}</th></tr></thead>
          <tbody className="divide-y divide-hairline">
            {rows.map((k) => (
              <tr key={k} className="align-top">
                <td className="whitespace-nowrap px-3 py-2 text-xs text-ink-muted" dir="ltr">{k}</td>
                <td className="px-3 py-2 text-ink-soft" lang="en" dir="ltr">{ref[k]}</td>
                <td className="px-3 py-1.5"><input className="field !py-1.5" dir={dir} lang={code} aria-label={k} value={vals[k] || ''} onChange={(e) => setVals((v) => ({ ...v, [k]: e.target.value }))} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex justify-end gap-3">
        <button type="button" className="btn-ghost btn-sm" disabled={!dirty} onClick={() => setVals(current)}>{t('admin.common.cancel')}</button>
        <button type="button" className="btn-primary btn-sm" disabled={!dirty || busy} onClick={save}>{busy ? <Spinner /> : t('admin.common.save')}</button>
      </div>
    </Panel>
  );
}

export default function LocaleManager() {
  const { t } = useTranslation();
  return (
    <>
      <PageHeader title={t('admin.languages.pageTitle')} />
      <div className="space-y-6"><LanguagesPanel /><UiTextPanel /></div>
    </>
  );
}
