import LocaleConfig from '../models/LocaleConfig.js';
import { invalidateLocaleCache } from '../middleware/lang.js';
import { asyncHandler, ApiError } from '../utils/asyncHandler.js';
import { directionFor, hasUnsafeKeys } from '../utils/i18n.js';

const CODE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/;

function normalizeLocale(l) {
  const code = String(l.code || '').toLowerCase().trim();
  if (!CODE.test(code)) throw new ApiError(400, `Invalid locale code: "${l.code}"`);
  if (!l.name?.trim() || !l.nativeName?.trim()) throw new ApiError(400, `Locale "${code}" needs name and nativeName`);
  return {
    code,
    name: l.name.trim(),
    nativeName: l.nativeName.trim(),
    dir: l.dir === 'rtl' || l.dir === 'ltr' ? l.dir : directionFor(code),
    enabled: l.enabled !== false,
  };
}

function assertValid(cfg) {
  const enabled = cfg.locales.filter((l) => l.enabled);
  if (!enabled.length) throw new ApiError(400, 'At least one language must be enabled');
  if (!enabled.some((l) => l.code === cfg.defaultLocale)) throw new ApiError(400, 'Default language must exist and be enabled');
  if (new Set(cfg.locales.map((l) => l.code)).size !== cfg.locales.length) throw new ApiError(400, 'Duplicate locale codes');
}

const save = async (cfg, res, status = 200) => {
  assertValid(cfg);
  await cfg.save();
  invalidateLocaleCache();
  res.status(status).json({ success: true, data: cfg });
};

export const getConfig = asyncHandler(async (req, res) =>
  res.json({ success: true, data: await LocaleConfig.getSingleton() }));

/** PUT { defaultLocale?, locales?: [...] } - replace the list and/or default. */
export const updateConfig = asyncHandler(async (req, res) => {
  const cfg = await LocaleConfig.getSingleton();
  if (Array.isArray(req.body.locales)) cfg.locales = req.body.locales.map(normalizeLocale);
  if (req.body.defaultLocale) cfg.defaultLocale = String(req.body.defaultLocale).toLowerCase();
  await save(cfg, res);
});

export const addLocale = asyncHandler(async (req, res) => {
  const cfg = await LocaleConfig.getSingleton();
  const loc = normalizeLocale(req.body);
  if (cfg.locales.some((l) => l.code === loc.code)) throw new ApiError(409, 'Locale already exists');
  cfg.locales.push(loc);
  await save(cfg, res, 201);
});

export const removeLocale = asyncHandler(async (req, res) => {
  const code = req.params.code.toLowerCase();
  const cfg = await LocaleConfig.getSingleton();
  if (code === cfg.defaultLocale) throw new ApiError(400, 'Cannot delete the default language');
  if (!cfg.locales.some((l) => l.code === code)) throw new ApiError(404, 'Locale not found');
  cfg.locales = cfg.locales.filter((l) => l.code !== code);
  if (cfg.translations?.[code]) { delete cfg.translations[code]; cfg.markModified('translations'); }
  await save(cfg, res); // CMS content keeps its translations in case the language is re-added
});

export const getAllTranslations = asyncHandler(async (req, res) => {
  const cfg = await LocaleConfig.getSingleton();
  res.json({ success: true, data: cfg.translations || {} });
});

/** PUT /translations/:code  { translations: { nav: { home: '...' } } } */
export const updateTranslations = asyncHandler(async (req, res) => {
  const code = req.params.code.toLowerCase();
  const cfg = await LocaleConfig.getSingleton();
  if (!cfg.locales.some((l) => l.code === code)) throw new ApiError(404, 'Locale not found');
  const t = req.body?.translations;
  if (!t || typeof t !== 'object' || Array.isArray(t)) throw new ApiError(400, 'translations must be an object');
  if (hasUnsafeKeys(t)) throw new ApiError(400, "Translation keys cannot contain '.' or start with '$' - use nested objects");
  cfg.translations = { ...(cfg.translations || {}), [code]: t };
  cfg.markModified('translations');
  await save(cfg, res);
});
