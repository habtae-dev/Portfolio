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

/** preset: static | tilt | tilt-breathe | shader. Set mobileBackdrop for <sm hero text background. */
export default function AnimatedPortrait({
  src,
  clip,
  alt = '',
  name = '',
  preset = 'tilt-breathe',
  className = '',
  aspect = '4 / 5',
  priority = false,
  mobileBackdrop = false,
}) {
  const caps = useCapabilities();
  const boxRef = useRef(null);
  const [inView, setInView] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);
  const image = assetUrl(src);
  const video = assetUrl(clip);

  useEffect(() => {
    setImgFailed(false);
  }, [image]);

  const motionOK = !caps.reducedMotion;
  const effective = !motionOK ? 'static' : preset;
  const tilt = effective !== 'static';
  const breathe = effective === 'tilt-breathe';
  const shader = effective === 'shader' && caps.allow3D && caps.finePointer && !!image && !imgFailed;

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
    if (!el) return undefined;

    const updateFromClient = (clientX, clientY) => {
      const r = el.getBoundingClientRect();
      mx.set(clamp((clientX - (r.left + r.width / 2)) / (r.width * 1.2), -0.5, 0.5));
      my.set(clamp((clientY - (r.top + r.height / 2)) / (r.height * 1.2), -0.5, 0.5));
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'touch' || e.pointerType === 'pen') {
        updateFromClient(e.clientX, e.clientY);
      }
    };

    const onPointerLeave = () => {
      mx.set(0);
      my.set(0);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave);
    el.addEventListener('pointercancel', onPointerLeave);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      el.removeEventListener('pointercancel', onPointerLeave);
    };
  }, [tilt, inView, mx, my]);

  const plainImg = (
    <img
      src={image}
      alt={alt}
      draggable={false}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setImgFailed(true)}
      className={`h-full w-full object-cover object-top ${breathe ? 'animate-breathe' : ''}`}
    />
  );

  const hasImage = !!image && !imgFailed;

  if (mobileBackdrop) {
    if (!hasImage) return null;
    return (
      <div className={`pointer-events-none relative h-full w-full overflow-hidden ${className}`} aria-hidden="true">
        {plainImg}
        <div className="absolute inset-0 bg-gradient-to-b from-canvas/90 via-canvas/80 to-canvas/95 backdrop-blur-[2px]" />
      </div>
    );
  }

  return (
    <div className={`relative [perspective:1200px] ${className}`}>
      <motion.div
        ref={boxRef}
        style={tilt ? { rotateX, rotateY, transformStyle: 'preserve-3d', aspectRatio: aspect } : { aspectRatio: aspect }}
        className="relative overflow-hidden rounded-[28px] bg-stone-100 shadow-lift ring-1 ring-hairline will-change-transform touch-pan-y"
        role={hasImage ? undefined : 'img'} aria-label={hasImage ? undefined : alt || name}
      >
        <motion.div className="absolute inset-[-7%]" style={tilt ? { x: px, y: py } : undefined}>
          {!hasImage && <Monogram name={name} />}
          {hasImage && shader && (
            <ErrorBoundary fallback={plainImg}>
              <Suspense fallback={plainImg}><ShaderPortrait src={image} active={inView} boxRef={boxRef} /></Suspense>
            </ErrorBoundary>
          )}
          {hasImage && !shader && plainImg}
          {hasImage && video && motionOK && !shader && (
            <video src={video} poster={image} muted loop autoPlay playsInline preload="metadata" aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-top" />
          )}
        </motion.div>
        {tilt && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: rim }} />}
        {breathe && <div aria-hidden="true" className="portrait-sweep animate-sweep" />}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[28px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.55),inset_0_-40px_60px_-40px_rgba(17,24,39,.18)]" />
      </motion.div>
    </div>
  );
}
