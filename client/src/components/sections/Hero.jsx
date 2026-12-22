import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Download, Github, Globe, Linkedin, Mail, Send, Twitter } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useCapabilities } from '../../hooks/useCapabilities';
import { useTypewriter } from '../../hooks/useTypewriter';
import { assetUrl } from '../../utils/assetUrl';
import AnimatedPortrait from '../ui/AnimatedPortrait';
import Magnetic from '../ui/Magnetic';

const SOCIALS = { github: Github, linkedin: Linkedin, twitter: Twitter, telegram: Send, website: Globe };

export default function Hero() {
  const { t } = useTranslation();
  const { profile } = useSite();
  const { reducedMotion } = useCapabilities();
  const lines = profile.titles?.length ? profile.titles : [profile.title];
  const typed = useTypewriter(lines, { enabled: !reducedMotion });
  const words = (profile.name || '').split(/\s+/).filter(Boolean);
  const socials = Object.entries(profile.socials || {}).filter(([k, v]) => v && SOCIALS[k]);

  return (
    <section id="home" className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28">
      {/* Small device (< md): portrait sits behind the typewriter/text block */}
      <div className="pointer-events-none absolute inset-0 z-0 md:hidden" aria-hidden="true">
        <AnimatedPortrait
          priority
          src={profile.portrait?.image}
          clip={profile.portrait?.motionClip}
          alt={profile.portrait?.alt || profile.name}
          name={profile.name}
          preset="static"
          mobileBackdrop
          className="h-full w-full"
        />
      </div>

      <div className="container-x relative z-10 grid items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          {profile.availability && (
            <p className="mb-8 inline-flex items-center gap-2 text-[15px] text-ink-soft">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-jade opacity-50" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-jade" />
              </span>
              {profile.availability}
            </p>
          )}
          <p className="mb-3 text-xl text-ink-soft">{t('hero.greeting')}</p>
          <h1 className="font-display text-[clamp(3rem,9vw,6.5rem)] font-medium leading-[0.98] tracking-tight">
            <span className="sr-only">{profile.name}</span>
            <span aria-hidden="true" className="flex flex-wrap gap-x-[0.28em]">
              {words.map((w, i) => (
                <span key={`${w}-${i}`} className="overflow-hidden pb-[0.08em]">
                  <motion.span className="inline-block" initial={{ y: '105%' }} animate={{ y: 0 }}
                    transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}>{w}</motion.span>
                </span>
              ))}
            </span>
          </h1>

          <p className="mt-6 min-h-[2.2rem] font-display text-2xl text-cobalt md:text-3xl">
            <span className="sr-only">{profile.title}</span>
            <span aria-hidden="true">{typed}<span className="ms-0.5 inline-block w-[2px] animate-caret bg-cobalt align-middle" style={{ height: '1em' }} /></span>
          </p>

          <p className="lede mt-6">{profile.tagline || profile.bio}</p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Magnetic><a href="#projects" className="btn-primary" data-cursor-label={t('nav.projects')}>{t('hero.viewProjects')}</a></Magnetic>
            {profile.resumeUrl ? (
              <Magnetic><a href={assetUrl(profile.resumeUrl)} target="_blank" rel="noopener noreferrer" download className="btn-ghost">
                <Download size={16} aria-hidden="true" /> {t('hero.downloadResume')}</a></Magnetic>
            ) : (
              <Magnetic><a href="#contact" className="btn-ghost">{t('hero.contactMe')}</a></Magnetic>
            )}
          </div>

          {(socials.length > 0 || profile.email) && (
            <ul className="mt-10 flex items-center gap-2" aria-label={t('contact.find')}>
              {socials.map(([key, url]) => {
                const Icon = SOCIALS[key];
                return (
                  <li key={key}><a href={url} target="_blank" rel="noopener noreferrer" aria-label={key}
                    className="grid h-10 w-10 place-items-center rounded-full border border-hairline text-ink-soft transition-colors hover:border-ink hover:text-ink"><Icon size={17} /></a></li>
                );
              })}
              {profile.email && <li><a href={`mailto:${profile.email}`} aria-label={t('contact.email')}
                className="grid h-10 w-10 place-items-center rounded-full border border-hairline text-ink-soft transition-colors hover:border-ink hover:text-ink"><Mail size={17} /></a></li>}
            </ul>
          )}
        </div>

        {/* Tablet & Desktop: normal card portrait */}
        <div className="mx-auto hidden w-full max-w-sm md:col-span-5 md:block md:max-w-none">
          <AnimatedPortrait priority src={profile.portrait?.image} clip={profile.portrait?.motionClip}
            alt={profile.portrait?.alt || profile.name} name={profile.name} preset={profile.portrait?.motionPreset} />
        </div>
      </div>
    </section>
  );
}
