'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneState } from '@/lib/sceneState';

/** Soft volumetric-style light cone falling onto the hero burger. */
export function LightBeam() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uIntensity: { value: 0 }, uTime: { value: 0 }, uColor: { value: new THREE.Color('#ffd7a3') } }), []);

  useFrame((_, dt) => {
    if (!mat.current) return;
    uniforms.uTime.value += dt;
    uniforms.uIntensity.value = sceneState.reveal * sceneState.atmos;
  });

  return (
    <mesh position={[0, 3.2, -0.4]} renderOrder={-1}>
      <cylinderGeometry args={[0.25, 2.6, 7.5, 64, 1, true]} />
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          varying vec2 vUv;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vNormalW = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(cameraPosition - wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `}
        fragmentShader={/* glsl */ `
          uniform float uIntensity;
          uniform float uTime;
          uniform vec3 uColor;
          varying vec2 vUv;
          varying vec3 vNormalW;
          varying vec3 vViewDir;
          void main() {
            float facing = abs(dot(normalize(vNormalW), normalize(vViewDir)));
            float soft = pow(facing, 2.2);
            float fall = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
            float flicker = 0.92 + 0.08 * sin(uTime * 1.3 + vUv.x * 18.0);
            float a = soft * fall * 0.03 * uIntensity * flicker;
            gl_FragColor = vec4(uColor * a, a);
          }
        `}
      />
    </mesh>
  );
}

/** GPU dust motes drifting through the beam. Motion lives in the vertex shader. */
export function Particles({ count }: { count: number }) {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uAlpha: { value: 0 }, uPixel: { value: 1 } }), []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(Math.random()) * 3.2;
      const a = Math.random() * Math.PI * 2;
      p[i * 3] = Math.cos(a) * r;
      p[i * 3 + 1] = Math.random() * 6 - 2.5;
      p[i * 3 + 2] = Math.sin(a) * r - 0.5;
      s[i] = Math.random();
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(s, 1));
    return g;
  }, [count]);

  useFrame((state, dt) => {
    uniforms.uTime.value += dt;
    uniforms.uAlpha.value = sceneState.reveal * (0.25 + 0.75 * sceneState.atmos);
    uniforms.uPixel.value = state.gl.getPixelRatio();
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          uniform float uTime;
          uniform float uPixel;
          attribute float aSeed;
          varying float vSeed;
          varying float vFade;
          void main() {
            vec3 p = position;
            float t = uTime * (0.06 + aSeed * 0.08);
            p.y = mod(p.y + t + 2.5, 6.0) - 2.5;
            p.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.15;
            p.z += cos(uTime * 0.25 + aSeed * 30.0) * 0.15;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (6.0 + aSeed * 10.0) * uPixel / -mv.z;
            vSeed = aSeed;
            vFade = smoothstep(-2.5, -1.5, p.y) * smoothstep(3.5, 2.0, p.y) * (1.0 - smoothstep(1.2, 3.2, length(p.xz)));
          }
        `}
        fragmentShader={/* glsl */ `
          uniform float uAlpha;
          varying float vSeed;
          varying float vFade;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d) * vFade * uAlpha * (0.25 + vSeed * 0.45);
            gl_FragColor = vec4(vec3(1.0, 0.86, 0.66) * a, a);
          }
        `}
      />
    </points>
  );
}
