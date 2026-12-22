import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { errMsg } from '../../utils/errors';
import { Field, IconBtn, LoadingBlock, LocalizedField, Modal, MoveButtons, PageHeader, Spinner, useConfirm, useLocalizedText, useResource } from '../ui';

const CATS = ['frontend', 'backend', 'database', 'tools'];
const BLANK = { name: {}, category: 'frontend', proficiency: 70, icon: '' };

function SkillForm({ initial, onSave, onClose }) {
  const { t } = useTranslation();
  const [f, setF] = useState(initial); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await onSave(f); onClose(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <Modal open size="md" title={f._id ? t('admin.skills.edit') : t('admin.skills.new')} onClose={onClose}
      footer={<><button type="button" className="btn-ghost btn-sm" onClick={onClose}>{t('admin.common.cancel')}</button>
        <button type="submit" form="skill-form" className="btn-primary btn-sm" disabled={busy}>{busy ? <Spinner /> : t('admin.common.save')}</button></>}>
      <form id="skill-form" onSubmit={submit} className="grid gap-5">
        <LocalizedField label={t('admin.skills.name')} value={f.name} onChange={(v) => setF({ ...f, name: v })} />
        <Field label={t('admin.skills.category')}>
          <select className="field" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            {CATS.map((c) => <option key={c} value={c}>{t(`skills.categories.${c}`)}</option>)}
          </select>
        </Field>
        <Field label={`${t('admin.skills.proficiency')}: ${f.proficiency}%`}>
          <input type="range" min={0} max={100} step={5} value={f.proficiency} onChange={(e) => setF({ ...f, proficiency: Number(e.target.value) })} className="w-full accent-[#2747D6]" />
        </Field>
        <Field label={t('admin.skills.icon')} hint={t('admin.skills.iconHint')}><input className="field" dir="ltr" value={f.icon || ''} onChange={(e) => setF({ ...f, icon: e.target.value })} /></Field>
      </form>
    </Modal>
  );
}

export default function SkillsAdmin() {
  const { t } = useTranslation();
  const { items, loading, save, remove, reorder } = useResource('skills');
  const text = useLocalizedText();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(null);

  const move = (cat) => (i, d) => {
    // reorder inside one category, keep the rest as-is
    const ids = items.map((x) => x._id);
    const inCat = items.filter((s) => s.category === cat).map((s) => s._id);
    const a = inCat[i]; const b = inCat[i + d];
    const ia = ids.indexOf(a); const ib = ids.indexOf(b);
    [ids[ia], ids[ib]] = [ids[ib], ids[ia]];
    reorder(ids);
  };
  const del = async (s) => {
    if (!(await confirm({ body: text(s.name) }))) return;
    try { await remove(s._id); toast.success(t('admin.common.deleted')); } catch (e) { toast.error(errMsg(e)); }
  };

  if (loading) return <LoadingBlock />;
  return (
    <>
      <PageHeader title={t('admin.skills.title')}>
        <button type="button" className="btn-primary btn-sm" onClick={() => setEditing({ ...BLANK })}><Plus size={16} /> {t('admin.skills.new')}</button>
      </PageHeader>

      {items.length === 0 && <p className="rounded-2xl border border-dashed border-hairline p-12 text-center text-ink-muted">{t('admin.skills.empty')}</p>}
      <div className="space-y-6">
        {CATS.map((cat) => {
          const group = items.filter((s) => s.category === cat);
          if (!group.length) return null;
          return (
            <section key={cat}>
              <h2 className="mb-2 font-display text-lg">{t(`skills.categories.${cat}`)}</h2>
              <ul className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-paper">
                {group.map((s, i) => (
                  <li key={s._id} className="flex items-center gap-4 px-4 py-3">
                    <p className="min-w-0 flex-1 truncate font-medium">{text(s.name)}</p>
                    <div className="hidden h-1.5 w-32 overflow-hidden rounded-full bg-stone-200 sm:block"><div className="h-full bg-cobalt" style={{ width: `${s.proficiency}%` }} /></div>
                    <span className="w-10 text-end text-sm tabular-nums text-ink-muted">{s.proficiency}%</span>
                    <MoveButtons index={i} total={group.length} onMove={move(cat)} />
                    <IconBtn label={t('admin.common.edit')} onClick={() => setEditing(s)}><Pencil size={16} /></IconBtn>
                    <IconBtn danger label={t('admin.common.delete')} onClick={() => del(s)}><Trash2 size={16} /></IconBtn>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {editing && <SkillForm initial={editing} onClose={() => setEditing(null)} onSave={async (f) => { await save(f); toast.success(t('admin.common.saved')); }} />}
    </>
  );
}
