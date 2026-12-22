import { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useCapabilities } from '../../hooks/useCapabilities';

/** Pulls its child slightly toward the pointer (fine pointers, no reduced motion). */
export default function Magnetic({ children, strength = 0.25, className = '' }) {
  const ref = useRef(null);
  const { finePointer, reducedMotion } = useCapabilities();
  const x = useMotionValue(0); const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16 }); const sy = useSpring(y, { stiffness: 220, damping: 16 });
  const enabled = finePointer && !reducedMotion;
  const onMove = (e) => {
    if (!enabled) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <motion.div ref={ref} style={{ x: sx, y: sy }} onPointerMove={onMove} onPointerLeave={reset} className={`inline-block ${className}`}>
      {children}
    </motion.div>
  );
}
