import { Suspense, lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { LocaleProvider } from './context/LocaleContext';
import PublicLayout from './components/layout/PublicLayout';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LocaleProvider>
        <HashRouter>
          <Routes>
            <Route element={<PublicLayout />}><Route index element={<Home />} /></Route>
            <Route path="/admin/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </HashRouter>
      </LocaleProvider>
    </MotionConfig>
  );
}
