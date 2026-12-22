import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';

const vertexShader = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2 uMouse;
  uniform float uTime, uBox, uImg, uPresence;
  void main() {
    float ra = uBox / uImg;
    vec2 s = ra > 1.0 ? vec2(1.0, 1.0 / ra) : vec2(ra, 1.0);   // object-fit: cover
    vec2 uv = (vUv - 0.5) * s + 0.5;
    vec2 dir = vUv - uMouse;
    float d = length(dir * vec2(uBox, 1.0));
    float ripple = sin(d * 26.0 - uTime * 2.0) * exp(-d * 4.5) * uPresence;
    uv += normalize(dir + 1e-4) * ripple * 0.011;
    uv += vec2(sin(uTime * 0.4 + vUv.y * 3.0), cos(uTime * 0.35 + vUv.x * 3.0)) * 0.0022;  // slow breathing
    vec4 c = texture2D(uTex, uv);
    gl_FragColor = linearToOutputTexel(vec4(c.rgb, 1.0));
  }
`;

function Plane({ src, boxRef }) {
  const tex = useTexture(src);
  const mat = useRef();
  const m = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, p: 0, tp: 0 });

  useMemo(() => { tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true; }, [tex]);
  const uniforms = useMemo(() => ({
    uTex: { value: tex }, uMouse: { value: [0.5, 0.5] }, uTime: { value: 0 },
    uBox: { value: 0.8 }, uImg: { value: tex.image.width / tex.image.height }, uPresence: { value: 0 },
  }), [tex]);

  useEffect(() => {
    const move = (e) => {
      const r = boxRef.current?.getBoundingClientRect(); if (!r) return;
      const x = (e.clientX - r.left) / r.width; const y = 1 - (e.clientY - r.top) / r.height;
      const inside = x > -0.2 && x < 1.2 && y > -0.2 && y < 1.2;
      m.current.tx = Math.min(1, Math.max(0, x)); m.current.ty = Math.min(1, Math.max(0, y)); m.current.tp = inside ? 1 : 0;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [boxRef]);

  useFrame((state, dt) => {
    const u = mat.current.uniforms; const k = Math.min(1, dt * 5);
    m.current.x += (m.current.tx - m.current.x) * k; m.current.y += (m.current.ty - m.current.y) * k;
    m.current.p += (m.current.tp - m.current.p) * k;
    u.uTime.value += dt; u.uMouse.value = [m.current.x, m.current.y]; u.uPresence.value = m.current.p;
    u.uBox.value = state.size.width / state.size.height;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} depthTest={false} />
    </mesh>
  );
}

/** WebGL displacement portrait: ripples follow the cursor, plus a slow breathing warp. */
export default function ShaderPortrait({ src, active = true, boxRef }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.75]} gl={{ antialias: true, powerPreference: 'low-power' }} style={{ position: 'absolute', inset: 0 }}>
      <Plane src={src} boxRef={boxRef} />
    </Canvas>
  );
}
