import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Github, X } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import ProjectArt from './ProjectArt';

export default function ProjectModal({ project, onClose }) {
  const { t } = useTranslation();
  const panel = useRef(null);
  const closeBtn = useRef(null);
  const [idx, setIdx] = useState(0);
  const images = useMemo(() => [...new Set([project.thumbnail, ...(project.images || [])].filter(Boolean))], [project]);

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const f = panel.current.querySelectorAll('a[href],button:not([disabled])');
      if (!f.length) return;
      const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div ref={panel} role="dialog" aria-modal="true" aria-labelledby="project-modal-title"
        initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} onClick={(e) => e.stopPropagation()}
        className="relative my-8 w-full max-w-3xl overflow-hidden rounded-2xl bg-canvas shadow-lift">
        <button ref={closeBtn} type="button" onClick={onClose} aria-label={t('projects.close')}
          className="absolute end-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-canvas/90 text-ink shadow-soft hover:bg-ink hover:text-canvas">
          <X size={18} />
        </button>

        <div className="relative aspect-[16/9] bg-stone-100">
          {images.length ? <img src={assetUrl(images[idx])} alt="" className="h-full w-full object-cover" /> : <ProjectArt seed={project.slug || project.title} label={project.title} />}
        </div>
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto border-b border-hairline p-3" role="group" aria-label={t('projects.gallery')}>
            {images.map((src, i) => (
              <button key={src} type="button" onClick={() => setIdx(i)} aria-pressed={i === idx}
                className={`h-14 w-20 shrink-0 overflow-hidden rounded-md ring-offset-2 ${i === idx ? 'ring-2 ring-cobalt' : 'opacity-70 hover:opacity-100'}`}>
                <img src={assetUrl(src)} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="p-6 md:p-9">
          <p className="text-sm text-ink-muted">{t(`projects.categories.${project.category}`, { defaultValue: project.category })}</p>
          <h3 id="project-modal-title" className="mt-1 font-display text-3xl font-medium md:text-4xl">{project.title}</h3>
          <p className="mt-5 whitespace-pre-line leading-relaxed text-ink-soft">{project.description || project.summary}</p>
          {project.techStack?.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {project.techStack.map((tech) => <li key={tech} className="rounded-full bg-stone-100 px-3 py-1 text-sm text-ink-soft">{tech}</li>)}
            </ul>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            {project.liveUrl && <a className="btn-primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" /> {t('projects.liveDemo')}</a>}
            {project.githubUrl && <a className="btn-ghost" href={project.githubUrl} target="_blank" rel="noopener noreferrer"><Github size={16} aria-hidden="true" /> {t('projects.source')}</a>}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
