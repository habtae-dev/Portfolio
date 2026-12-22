import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import am from './locales/am.json';

export const LANG_KEY = 'portfolio_lang';
export const RTL = ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ckb', 'yi'];
export const dirOf = (code = 'en') => (RTL.includes(code.split('-')[0]) ? 'rtl' : 'ltr');

/** URL ?lang= -> localStorage -> browser language -> en. Validated against the API later. */
export function detectInitialLang() {
  let stored = null;
  try { stored = localStorage.getItem(LANG_KEY); } catch { /* storage blocked */ }
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  const fromBrowser = (navigator.languages || [navigator.language]).filter(Boolean)[0]?.toLowerCase().split('-')[0];
  return (fromUrl || stored || fromBrowser || 'en').toLowerCase();
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, am: { translation: am } },
  lng: detectInitialLang(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
  react: { useSuspense: false },
});

export function applyDocumentLang(code, dir) {
  document.documentElement.lang = code;
  document.documentElement.dir = dir;
}

export default i18n;
