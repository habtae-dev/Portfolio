import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { useCapabilities } from '../../hooks/useCapabilities';

/** Small pointer-driven 3D tilt with a soft cobalt spotlight. Inert on touch / reduced motion. */
export default function TiltCard({ children, className = '', max = 3.5 }) {
  const ref = useRef(null);
  const { finePointer, reducedMotion } = useCapabilities();
  const rx = useMotionValue(0); const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 20 }); const sry = useSpring(ry, { stiffness: 200, damping: 20 });
  const gx = useMotionValue(50); const gy = useMotionValue(50);
  const spot = useMotionTemplate`radial-gradient(340px circle at ${gx}% ${gy}%, rgba(39,71,214,0.08), transparent 70%)`;
  const enabled = finePointer && !reducedMotion;

  const onMove = (e) => {
    if (!enabled) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height;
    ry.set((x - 0.5) * max * 2); rx.set(-(y - 0.5) * max * 2); gx.set(x * 100); gy.set(y * 100);
  };
  const reset = () => { rx.set(0); ry.set(0); };

  return (
    <motion.div ref={ref} onPointerMove={onMove} onPointerLeave={reset}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }} className={`group relative ${className}`}>
      {enabled && <motion.div aria-hidden="true" style={{ background: spot }} className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />}
      {children}
    </motion.div>
  );
}
