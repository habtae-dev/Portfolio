import { useEffect, useState } from 'react';

export function useTypewriter(lines, { enabled = true, typeMs = 55, deleteMs = 28, hold = 1800 } = {}) {
  const [text, setText] = useState(lines?.[0] || '');
  const key = JSON.stringify(lines || []);

  useEffect(() => {
    if (!lines?.length) { setText(''); return undefined; }
    if (!enabled || lines.length === 1) { setText(lines[0]); return undefined; }
    let i = 0; let j = 0; let deleting = false; let timer;
    const tick = () => {
      const chars = Array.from(lines[i]);
      if (!deleting) {
        j += 1; setText(chars.slice(0, j).join(''));
        if (j >= chars.length) { deleting = true; timer = setTimeout(tick, hold); return; }
        timer = setTimeout(tick, typeMs);
      } else {
        j -= 1; setText(chars.slice(0, Math.max(j, 0)).join(''));
        if (j <= 0) { deleting = false; i = (i + 1) % lines.length; }
        timer = setTimeout(tick, deleteMs);
      }
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  return text;
}
