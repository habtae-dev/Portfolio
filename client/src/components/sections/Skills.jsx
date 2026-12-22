import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext';
import SectionShell from './SectionShell';

const ORDER = ['frontend', 'backend', 'database', 'tools'];

export default function Skills() {
  const { t } = useTranslation();
  const { skills } = useSite();
  const [cat, setCat] = useState('all');
  const cats = useMemo(() => ORDER.filter((c) => skills.some((s) => s.category === c)), [skills]);
  const shown = cat === 'all' ? skills : skills.filter((s) => s.category === cat);

  return (
    <SectionShell id="skills" title={t('skills.heading')}>
      <div role="group" aria-label={t('nav.skills')} className="mb-8 flex flex-wrap gap-2">
        {['all', ...cats].map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c === 'all' ? t('skills.all') : t(`skills.categories.${c}`)}
          </button>
        ))}
      </div>

      <ul className="[perspective:900px]">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((s) => (
            <motion.li key={s._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 rounded-lg border-b border-hairline px-3 py-4 transition-all duration-300 hover:bg-paper/80 hover:shadow-soft sm:grid-cols-[14rem_1fr_3rem]">
              <div>
                <p className="font-display text-xl text-ink">{s.name}</p>
                <p className="text-sm text-ink-muted">{t(`skills.categories.${s.category}`)}</p>
              </div>
              <span className="text-end text-sm tabular-nums text-ink-muted sm:order-3">{s.proficiency}%</span>
              <div className="col-span-2 h-[3px] overflow-hidden rounded-full bg-stone-200 sm:col-span-1 sm:order-2"
                role="progressbar" aria-label={`${s.name} — ${t('skills.proficiency')}`} aria-valuenow={s.proficiency} aria-valuemin={0} aria-valuemax={100}>
                <motion.div className="h-full origin-left rounded-full bg-cobalt rtl:origin-right" initial={{ scaleX: 0 }} animate={{ scaleX: s.proficiency / 100 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} style={{ width: '100%' }} />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </SectionShell>
  );
}
