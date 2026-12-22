import axios from 'axios';
import i18n from '../i18n';

export const TOKEN_KEY = 'portfolio_admin_token';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 15000 });

api.interceptors.request.use((cfg) => {
  const lang = i18n.resolvedLanguage || i18n.language || 'en';
  cfg.headers['Accept-Language'] = lang;
  const isAdmin = cfg.url?.startsWith('/admin') || cfg.url?.startsWith('/auth');
  if (!isAdmin && (cfg.method || 'get') === 'get' && cfg.params?.lang === undefined) {
    cfg.params = { ...cfg.params, lang };
  }
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) cfg.headers.Authorization = `Bearer ${token}`;
  } catch { /* storage blocked */ }
  return cfg;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY) && !err.config?.url?.endsWith('/auth/login')) {
      localStorage.removeItem(TOKEN_KEY);
      if (window.location.pathname.startsWith('/admin') && !window.location.pathname.endsWith('/login')) {
        window.location.assign('/admin/login');
      }
    }
    err.userMessage = err.response?.data?.message || err.message;
    return Promise.reject(err);
  }
);

export default api;
