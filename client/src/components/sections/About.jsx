import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useSite } from '../../context/SiteContext';
import { useCapabilities } from '../../hooks/useCapabilities';
import AnimatedPortrait from '../ui/AnimatedPortrait';
import SectionShell from './SectionShell';

function CountUp({ value, suffix = '' }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: '-10%' });
  const { reducedMotion } = useCapabilities();
  const [n, setN] = useState(reducedMotion ? value : 0);

  useEffect(() => {
    if (!seen) return undefined;
    if (reducedMotion) { setN(value); return undefined; }
    let raf; const t0 = performance.now(); const dur = 1400;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      setN(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, value, reducedMotion]);

  return <span ref={ref}>{n}{suffix}</span>;
}

export default function About() {
  const { t } = useTranslation();
  const { profile } = useSite();
  const p = profile.portrait || {};
  const facts = [
    [t('about.location'), profile.location],
    [t('about.email'), profile.email && <a key="m" className="underline decoration-hairline underline-offset-4 hover:decoration-cobalt" href={`mailto:${profile.email}`}>{profile.email}</a>],
    [t('about.availability'), profile.availability],
  ].filter(([, v]) => v);

  return (
    <SectionShell id="about" title={t('about.heading')}>
      <div className="grid gap-10 sm:grid-cols-5">
        <div className="sm:col-span-2">
          <AnimatedPortrait src={p.secondaryImage || p.image} alt={p.alt || profile.name} name={profile.name} preset="tilt" aspect="1 / 1.15" />
        </div>
        <div className="sm:col-span-3">
          <p className="lede whitespace-pre-line">{profile.aboutBio || profile.bio}</p>
          {profile.aboutBio && profile.bio && <p className="mt-5 max-w-[62ch] whitespace-pre-line leading-relaxed text-ink-muted">{profile.bio}</p>}
          <dl className="mt-8 divide-y divide-hairline border-y border-hairline">
            {facts.map(([k, v]) => (
              <div key={k} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
                <dt className="text-ink-muted">{k}</dt><dd className="text-end text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {profile.metrics?.length > 0 && (
        <dl className="mt-14 grid grid-cols-3 divide-x divide-hairline rtl:divide-x-reverse">
          {profile.metrics.map((m, i) => (
            <div key={i} className="px-4 first:ps-0 last:pe-0 sm:px-8">
              <dd className="font-display text-4xl font-light text-ink md:text-6xl"><CountUp value={m.value} suffix={m.suffix} /></dd>
              <dt className="mt-2 text-sm text-ink-muted">{m.label}</dt>
            </div>
          ))}
        </dl>
      )}
    </SectionShell>
  );
}
