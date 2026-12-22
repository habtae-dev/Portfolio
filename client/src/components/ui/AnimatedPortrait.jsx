import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useCapabilities } from '../../hooks/useCapabilities';
import ErrorBoundary from './ErrorBoundary';
import { assetUrl, initials } from '../../utils/assetUrl';

const ShaderPortrait = lazy(() => import('../three/ShaderPortrait'));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function Monogram({ name }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-stone-100 via-stone-50 to-cobalt-soft">
      <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#7C7769" strokeWidth="0.7">
        {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx="200" cy="260" rx={40 + i * 30} ry={55 + i * 38} />)}
      </svg>
      <span className="relative font-display text-8xl font-light text-ink/80">{initials(name)}</span>
    </div>
  );
}

/** preset: static | tilt | tilt-breathe | shader. Falls back to static on low-power / reduced motion. */
export default function AnimatedPortrait({ src, clip, alt = '', name = '', preset = 'tilt-breathe', className = '', aspect = '4 / 5', priority = false }) {
  const caps = useCapabilities();
  const boxRef = useRef(null);
  const [inView, setInView] = useState(true);
  const image = assetUrl(src);
  const video = assetUrl(clip);

  const motionOK = !caps.reducedMotion && !caps.lowPower;
  const effective = !motionOK ? 'static' : preset;
  const tilt = effective !== 'static';
  const breathe = effective === 'tilt-breathe';
  const shader = effective === 'shader' && caps.allow3D && !!image;

  const mx = useMotionValue(0); const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 110, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 110, damping: 18, mass: 0.6 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-9, 9]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [7, -7]);
  const px = useTransform(sx, [-0.5, 0.5], [12, -12]);
  const py = useTransform(sy, [-0.5, 0.5], [9, -9]);
  const gx = useTransform(sx, [-0.5, 0.5], [15, 85]);
  const gy = useTransform(sy, [-0.5, 0.5], [10, 90]);
  const rim = useMotionTemplate`radial-gradient(360px circle at ${gx}% ${gy}%, rgba(255,255,255,0.45), transparent 60%)`;

  useEffect(() => {
    const el = boxRef.current; if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!tilt || !inView) return undefined;
    const el = boxRef.current;
    if (caps.finePointer) {
      const move = (e) => {
        const r = el.getBoundingClientRect();
        mx.set(clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 1.6), -0.5, 0.5));
        my.set(clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 1.6), -0.5, 0.5));
      };
      const leave = () => { mx.set(0); my.set(0); };
      window.addEventListener('pointermove', move, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave);
      return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); };
    }
    let raf; const t0 = performance.now(); // touch devices: gentle autonomous sway
    const sway = (t) => { const s = (t - t0) / 1000; mx.set(Math.sin(s * 0.7) * 0.25); my.set(Math.cos(s * 0.5) * 0.18); raf = requestAnimationFrame(sway); };
    raf = requestAnimationFrame(sway);
    return () => cancelAnimationFrame(raf);
  }, [tilt, inView, caps.finePointer, mx, my]);

  const plainImg = (
    <img src={image} alt={alt} draggable={false} loading={priority ? 'eager' : 'lazy'} decoding="async"
      className={`h-full w-full object-cover ${breathe ? 'animate-breathe' : ''}`} />
  );

  return (
    <div className={`relative [perspective:1200px] ${className}`}>
      <motion.div
        ref={boxRef}
        style={tilt ? { rotateX, rotateY, transformStyle: 'preserve-3d', aspectRatio: aspect } : { aspectRatio: aspect }}
        className="relative overflow-hidden rounded-[28px] bg-stone-100 shadow-lift ring-1 ring-hairline will-change-transform"
        role={image ? undefined : 'img'} aria-label={image ? undefined : alt || name}
      >
        <motion.div className="absolute inset-[-7%]" style={tilt ? { x: px, y: py } : undefined}>
          {!image && <Monogram name={name} />}
          {image && shader && (
            <ErrorBoundary fallback={plainImg}>
              <Suspense fallback={plainImg}><ShaderPortrait src={image} active={inView} boxRef={boxRef} /></Suspense>
            </ErrorBoundary>
          )}
          {image && !shader && plainImg}
          {image && video && motionOK && !shader && (
            <video src={video} poster={image} muted loop autoPlay playsInline preload="none" aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover" />
          )}
        </motion.div>
        {tilt && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: rim }} />}
        {breathe && <div aria-hidden="true" className="portrait-sweep animate-sweep" />}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[28px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.55),inset_0_-40px_60px_-40px_rgba(17,24,39,.18)]" />
      </motion.div>
    </div>
  );
}
