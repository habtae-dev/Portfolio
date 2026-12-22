import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import { errMsg } from '../../utils/errors';
import { Badge, Field, FileField, IconBtn, LoadingBlock, LocalizedField, Modal, MoveButtons, MultiImageField, PageHeader, Spinner, TagInput, Toggle, useConfirm, useLocalizedText, useResource } from '../ui';

const BLANK = { title: {}, summary: {}, description: {}, category: 'web', techStack: [], thumbnail: '', images: [], liveUrl: '', githubUrl: '', featured: false, published: true };

function ProjectForm({ initial, categories, onSave, onClose }) {
  const { t } = useTranslation();
  const [f, setF] = useState(initial);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await onSave(f); onClose(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <Modal open size="lg" title={f._id ? t('admin.projects.edit') : t('admin.projects.new')} onClose={onClose}
      footer={<><button type="button" className="btn-ghost btn-sm" onClick={onClose}>{t('admin.common.cancel')}</button>
        <button type="submit" form="project-form" className="btn-primary btn-sm" disabled={busy}>{busy ? <Spinner /> : t('admin.common.save')}</button></>}>
      <form id="project-form" onSubmit={submit} className="grid gap-5">
        <LocalizedField label={t('admin.projects.titleField')} value={f.title} onChange={set('title')} />
        <LocalizedField label={t('admin.projects.summary')} value={f.summary} onChange={set('summary')} />
        <LocalizedField multiline rows={5} label={t('admin.projects.description')} value={f.description} onChange={set('description')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('admin.projects.category')} hint={t('admin.projects.categoryHint')}>
            <input className="field" list="project-categories" value={f.category} onChange={(e) => set('category')(e.target.value.toLowerCase())} required />
            <datalist id="project-categories">{[...new Set(['web', 'embedded', 'mobile', ...categories])].map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <TagInput label={t('admin.projects.tech')} hint={t('admin.projects.techHint')} value={f.techStack} onChange={set('techStack')} />
        </div>
        <FileField label={t('admin.projects.thumbnail')} value={f.thumbnail} onChange={set('thumbnail')} accept="image/jpeg,image/png,image/webp,image/avif" />
        <MultiImageField label={t('admin.projects.gallery')} value={f.images} onChange={set('images')} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('admin.projects.liveUrl')}><input className="field" type="url" dir="ltr" placeholder="https://" value={f.liveUrl || ''} onChange={(e) => set('liveUrl')(e.target.value)} /></Field>
          <Field label={t('admin.projects.githubUrl')}><input className="field" type="url" dir="ltr" placeholder="https://" value={f.githubUrl || ''} onChange={(e) => set('githubUrl')(e.target.value)} /></Field>
        </div>
        <div className="flex flex-wrap gap-8">
          <label className="flex items-center gap-3 text-sm"><Toggle checked={f.featured} onChange={set('featured')} label={t('admin.projects.featuredLabel')} />{t('admin.projects.featuredLabel')}</label>
          <label className="flex items-center gap-3 text-sm"><Toggle checked={f.published} onChange={set('published')} label={t('admin.projects.publishedLabel')} />{t('admin.projects.publishedLabel')}</label>
        </div>
      </form>
    </Modal>
  );
}

export default function ProjectsAdmin() {
  const { t } = useTranslation();
  const { items, loading, save, remove, reorder, toggle } = useResource('projects');
  const text = useLocalizedText();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(null);

  const move = (i, d) => { const ids = items.map((x) => x._id); [ids[i], ids[i + d]] = [ids[i + d], ids[i]]; reorder(ids); };
  const del = async (p) => {
    if (!(await confirm({ body: text(p.title) }))) return;
    try { await remove(p._id); toast.success(t('admin.common.deleted')); } catch (e) { toast.error(errMsg(e)); }
  };

  if (loading) return <LoadingBlock />;
  return (
    <>
      <PageHeader title={t('admin.projects.title')}>
        <button type="button" className="btn-primary btn-sm" onClick={() => setEditing({ ...BLANK })}><Plus size={16} /> {t('admin.projects.new')}</button>
      </PageHeader>

      {items.length === 0 ? <p className="rounded-2xl border border-dashed border-hairline p-12 text-center text-ink-muted">{t('admin.projects.empty')}</p> : (
        <ul className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-paper">
          {items.map((p, i) => (
            <li key={p._id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-md bg-stone-100">{p.thumbnail && <img src={assetUrl(p.thumbnail)} alt="" className="h-full w-full object-cover" />}</div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{text(p.title) || '—'}</p>
                <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted"><Badge>{p.category}</Badge>{!p.published && <Badge tone="cobalt">{t('admin.projects.draft')}</Badge>}<span className="truncate">{p.techStack.join(', ')}</span></p>
              </div>
              <div className="flex items-center">
                <IconBtn label={t('admin.projects.toggleFeatured')} pressed={p.featured} onClick={() => toggle(p._id, 'featured')}><Star size={17} className={p.featured ? 'fill-cobalt text-cobalt' : ''} /></IconBtn>
                <IconBtn label={t('admin.projects.togglePublished')} pressed={p.published} onClick={() => toggle(p._id, 'published')}>{p.published ? <Eye size={17} /> : <EyeOff size={17} />}</IconBtn>
                <MoveButtons index={i} total={items.length} onMove={move} />
                <IconBtn label={t('admin.common.edit')} onClick={() => setEditing(p)}><Pencil size={16} /></IconBtn>
                <IconBtn danger label={t('admin.common.delete')} onClick={() => del(p)}><Trash2 size={16} /></IconBtn>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && <ProjectForm initial={editing} categories={items.map((p) => p.category)} onClose={() => setEditing(null)}
        onSave={async (f) => { await save(f); toast.success(t('admin.common.saved')); }} />}
    </>
  );
}
