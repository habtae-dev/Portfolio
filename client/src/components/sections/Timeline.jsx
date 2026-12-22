import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Briefcase, Flag, GraduationCap } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import SectionShell from './SectionShell';

const ICONS = { work: Briefcase, education: GraduationCap, milestone: Flag };

export default function Timeline() {
  const { t, i18n } = useTranslation();
  const { experience } = useSite();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 65%', 'end 55%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const fmt = (d) => (d ? new Intl.DateTimeFormat(i18n.language, { year: 'numeric', month: 'short' }).format(new Date(d)) : '');

  return (
    <SectionShell id="experience" title={t('timeline.heading')}>
      <ol ref={ref} className="relative ms-3 space-y-12 border-s border-hairline ps-10">
        <motion.span aria-hidden="true" style={{ scaleY: fill }} className="absolute -start-px top-0 h-full w-px origin-top bg-cobalt" />
        {experience.map((e) => {
          const Icon = ICONS[e.type] || Flag;
          const end = e.current ? t('timeline.present') : fmt(e.endDate);
          return (
            <li key={e._id} className="relative">
              <span aria-hidden="true" className="absolute -start-[3.35rem] top-0.5 grid h-8 w-8 place-items-center rounded-full border border-hairline bg-canvas text-cobalt"><Icon size={15} /></span>
              <p className="text-sm tabular-nums text-ink-muted">{fmt(e.startDate)}{end ? ` – ${end}` : ''}</p>
              <h3 className="mt-1 font-display text-2xl font-medium">{e.title}</h3>
              <p className="text-ink-soft">{[e.organization, e.location].filter(Boolean).join(', ')}</p>
              {e.description && <p className="mt-3 max-w-[60ch] leading-relaxed text-ink-soft">{e.description}</p>}
              <span className="sr-only">{t(`timeline.types.${e.type}`)}</span>
            </li>
          );
        })}
      </ol>
    </SectionShell>
  );
}
