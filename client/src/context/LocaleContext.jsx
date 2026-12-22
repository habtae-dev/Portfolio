import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../api/client';
import { LANG_KEY, applyDocumentLang, dirOf } from '../i18n';

const LocaleContext = createContext(null);
export const useLocale = () => useContext(LocaleContext);

export function LocaleProvider({ children }) {
  const { i18n } = useTranslation();
  const [state, setState] = useState({ ready: false, locales: [], defaultLocale: 'en', dir: 'ltr' });

  const loadOverrides = useCallback(async (code) => {
    try {
      const { data } = await api.get(`/translations/${code}`);
      if (data.translations && Object.keys(data.translations).length) {
        i18n.addResourceBundle(code, 'translation', data.translations, true, true);
      }
    } catch { /* bundled strings still work */ }
  }, [i18n]);

  const apply = useCallback((code, locales) => {
    const dir = locales.find((l) => l.code === code)?.dir || dirOf(code);
    applyDocumentLang(code, dir);
    try { localStorage.setItem(LANG_KEY, code); } catch { /* ignore */ }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', code);
    window.history.replaceState(window.history.state, '', url);
    setState((s) => ({ ...s, dir }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let locales = [{ code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', enabled: true }];
      let defaultLocale = 'en';
      try {
        const { data } = await api.get('/locales');
        locales = data.locales; defaultLocale = data.defaultLocale;
      } catch { /* offline API: English only */ }
      const wanted = (i18n.resolvedLanguage || i18n.language || 'en').toLowerCase();
      const code = locales.find((l) => l.code === wanted)?.code
        || locales.find((l) => l.code === wanted.split('-')[0])?.code
        || defaultLocale;
      await Promise.all([loadOverrides(code), code !== 'en' ? loadOverrides('en') : null]);
      await i18n.changeLanguage(code);
      if (cancelled) return;
      apply(code, locales);
      setState((s) => ({ ...s, ready: true, locales, defaultLocale }));
    })();
    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setLanguage = useCallback(async (code) => {
    await loadOverrides(code);
    await i18n.changeLanguage(code);
    apply(code, state.locales);
  }, [apply, i18n, loadOverrides, state.locales]);

  /** Re-read the enabled languages (after the admin edits them). */
  const refreshLocales = useCallback(async () => {
    const { data } = await api.get('/locales');
    setState((s) => ({ ...s, locales: data.locales, defaultLocale: data.defaultLocale }));
    const cur = i18n.resolvedLanguage || i18n.language;
    if (!data.locales.some((l) => l.code === cur)) await setLanguage(data.defaultLocale);
  }, [i18n, setLanguage]);

  const value = useMemo(() => ({ ...state, language: i18n.resolvedLanguage || i18n.language, setLanguage, refreshLocales }), [state, i18n.resolvedLanguage, i18n.language, setLanguage, refreshLocales]);
  if (!state.ready) {
    return <div className="grid min-h-screen place-items-center bg-canvas" aria-busy="true"><span className="h-2 w-2 animate-pulse rounded-full bg-ink" /></div>;
  }
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
