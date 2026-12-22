/** Prefix server-relative upload paths (e.g. /uploads/images/a.jpg) with the API origin. */
export function assetUrl(url) {
  if (!url) return '';
  if (/^(https?:)?\/\//.test(url) || url.startsWith('data:')) return url;
  return `${import.meta.env.VITE_ASSET_ORIGIN || ''}${url}`;
}

export const initials = (name = '') =>
  Array.from(name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0]).join('')).join('').toUpperCase() || '•';
