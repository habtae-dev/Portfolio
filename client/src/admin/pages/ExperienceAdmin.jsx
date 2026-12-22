import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Briefcase, Flag, GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
import { errMsg } from '../../utils/errors';
import { Field, IconBtn, LoadingBlock, LocalizedField, Modal, PageHeader, Spinner, Toggle, useConfirm, useLocalizedText, useResource } from '../ui';

const TYPES = ['work', 'education', 'milestone'];
const ICONS = { work: Briefcase, education: GraduationCap, milestone: Flag };
const BLANK = { type: 'work', title: {}, organization: {}, location: {}, description: {}, startDate: '', endDate: '', current: false };
const day = (d) => (d ? String(d).slice(0, 10) : '');

function ExperienceForm({ initial, onSave, onClose }) {
  const { t } = useTranslation();
  const [f, setF] = useState({ ...initial, startDate: day(initial.startDate), endDate: day(initial.endDate) });
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await onSave({ ...f, endDate: f.current || !f.endDate ? null : f.endDate }); onClose(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <Modal open size="lg" title={f._id ? t('admin.experience.edit') : t('admin.experience.new')} onClose={onClose}
      footer={<><button type="button" className="btn-ghost btn-sm" onClick={onClose}>{t('admin.common.cancel')}</button>
        <button type="submit" form="exp-form" className="btn-primary btn-sm" disabled={busy}>{busy ? <Spinner /> : t('admin.common.save')}</button></>}>
      <form id="exp-form" onSubmit={submit} className="grid gap-5">
        <Field label={t('admin.experience.type')}>
          <select className="field" value={f.type} onChange={(e) => set('type')(e.target.value)}>{TYPES.map((x) => <option key={x} value={x}>{t(`timeline.types.${x}`)}</option>)}</select>
        </Field>
        <LocalizedField label={t('admin.experience.titleField')} value={f.title} onChange={set('title')} />
        <LocalizedField label={t('admin.experience.organization')} value={f.organization} onChange={set('organization')} />
        <LocalizedField label={t('admin.experience.location')} value={f.location} onChange={set('location')} />
        <LocalizedField multiline rows={4} label={t('admin.experience.description')} value={f.description} onChange={set('description')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('admin.experience.start')}><input type="date" className="field" required value={f.startDate} onChange={(e) => set('startDate')(e.target.value)} /></Field>
          <Field label={t('admin.experience.end')}><input type="date" className="field" disabled={f.current} value={f.current ? '' : f.endDate} onChange={(e) => set('endDate')(e.target.value)} /></Field>
        </div>
        <label className="flex items-center gap-3 text-sm"><Toggle checked={f.current} onChange={set('current')} label={t('admin.experience.current')} />{t('admin.experience.current')}</label>
      </form>
    </Modal>
  );
}

export default function ExperienceAdmin() {
  const { t, i18n } = useTranslation();
  const { items, loading, save, remove } = useResource('experience');
  const text = useLocalizedText();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(null);
  const fmt = (d) => (d ? new Intl.DateTimeFormat(i18n.language, { year: 'numeric', month: 'short' }).format(new Date(d)) : '');

  const del = async (e) => {
    if (!(await confirm({ body: text(e.title) }))) return;
    try { await remove(e._id); toast.success(t('admin.common.deleted')); } catch (err) { toast.error(errMsg(err)); }
  };

  if (loading) return <LoadingBlock />;
  return (
    <>
      <PageHeader title={t('admin.experience.title')}>
        <button type="button" className="btn-primary btn-sm" onClick={() => setEditing({ ...BLANK })}><Plus size={16} /> {t('admin.experience.new')}</button>
      </PageHeader>
      <p className="-mt-4 mb-6 text-sm text-ink-muted">{t('admin.experience.orderHint')}</p>

      {items.length === 0 ? <p className="rounded-2xl border border-dashed border-hairline p-12 text-center text-ink-muted">{t('admin.experience.empty')}</p> : (
        <ul className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-paper">
          {items.map((e) => {
            const Icon = ICONS[e.type] || Flag;
            return (
              <li key={e._id} className="flex items-center gap-4 p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cobalt-soft text-cobalt"><Icon size={18} /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{text(e.title) || '—'}</p>
                  <p className="truncate text-sm text-ink-muted">{[text(e.organization), `${fmt(e.startDate)} – ${e.current ? t('timeline.present') : fmt(e.endDate)}`].filter(Boolean).join(', ')}</p>
                </div>
                <IconBtn label={t('admin.common.edit')} onClick={() => setEditing(e)}><Pencil size={16} /></IconBtn>
                <IconBtn danger label={t('admin.common.delete')} onClick={() => del(e)}><Trash2 size={16} /></IconBtn>
              </li>
            );
          })}
        </ul>
      )}
      {editing && <ExperienceForm initial={editing} onClose={() => setEditing(null)} onSave={async (f) => { await save(f); toast.success(t('admin.common.saved')); }} />}
    </>
  );
}
