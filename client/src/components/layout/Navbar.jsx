import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { initials } from '../../utils/assetUrl';
import LanguageSwitcher from '../ui/LanguageSwitcher';

const SECTIONS = ['home', 'about', 'skills', 'projects', 'experience', 'contact'];

export default function Navbar() {
  const { t } = useTranslation();
  const { profile } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const els = SECTIONS.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [profile]);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    setOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const name = profile?.name || '';
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || open ? 'border-b border-hairline bg-canvas/80 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <a
          href="#home"
          onClick={(e) => scrollToSection(e, 'home')}
          aria-label={name}
          className="flex items-center gap-3"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink font-display text-sm text-canvas">
            {initials(name)}
          </span>
          <span className="hidden font-display text-lg sm:block">{name}</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {SECTIONS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => scrollToSection(e, id)}
              aria-current={active === id ? 'true' : undefined}
              className={`rounded-full px-3.5 py-1.5 text-[15px] transition-colors ${
                active === id ? 'bg-ink text-canvas' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {t(`nav.${id}`)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-full border border-hairline lg:hidden"
            aria-label={t('nav.menu')}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Mobile" className="container-x flex flex-col pb-4 lg:hidden">
          {SECTIONS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => scrollToSection(e, id)}
              className="border-t border-hairline py-3 font-display text-2xl text-ink"
            >
              {t(`nav.${id}`)}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
