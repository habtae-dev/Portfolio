import { useEffect, useRef } from 'react';
import { useCapabilities } from '../../hooks/useCapabilities';

const INTERACTIVE = 'a, button, [role="button"], [data-cursor], summary, label[for]';
const TEXTUAL = 'input, textarea, select';

/** Lerped dot + ring. Morphs over interactive elements, shows [data-cursor-label] text,
    hides over form fields, and is disabled entirely on touch devices. */
export default function ExecutiveCursor() {
  const { finePointer, reducedMotion } = useCapabilities();
  const ring = useRef(null);
  const dot = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    if (!finePointer) return undefined;
    const root = document.documentElement;
    root.classList.add('custom-cursor');

    const pos = { x: -100, y: -100 };
    const rp = { x: -100, y: -100 };
    let scale = 1; let target = 1; let visible = false; let raf = 0; let pressed = false;
    const ease = reducedMotion ? 1 : 0.2;

    const setVisible = (v) => {
      visible = v;
      [ring.current, dot.current].forEach((el) => el && (el.style.opacity = v ? '1' : '0'));
      if (!v && label.current) label.current.style.opacity = '0';
    };

    const move = (e) => {
      pos.x = e.clientX; pos.y = e.clientY;
      if (!visible) { rp.x = pos.x; rp.y = pos.y; setVisible(true); }
    };
    const over = (e) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest(TEXTUAL)) { setVisible(false); return; }
      if (!visible) setVisible(true);
      const hit = el?.closest(INTERACTIVE);
      target = hit ? 1.9 : 1;
      ring.current?.classList.toggle('is-active', !!hit);
      const text = hit?.closest('[data-cursor-label]')?.getAttribute('data-cursor-label');
      if (label.current) { label.current.textContent = text || ''; label.current.style.opacity = text ? '1' : '0'; }
    };
    const down = () => { pressed = true; };
    const up = () => { pressed = false; };
    const leave = () => setVisible(false);

    const tick = () => {
      rp.x += (pos.x - rp.x) * ease; rp.y += (pos.y - rp.y) * ease;
      scale += ((pressed ? target * 0.85 : target) - scale) * 0.2;
      if (ring.current) ring.current.style.transform = `translate3d(${rp.x}px,${rp.y}px,0) translate(-50%,-50%) scale(${scale})`;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px,${pos.y}px,0) translate(-50%,-50%)`;
      if (label.current) label.current.style.transform = `translate3d(${rp.x + 22}px,${rp.y + 22}px,0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('custom-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [finePointer, reducedMotion]);

  if (!finePointer) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]">
      <div ref={ring} style={{ opacity: 0 }}
        className="absolute left-0 top-0 h-9 w-9 rounded-full border border-ink/50 transition-[opacity,background-color,border-color] duration-200 [&.is-active]:border-cobalt [&.is-active]:bg-cobalt/10" />
      <div ref={dot} style={{ opacity: 0 }} className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-ink transition-opacity duration-200" />
      <span ref={label} style={{ opacity: 0 }}
        className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-medium text-canvas transition-opacity duration-150" />
    </div>
  );
}
