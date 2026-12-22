import { Suspense, lazy } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Toaster } from 'react-hot-toast';
import { SiteProvider } from '../../context/SiteContext';
import ErrorBoundary from '../ui/ErrorBoundary';
import ExecutiveCursor from '../ui/ExecutiveCursor';
import Navbar from './Navbar';
import Footer from './Footer';

const AmbientBackground3D = lazy(() => import('../three/AmbientBackground3D'));

export default function PublicLayout() {
  const { t } = useTranslation();
  return (
    <SiteProvider>
      <a href="#main" className="sr-only-focusable fixed start-4 top-4 z-[10000] rounded-full bg-ink px-4 py-2 text-canvas">{t('common.skip')}</a>
      <ErrorBoundary><Suspense fallback={null}><AmbientBackground3D /></Suspense></ErrorBoundary>
      <ExecutiveCursor />
      <div className="relative z-10">
        <Navbar />
        <Outlet />
        <Footer />
      </div>
      <Toaster position="bottom-center" toastOptions={{ style: { background: '#111827', color: '#FAF9F6', borderRadius: '999px', fontSize: '14px' } }} />
    </SiteProvider>
  );
}
