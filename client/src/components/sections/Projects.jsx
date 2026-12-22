import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { assetUrl } from '../../utils/assetUrl';
import TiltCard from '../ui/TiltCard';
import SectionShell from './SectionShell';
import ProjectArt from './ProjectArt';
import ProjectModal from './ProjectModal';

// Editorial rhythm: wide, narrow, narrow, wide...
const SPANS = ['md:col-span-4', 'md:col-span-2', 'md:col-span-2', 'md:col-span-4'];

export default function Projects() {
  const { t } = useTranslation();
  const { projects, projectMeta } = useSite();
  const [cat, setCat] = useState('all');
  const [tech, setTech] = useState(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return projects.filter((p) =>
      (cat === 'all' || p.category === cat)
      && (!tech || p.techStack.some((x) => x.toLowerCase() === tech.toLowerCase()))
      && (!needle || `${p.title} ${p.summary} ${p.techStack.join(' ')}`.toLowerCase().includes(needle)));
  }, [projects, cat, tech, q]);

  const filtered = cat !== 'all' || tech || q;
  const clear = () => { setCat('all'); setTech(null); setQ(''); };
  const catLabel = (c) => t(`projects.categories.${c}`, { defaultValue: c });

  return (
    <SectionShell id="projects" title={t('projects.heading')} wide>
      <div className="mb-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label={t('nav.projects')} className="flex flex-wrap gap-2">
            {['all', ...(projectMeta.categories || [])].map((c) => (
              <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c === 'all' ? t('projects.all') : catLabel(c)}</button>
            ))}
          </div>
          <label className="relative block w-full sm:w-64">
            <span className="sr-only">{t('projects.search')}</span>
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('projects.search')} className="field !ps-10 !py-2" />
          </label>
        </div>
        {projectMeta.technologies?.length > 0 && (
          <div role="group" aria-label={t('projects.technology')} className="flex flex-wrap gap-1.5">
            {projectMeta.technologies.map((x) => (
              <button key={x} type="button" aria-pressed={tech === x} onClick={() => setTech(tech === x ? null : x)}
                className="rounded-md px-2.5 py-1 text-sm text-ink-muted transition-colors hover:text-ink aria-pressed:bg-cobalt-soft aria-pressed:text-cobalt-deep">{x}</button>
            ))}
          </div>
        )}
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-hairline p-12 text-center">
          <p className="text-ink-soft">{t('projects.empty')}</p>
          {filtered && <button type="button" className="btn-ghost mt-5" onClick={clear}>{t('projects.clear')}</button>}
        </div>
      ) : (
        <ul className="grid gap-x-8 gap-y-14 md:grid-cols-6">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => {
              const wide = SPANS[i % SPANS.length] === 'md:col-span-4';
              const thumb = p.thumbnail || p.images?.[0];
              return (
                <motion.li key={p._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                  className={SPANS[i % SPANS.length]}>
                  <TiltCard className="rounded-xl">
                    <button type="button" onClick={() => setOpen(p)} data-cursor-label={t('projects.details')} className="block w-full text-start">
                      <span className={`relative block overflow-hidden rounded-xl bg-stone-100 ring-1 ring-hairline ${wide ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
                        {thumb ? <img src={assetUrl(thumb)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /> : <ProjectArt seed={p.slug || p.title} label={catLabel(p.category)} />}
                        {p.featured && <span className="absolute start-3 top-3 rounded-full bg-canvas/90 px-3 py-1 text-xs font-medium text-ink shadow-soft">{t('projects.featured')}</span>}
                      </span>
                      <span className="mt-5 block font-display text-2xl font-medium leading-snug">{p.title}</span>
                      <span className="mt-2 block max-w-[52ch] text-ink-soft">{p.summary}</span>
                      {p.techStack?.length > 0 && <span className="mt-3 block text-sm text-ink-muted">{p.techStack.join(', ')}</span>}
                    </button>
                  </TiltCard>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <AnimatePresence>{open && <ProjectModal key={open._id} project={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </SectionShell>
  );
}
