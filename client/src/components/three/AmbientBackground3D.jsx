import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useCapabilities } from '../../hooks/useCapabilities';
import ErrorBoundary from '../ui/ErrorBoundary';

/* A topographic field: contour lines of drifting simplex noise.
   The cursor raises a soft hill under the pointer; scroll velocity adds a ripple. */
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime, uScroll, uPresence;
  uniform vec2 uRes, uMouse;
  uniform vec3 uLine, uAccent;

  vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m; m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
  float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * snoise(p); p *= 2.02; a *= 0.5; } return s; }

  void main() {
    float aspect = uRes.x / uRes.y;
    vec2 p = (vUv - 0.5); p.x *= aspect;
    vec2 m = (uMouse - 0.5); m.x *= aspect;
    float t = uTime * 0.035;
    float h = fbm(p * 1.3 + vec2(t, -t * 0.6));
    float d = distance(p, m);
    float hill = exp(-d * d * 9.0) * uPresence;
    h += hill * 0.24;
    h += uScroll * 0.10 * sin(p.y * 6.0 + uTime * 0.9);
    float f = h * 13.0;
    float g = abs(fract(f - 0.5) - 0.5) / max(fwidth(f), 1e-4);
    float line = 1.0 - min(g * 0.9, 1.0);
    vec3 col = mix(uLine, uAccent, smoothstep(-0.1, 0.55, h + hill * 0.5));
    float fade = smoothstep(0.0, 0.25, vUv.y) * 0.5 + 0.5;
    float alpha = line * (0.13 + 0.20 * hill) * fade;
    gl_FragColor = vec4(col, alpha);
  }
`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function Field({ still }) {
  const mat = useRef();
  const mouse = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, p: 0, tp: 0 });
  const scroll = useRef({ y: 0, sv: 0 });
  const uniforms = useMemo(() => ({
    uTime: { value: 8 }, uScroll: { value: 0 }, uPresence: { value: 0 },
    uRes: { value: [1, 1] }, uMouse: { value: [0.5, 0.5] },
    uLine: { value: [0.45, 0.48, 0.54] }, uAccent: { value: [0.153, 0.278, 0.839] },
  }), []);

  useEffect(() => {
    if (still) return undefined;
    scroll.current.y = window.scrollY;
    const move = (e) => { const m = mouse.current; m.tx = e.clientX / window.innerWidth; m.ty = 1 - e.clientY / window.innerHeight; m.tp = 1; };
    const leave = () => { mouse.current.tp = 0; };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); };
  }, [still]);

  useFrame((state, dt) => {
    const u = mat.current.uniforms;
    u.uRes.value = [state.size.width, state.size.height];
    if (still) return;
    const m = mouse.current; const s = scroll.current;
    const k = Math.min(1, dt * 3);
    m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; m.p += (m.tp - m.p) * Math.min(1, dt * 2);
    const dy = window.scrollY - s.y; s.y = window.scrollY;
    s.sv += (clamp(Math.abs(dy) / Math.max(dt, 0.001) / 2500, 0, 1) - s.sv) * Math.min(1, dt * 4);
    u.uTime.value += dt * (1 + s.sv * 3);
    u.uScroll.value = s.sv; u.uPresence.value = m.p; u.uMouse.value = [m.x, m.y];
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} transparent depthTest={false} depthWrite={false} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  );
}

function StaticBackdrop() {
  return (
    <div className="absolute inset-0" style={{
      background:
        'radial-gradient(60% 50% at 85% 10%, rgba(39,71,214,.07), transparent 70%), radial-gradient(50% 45% at 10% 80%, rgba(15,138,95,.06), transparent 70%)',
    }} />
  );
}

export default function AmbientBackground3D() {
  const caps = useCapabilities();
  const useGL = caps.webgl && !caps.lowPower;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-canvas">
      <StaticBackdrop />
      {useGL && (
        <ErrorBoundary fallback={null}>
          <Canvas
            key={caps.reducedMotion ? 'still' : 'live'}
            frameloop={caps.reducedMotion ? 'demand' : 'always'}
            dpr={[1, 1.5]}
            gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
            style={{ position: 'absolute', inset: 0 }}
          >
            <Field still={caps.reducedMotion} />
          </Canvas>
        </ErrorBoundary>
      )}
    </div>
  );
}
