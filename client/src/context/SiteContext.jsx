import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../api/client';

const SiteContext = createContext(null);
export const useSite = () => useContext(SiteContext);

const EMPTY = { profile: null, projects: [], projectMeta: { categories: [], technologies: [] }, skills: [], experience: [] };

export function SiteProvider({ children }) {
  const { i18n } = useTranslation();
  const lang = i18n.resolvedLanguage || i18n.language;
  const [data, setData] = useState(EMPTY);
  const [status, setStatus] = useState({ loading: true, error: null });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ac = new AbortController();
    setStatus((s) => ({ ...s, error: null }));
    (async () => {
      try {
        const opts = { signal: ac.signal };
        const [p, pr, s, e] = await Promise.all([
          api.get('/profile', opts), api.get('/projects', opts), api.get('/skills', opts), api.get('/experience', opts),
        ]);
        setData({ profile: p.data.data, projects: pr.data.data, projectMeta: pr.data.meta, skills: s.data.data, experience: e.data.data });
        setStatus({ loading: false, error: null });
      } catch (err) {
        if (err.code === 'ERR_CANCELED') return;
        setStatus({ loading: false, error: err.userMessage || 'error' });
      }
    })();
    return () => ac.abort();
  }, [lang, nonce]);

  const reload = useCallback(() => { setStatus({ loading: true, error: null }); setNonce((n) => n + 1); }, []);
  const value = useMemo(() => ({ ...data, ...status, reload }), [data, status, reload]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
