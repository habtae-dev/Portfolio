import LocaleConfig from '../models/LocaleConfig.js';
import { asyncHandler } from '../utils/asyncHandler.js';

let cache = { at: 0, cfg: null };
const TTL = 30_000;

export async function getLocaleConfig(force = false) {
  if (!force && cache.cfg && Date.now() - cache.at < TTL) return cache.cfg;
  const doc = await LocaleConfig.getSingleton();
  cache = { at: Date.now(), cfg: doc.toObject({ flattenMaps: true }) };
  return cache.cfg;
}
export const invalidateLocaleCache = () => { cache = { at: 0, cfg: null }; };

function parseAcceptLanguage(header = '') {
  return header
    .split(',')
    .map((part) => {
      const [tag, q] = part.trim().split(';q=');
      return { tag: tag.toLowerCase(), q: q ? parseFloat(q) : 1 };
    })
    .filter((x) => x.tag && x.tag !== '*')
    .sort((a, b) => b.q - a.q)
    .map((x) => x.tag);
}

/** Sets req.lang / req.defaultLang / req.dir. Order: ?lang= -> Accept-Language -> default. */
export const resolveLang = asyncHandler(async (req, res, next) => {
  const cfg = await getLocaleConfig();
  const enabled = new Map(cfg.locales.filter((l) => l.enabled).map((l) => [l.code, l]));
  const candidates = [req.query.lang, ...parseAcceptLanguage(req.headers['accept-language'])]
    .filter(Boolean)
    .map((c) => String(c).toLowerCase());

  let lang = null;
  for (const c of candidates) {
    if (enabled.has(c)) { lang = c; break; }
    const base = c.split('-')[0];
    if (enabled.has(base)) { lang = base; break; }
  }
  req.defaultLang = cfg.defaultLocale;
  req.lang = lang || cfg.defaultLocale;
  req.dir = enabled.get(req.lang)?.dir || 'ltr';
  res.set('Content-Language', req.lang);
  res.vary('Accept-Language');
  next();
});
