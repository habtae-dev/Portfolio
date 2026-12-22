import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { useLocale } from '../../context/LocaleContext';
import { setIn } from '../../utils/flat';
import { errMsg } from '../../utils/errors';
import AnimatedPortrait from '../../components/ui/AnimatedPortrait';
import { Field, FileField, IconBtn, LoadingBlock, LocalizedField, MoveButtons, PageHeader, Panel, Spinner } from '../ui';

const PRESETS = ['static', 'tilt', 'tilt-breathe', 'shader'];
const SOCIALS = ['github', 'linkedin', 'twitter', 'telegram', 'website'];

export default function ProfileEditor() {
  const { t } = useTranslation();
  const { locales } = useLocale();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const snapshot = useRef('');

  useEffect(() => {
    api.get('/admin/profile').then((r) => { setForm(r.data.data); snapshot.current = JSON.stringify(r.data.data); })
      .catch((e) => toast.error(errMsg(e)));
  }, []);

  const dirty = form && JSON.stringify(form) !== snapshot.current;
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!form) return <LoadingBlock />;
  const set = (path) => (value) => setForm((f) => setIn(f, path, value));
  const input = (path, props = {}) => ({ className: 'field', value: path.split('.').reduce((o, k) => o?.[k], form) ?? '', onChange: (e) => set(path)(props.type === 'number' ? Number(e.target.value) : e.target.value), ...props });
  const list = (key) => form[key] || [];
  const moveIn = (key) => (i, d) => { const a = [...list(key)]; [a[i], a[i + d]] = [a[i + d], a[i]]; set(key)(a); };

  const save = async () => {
    setSaving(true);
    try {
      const body = { ...form, titles: list('titles').filter((x) => Object.values(x || {}).some((v) => v?.trim())) };
      const { data } = await api.put('/admin/profile', body);
      setForm(data.data); snapshot.current = JSON.stringify(data.data);
      toast.success(t('admin.common.saved'));
    } catch (e) { toast.error(errMsg(e)); } finally { setSaving(false); }
  };

  const p = form.portrait || {};
  return (
    <>
      <PageHeader title={t('admin.profile.title')} />
      <div className="space-y-6 pb-24">
        <Panel title={t('admin.profile.identity')}>
          <div className="grid gap-5">
            <LocalizedField label={t('admin.profile.name')} value={form.name} onChange={set('name')} />
            <LocalizedField label={t('admin.profile.roleTitle')} value={form.title} onChange={set('title')} />
            <LocalizedField label={t('admin.profile.tagline')} value={form.tagline} onChange={set('tagline')} />
            <LocalizedField label={t('admin.profile.location')} value={form.location} onChange={set('location')} />
            <LocalizedField label={t('admin.profile.availability')} value={form.availability} onChange={set('availability')} />
          </div>
        </Panel>

        <Panel title={t('admin.profile.bioSection')}>
          <div className="grid gap-5">
            <LocalizedField multiline rows={5} label={t('admin.profile.bio')} value={form.bio} onChange={set('bio')} />
            <LocalizedField multiline rows={5} label={t('admin.profile.aboutBio')} value={form.aboutBio} onChange={set('aboutBio')} />
          </div>
        </Panel>

        <Panel title={t('admin.profile.typewriter')} hint={t('admin.profile.typewriterHint')}>
          <ul className="space-y-4">
            {list('titles').map((title, i) => (
              <li key={i} className="flex items-start gap-2">
                <div className="flex-1"><LocalizedField label={`#${i + 1}`} value={title} onChange={(v) => set('titles')(list('titles').map((x, j) => (j === i ? v : x)))} /></div>
                <div className="mt-6 flex"><MoveButtons index={i} total={list('titles').length} onMove={moveIn('titles')} />
                  <IconBtn danger label={t('admin.common.remove')} onClick={() => set('titles')(list('titles').filter((_, j) => j !== i))}><Trash2 size={16} /></IconBtn></div>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-ghost btn-sm mt-4" onClick={() => set('titles')([...list('titles'), {}])}><Plus size={15} /> {t('admin.common.add')}</button>
        </Panel>

        <Panel title={t('admin.profile.contact')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('admin.profile.email')}><input {...input('email', { type: 'email', dir: 'ltr' })} /></Field>
            <Field label={t('admin.profile.phone')}><input {...input('phone', { dir: 'ltr' })} /></Field>
            {SOCIALS.map((s) => (
              <Field key={s} label={t(`admin.profile.${s}`)}><input {...input(`socials.${s}`, { type: 'url', dir: 'ltr', placeholder: 'https://' })} /></Field>
            ))}
          </div>
        </Panel>

        <Panel title={t('admin.profile.portrait')}>
          <div className="grid gap-8 md:grid-cols-[1fr_16rem]">
            <div className="space-y-5">
              <FileField label={t('admin.profile.mainImage')} value={p.image} onChange={set('portrait.image')} accept="image/jpeg,image/png,image/webp,image/avif" />
              <FileField label={t('admin.profile.secondImage')} value={p.secondaryImage} onChange={set('portrait.secondaryImage')} accept="image/jpeg,image/png,image/webp,image/avif" />
              <FileField label={t('admin.profile.motionClip')} kind="video" value={p.motionClip} onChange={set('portrait.motionClip')} accept="video/mp4,video/webm" />
              <Field label={t('admin.profile.motionPreset')}>
                <select className="field" value={p.motionPreset || 'tilt-breathe'} onChange={(e) => set('portrait.motionPreset')(e.target.value)}>
                  {PRESETS.map((x) => <option key={x} value={x}>{t(`admin.profile.presets.${x}`)}</option>)}
                </select>
              </Field>
              <LocalizedField label={t('admin.profile.alt')} value={p.alt} onChange={set('portrait.alt')} />
            </div>
            <div><p className="mb-2 text-sm font-medium text-ink-soft">{t('admin.profile.preview')}</p>
              <AnimatedPortrait src={p.image} clip={p.motionClip} alt="" name={(form.name?.en) || ''} preset={p.motionPreset} /></div>
          </div>
        </Panel>

        <Panel title={t('admin.profile.resumes')} hint={t('admin.profile.resumesHint')}>
          <div className="grid gap-5">
            {locales.map((l) => (
              <FileField key={l.code} kind="pdf" accept="application/pdf" label={t('admin.profile.resumeFor', { lang: l.nativeName })}
                value={form.resumes?.[l.code]} onChange={(url) => set('resumes')({ ...(form.resumes || {}), [l.code]: url })} />
            ))}
          </div>
        </Panel>

        <Panel title={t('admin.profile.metrics')}>
          <ul className="space-y-5">
            {list('metrics').map((m, i) => (
              <li key={i} className="rounded-xl border border-hairline p-4">
                <LocalizedField label={t('admin.profile.metricLabel')} value={m.label} onChange={(v) => set('metrics')(list('metrics').map((x, j) => (j === i ? { ...x, label: v } : x)))} />
                <div className="mt-3 flex flex-wrap items-end gap-3">
                  <Field label={t('admin.profile.metricValue')} className="w-28"><input type="number" className="field" value={m.value ?? 0} onChange={(e) => set('metrics')(list('metrics').map((x, j) => (j === i ? { ...x, value: Number(e.target.value) } : x)))} /></Field>
                  <Field label={t('admin.profile.metricSuffix')} className="w-24"><input className="field" value={m.suffix || ''} maxLength={4} onChange={(e) => set('metrics')(list('metrics').map((x, j) => (j === i ? { ...x, suffix: e.target.value } : x)))} /></Field>
                  <span className="ms-auto"><MoveButtons index={i} total={list('metrics').length} onMove={moveIn('metrics')} />
                    <IconBtn danger label={t('admin.common.remove')} onClick={() => set('metrics')(list('metrics').filter((_, j) => j !== i))}><Trash2 size={16} /></IconBtn></span>
                </div>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-ghost btn-sm mt-4" onClick={() => set('metrics')([...list('metrics'), { label: {}, value: 0, suffix: '+' }])}><Plus size={15} /> {t('admin.common.add')}</button>
        </Panel>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-hairline bg-canvas/90 backdrop-blur-md lg:ps-64">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 lg:px-8">
          <p className="text-sm text-ink-muted">{dirty ? t('admin.common.unsaved') : ''}</p>
          <button type="button" className="btn-primary btn-sm" disabled={!dirty || saving} onClick={save}>{saving ? <><Spinner /> {t('admin.common.saving')}</> : t('admin.common.save')}</button>
        </div>
      </div>
    </>
  );
}
