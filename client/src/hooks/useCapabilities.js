import { useEffect, useState } from 'react';

let webglCache;
function hasWebGL() {
  if (webglCache !== undefined) return webglCache;
  try {
    const c = document.createElement('canvas');
    webglCache = !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch { webglCache = false; }
  return webglCache;
}

function compute() {
  if (typeof window === 'undefined') return { reducedMotion: true, finePointer: false, lowPower: true, webgl: false, allow3D: false };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
  const nav = navigator;
  const lowPower = !!(nav.connection?.saveData || (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2));
  const webgl = hasWebGL();
  return { reducedMotion, finePointer, lowPower, webgl, allow3D: webgl && !reducedMotion && !lowPower };
}

/** Motion / pointer / GPU capability flags; re-evaluates when the user changes OS settings. */
export function useCapabilities() {
  const [caps, setCaps] = useState(compute);
  useEffect(() => {
    const queries = [
      window.matchMedia('(prefers-reduced-motion: reduce)'),
      window.matchMedia('(pointer: fine) and (hover: hover)'),
    ];
    const update = () => setCaps(compute());
    queries.forEach((q) => q.addEventListener('change', update));
    return () => queries.forEach((q) => q.removeEventListener('change', update));
  }, []);
  return caps;
}
