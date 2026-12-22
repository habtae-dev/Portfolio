import { useTranslation } from 'react-i18next';
import { ArrowUp } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export default function Footer() {
  const { t } = useTranslation();
  const { profile } = useSite();
  return (
    <footer className="relative z-10 border-t border-hairline bg-canvas/70 backdrop-blur-sm">
      <div className="container-x flex flex-col items-start justify-between gap-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center">
        <p>© {new Date().getFullYear()} {profile?.name}. {t('footer.rights')}</p>
        <a href="#home" className="inline-flex items-center gap-2 text-ink hover:text-cobalt">
          <ArrowUp size={16} aria-hidden="true" /> {t('footer.top')}
        </a>
      </div>
    </footer>
  );
}
