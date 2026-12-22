import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSite } from '../context/SiteContext';
import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import Skills from '../components/sections/Skills';
import Projects from '../components/sections/Projects';
import Timeline from '../components/sections/Timeline';
import Contact from '../components/sections/Contact';

export default function Home() {
  const { t } = useTranslation();
  const { profile, loading, error, reload } = useSite();

  useEffect(() => {
    if (!profile) return;
    document.title = [profile.name, profile.title].filter(Boolean).join(' | ');
    document.querySelector('meta[name="description"]')?.setAttribute('content', profile.tagline || profile.bio || '');
  }, [profile]);

  if (!profile) {
    return (
      <main id="main" className="grid min-h-screen place-items-center px-6 text-center">
        {loading && !error ? <span className="h-2 w-2 animate-pulse rounded-full bg-ink" aria-label={t('common.loading')} /> : (
          <div role="alert">
            <p className="font-display text-2xl">{t('common.error')}</p>
            <button type="button" className="btn-primary mt-6" onClick={reload}>{t('common.retry')}</button>
          </div>
        )}
      </main>
    );
  }
  return (
    <main id="main">
      <Hero /><About /><Skills /><Projects /><Timeline /><Contact />
    </main>
  );
}
