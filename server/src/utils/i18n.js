/**
 * Localized values are stored as plain objects: { en: 'Hello', am: 'ሰላም' }.
 * Field paths use dot notation; arrays are traversed automatically
 * (e.g. 'metrics.label' localizes `label` on every item of `metrics`;
 * 'titles' where titles is an array of localized objects maps each item).
 */

export const isEmpty = (v) => v == null || (typeof v === 'string' && v.trim() === '');

/** Resolve one localized value with fallback: lang -> default -> en -> first non-empty. */
export function pick(value, lang, defaultLang = 'en') {
  if (value == null) return '';
  if (typeof value !== 'object') return value;
  if (!isEmpty(value[lang])) return value[lang];
  if (!isEmpty(value[defaultLang])) return value[defaultLang];
  if (!isEmpty(value.en)) return value.en;
  const first = Object.values(value).find((v) => !isEmpty(v));
  return first ?? '';
}

function walk(obj, parts, fn) {
  if (obj == null || typeof obj !== 'object') return;
  if (Array.isArray(obj)) return obj.forEach((o) => walk(o, parts, fn));
  const [head, ...rest] = parts;
  if (!rest.length) return fn(obj, head);
  walk(obj[head], rest, fn);
}

const toPlain = (doc) =>
  typeof doc?.toObject === 'function' ? doc.toObject({ flattenMaps: true }) : structuredClone(doc);

/** Returns a plain copy of `doc` with every listed path resolved to a string for `lang`. */
export function localize(doc, paths, lang, defaultLang) {
  if (!doc) return doc;
  const out = toPlain(doc);
  for (const p of paths) {
    walk(out, p.split('.'), (parent, key) => {
      const v = parent[key];
      if (v === undefined) return;
      parent[key] = Array.isArray(v) ? v.map((x) => pick(x, lang, defaultLang)) : pick(v, lang, defaultLang);
    });
  }
  out._lang = lang;
  return out;
}

export const localizeMany = (docs, paths, lang, def) => docs.map((d) => localize(d, paths, lang, def));

/** Collect every localized value found at `path` (used for completeness stats). */
export function collectLocalized(doc, path) {
  const out = [];
  walk(doc, path.split('.'), (parent, key) => {
    const v = parent[key];
    if (Array.isArray(v)) out.push(...v);
    else if (v !== undefined) out.push(v);
  });
  return out;
}

/** Trim strings and drop non-string / unsafe locale entries in-place on request bodies. */
export function sanitizeLocalized(body, paths) {
  const CODE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/;
  const clean = (v) => {
    if (typeof v === 'string') return { en: v.trim() };
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
    const o = {};
    for (const [k, val] of Object.entries(v)) {
      if (CODE.test(k) && typeof val === 'string') o[k] = val.trim();
    }
    return o;
  };
  for (const p of paths) {
    walk(body, p.split('.'), (parent, key) => {
      const v = parent[key];
      if (v === undefined) return;
      parent[key] = Array.isArray(v) ? v.map(clean) : clean(v);
    });
  }
  return body;
}

/** Flatten nested translation objects: { nav: { home: 'Home' } } -> { 'nav.home': 'Home' } */
export function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}

/** Mongo-safe check for nested translation objects (no '.' or leading '$' in keys). */
export function hasUnsafeKeys(obj) {
  for (const [k, v] of Object.entries(obj || {})) {
    if (k.includes('.') || k.startsWith('$')) return true;
    if (v && typeof v === 'object' && hasUnsafeKeys(v)) return true;
  }
  return false;
}

export const RTL_CODES = ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ckb', 'yi'];
export const directionFor = (code) => (RTL_CODES.includes(code.split('-')[0]) ? 'rtl' : 'ltr');
