import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { assetUrl, initials } from '../../utils/assetUrl';
import LanguageSwitcher from '../ui/LanguageSwitcher';

const SECTIONS = ['home', 'about', 'skills', 'projects', 'experience', 'contact'];

export default function Navbar() {
  const { t } = useTranslation();
  const { profile } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const rawLogo = profile?.logo || profile?.logoUrl || profile?.portrait?.image || profile?.avatar || '';
  const logoSrc = assetUrl(rawLogo);

  useEffect(() => {
    setLogoFailed(false);
  }, [logoSrc]);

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
  const showLogoImg = Boolean(logoSrc) && !logoFailed;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || open
          ? 'border-b border-cobalt/25 bg-gradient-to-r from-cobalt/15 via-jade/10 to-amber-500/15 shadow-sm backdrop-blur-md'
          : 'border-b border-cobalt/10 bg-gradient-to-r from-cobalt/10 via-transparent to-amber-500/10 backdrop-blur-[2px]'
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <a
          href="#home"
          onClick={(e) => scrollToSection(e, 'home')}
          aria-label={name}
          className="group flex items-center gap-3"
        >
          <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-cobalt via-jade to-amber-500 p-[2px] shadow-md transition-transform duration-300 group-hover:scale-105">
            <span className="grid h-full w-full place-items-center overflow-hidden rounded-full bg-canvas font-display text-sm text-ink">
              {showLogoImg ? (
                <img
                  src={logoSrc}
                  alt={name || 'Logo'}
                  onError={() => setLogoFailed(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <span className="grid h-full w-full place-items-center bg-gradient-to-br from-cobalt to-jade text-canvas">
                  {initials(name)}
                </span>
              )}
            </span>
          </span>
          <span className="hidden bg-gradient-to-r from-ink via-cobalt to-jade bg-clip-text font-display text-lg font-medium text-transparent sm:block">
            {name}
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-hairline/80 bg-canvas/75 px-1.5 py-1 shadow-xs backdrop-blur-md lg:flex"
        >
          {SECTIONS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => scrollToSection(e, id)}
              aria-current={active === id ? 'true' : undefined}
              className={`rounded-full px-3.5 py-1.5 text-[15px] transition-all ${
                active === id
                  ? 'bg-gradient-to-r from-cobalt to-jade text-canvas shadow-xs'
                  : 'text-ink-soft hover:bg-cobalt/10 hover:text-cobalt'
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
            className="grid h-9 w-9 place-items-center rounded-full border border-cobalt/30 bg-gradient-to-br from-cobalt to-jade text-canvas shadow-xs transition-transform active:scale-95 lg:hidden"
            aria-label={t('nav.menu')}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Mobile"
          className="container-x flex flex-col border-t border-cobalt/20 bg-canvas/95 pb-5 backdrop-blur-xl lg:hidden"
        >
          {SECTIONS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(e) => scrollToSection(e, id)}
              className={`border-b border-hairline/70 py-3 font-display text-2xl transition-colors ${
                active === id ? 'text-cobalt' : 'text-ink hover:text-jade'
              }`}
            >
              {t(`nav.${id}`)}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
