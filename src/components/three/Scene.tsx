'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { products } from '@/data/products';
import { EVENTS, labelEls, runtime, sceneState, slotEls } from '@/lib/sceneState';
import { Burger } from './Burger';
import { LightBeam, Particles } from './Atmosphere';
import { R, type Quality } from './burgerAssets';

/* ------------------------------------------------------------------ */
/*  Shared per-frame data (written by Director, read by rigs)          */
/* ------------------------------------------------------------------ */

const slotTargets = [0, 1, 2, 3].map(() => ({ pos: new THREE.Vector3(), scale: 1, valid: false }));
let heroLayers: THREE.Group[] = [];

const BURGER_SIZE = { w: 2.55, h: 2.05 };
const ENTRY_OFFSETS = [
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(-7, -2.5, -4),
  new THREE.Vector3(0, -7.5, 2),
  new THREE.Vector3(7.5, -2, -4),
];

const damp = THREE.MathUtils.damp;

/* ------------------------------------------------------------------ */
/*  Director: camera, lights, slot measurement                         */
/* ------------------------------------------------------------------ */

function Director() {
  const { scene } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const tmp = useMemo(
    () => ({ ndc: new THREE.Vector3(), dir: new THREE.Vector3(), fwd: new THREE.Vector3(), hit: new THREE.Vector3() }),
    [],
  );

  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const s = sceneState;
    const aspect = state.size.width / state.size.height;
    const fitK = Math.max(1, (aspect < 0.75 ? 1.05 : 0.8) / aspect);

    pointer.current.x = damp(pointer.current.x, s.pointerX, 3, dt);
    pointer.current.y = damp(pointer.current.y, s.pointerY, 3, dt);
    const par = s.atmos;

    const ox = (s.cam.x - s.look.x) * fitK;
    const oy = (s.cam.y - s.look.y) * fitK;
    const oz = (s.cam.z - s.look.z) * fitK;
    cam.position.set(
      s.look.x + ox + pointer.current.x * 0.35 * par,
      s.look.y + oy + s.dolly * 1.4 - pointer.current.y * 0.2 * par,
      s.look.z + oz + s.dolly * 6,
    );
    cam.lookAt(s.look.x, s.look.y, s.look.z);
    cam.updateMatrixWorld();

    scene.environmentIntensity = 0.08 + 0.92 * s.reveal;

    // Map product-card slots (DOM) to world positions on the z=0 plane.
    if (s.c0 + s.c1 + s.c2 + s.c3 <= 0) return;
    const canvasRect = state.gl.domElement.getBoundingClientRect();
    cam.getWorldDirection(tmp.fwd);
    const worldH = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    for (let i = 0; i < 4; i++) {
      const el = slotEls[i];
      const t = slotTargets[i];
      if (!el) {
        t.valid = false;
        continue;
      }
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2 - canvasRect.left;
      const cy = r.top + r.height / 2 - canvasRect.top;
      tmp.ndc.set((cx / canvasRect.width) * 2 - 1, -(cy / canvasRect.height) * 2 + 1, 0.5).unproject(cam);
      tmp.dir.copy(tmp.ndc).sub(cam.position).normalize();
      const dist = -cam.position.z / tmp.dir.z;
      tmp.hit.copy(cam.position).addScaledVector(tmp.dir, dist);
      const depth = tmp.hit.clone().sub(cam.position).dot(tmp.fwd);
      const worldPerPx = (worldH * depth) / canvasRect.height;
      t.pos.copy(tmp.hit);
      t.scale = Math.min((r.width * worldPerPx * 0.8) / BURGER_SIZE.w, (r.height * worldPerPx * 0.8) / BURGER_SIZE.h);
      t.valid = true;
    }
  });
  return null;
}

/* ------------------------------------------------------------------ */
/*  Lights                                                             */
/* ------------------------------------------------------------------ */

function Lights() {
  const key = useRef<THREE.SpotLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const amb = useRef<THREE.AmbientLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const coolRim = useRef<THREE.DirectionalLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    const s = sceneState;
    if (key.current) key.current.intensity = 70 * s.reveal;
    if (rim.current) rim.current.intensity = 3.6 * s.reveal;
    if (coolRim.current) coolRim.current.intensity = 1.6 * s.reveal * (0.4 + 0.6 * s.atmos);
    if (amb.current) amb.current.intensity = 0.05 + 0.3 * s.reveal + 0.35 * (1 - s.atmos);
    if (fill.current) fill.current.intensity = 2.2 * (1 - s.atmos);
  });

  return (
    <>
      <primitive object={target} position={[0, 0, 0]} />
      <spotLight ref={key} position={[1.2, 6.5, 2.4]} angle={0.42} penumbra={0.85} decay={2} distance={30} color="#ffe2bd" target={target} intensity={0} />
      <directionalLight ref={rim} position={[-4, 2.5, -5]} color="#ffb070" intensity={0} />
      <directionalLight position={[3, 1, 5]} color="#fff4e6" intensity={0.35} />
      <ambientLight ref={amb} intensity={0.05} />
      <directionalLight ref={fill} position={[0, 6, 8]} color="#ffeedd" intensity={0} />
      <directionalLight ref={coolRim} position={[5, 2, -4]} color="#a9bcff" intensity={0} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Burger rigs                                                        */
/* ------------------------------------------------------------------ */

function BurgerRig({ index, quality }: { index: number; quality: Quality }) {
  const ref = useRef<THREE.Group>(null);
  const hover = useRef(0);
  const spin = useRef(index * 1.7);
  const product = products[index];
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const heroPos = useMemo(() => new THREE.Vector3(), []);

  const onLayers = useCallback((layers: THREE.Group[]) => {
    if (index === 0) heroLayers = layers;
  }, [index]);

  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const s = sceneState;
    const t = state.clock.elapsedTime;
    const c = (s as unknown as Record<string, number>)[`c${index}`];
    const slot = slotTargets[index];

    hover.current = damp(hover.current, s.hovered === index ? 1 : 0, 6, dt);
    spin.current += dt * (0.22 + hover.current * 1.4);

    if (index === 0) {
      heroPos.set(0, -0.7 * (1 - s.emerge) + Math.sin(t * 0.9) * 0.05 * (1 - c), 0);
      const sc = 0.92 + 0.08 * s.emerge;
      if (c > 0 && slot.valid) {
        g.position.lerpVectors(heroPos, slot.pos, c);
        g.scale.setScalar(THREE.MathUtils.lerp(sc, slot.scale, c));
      } else {
        g.position.copy(heroPos);
        g.scale.setScalar(sc);
      }
      g.rotation.set(s.heroTilt * (1 - c), spin.current + s.scrollRot, 0);
    } else {
      if (c <= 0.001 || !slot.valid) {
        g.visible = false;
        return;
      }
      g.visible = true;
      tmp.copy(slot.pos).add(ENTRY_OFFSETS[index]);
      g.position.lerpVectors(tmp, slot.pos, c);
      g.scale.setScalar(slot.scale * (0.35 + 0.65 * c));
      g.rotation.set((1 - c) * 0.6, spin.current + (1 - c) * Math.PI * 2 * (index % 2 ? 1 : -1), (1 - c) * 0.4 * (index === 3 ? -1 : 1));
    }
    if (hover.current > 0.001) g.position.y += hover.current * 0.12 * g.scale.x;
  });

  return (
    <group ref={ref} visible={index === 0}>
      <Burger product={product} quality={quality} explodable={index === 0} onLayers={onLayers} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Exploded-view labels: project hero layers to DOM                   */
/* ------------------------------------------------------------------ */

function LabelTracker() {
  const v = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const hidden = useRef(false);

  useFrame((state) => {
    const o = sceneState.labels * sceneState.explode;
    if (o < 0.01) {
      if (!hidden.current) {
        labelEls.forEach((el) => el && (el.style.opacity = '0'));
        hidden.current = true;
      }
      return;
    }
    hidden.current = false;
    const cam = state.camera;
    right.setFromMatrixColumn(cam.matrixWorld, 0);
    const { width, height } = state.size;
    const narrow = width <= 820;
    heroLayers.forEach((layer, i) => {
      const el = labelEls[i];
      if (!el) return;
      layer.getWorldPosition(v);
      v.y += 0.08;
      const side = narrow || (heroLayers.length - 1 - i) % 2 === 0 ? 1 : -1;
      v.addScaledVector(right, side * R * (narrow ? 0.55 : 0.85));
      v.project(cam);
      const x = (v.x * 0.5 + 0.5) * width;
      const y = (-v.y * 0.5 + 0.5) * height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = o.toFixed(3);
    });
  });
  return null;
}

/* ------------------------------------------------------------------ */
/*  Contact shadow that fades with the atmosphere                      */
/* ------------------------------------------------------------------ */

function FadingShadow({ resolution }: { resolution: number }) {
  const group = useRef<THREE.Group>(null);
  const mats = useRef<THREE.Material[]>([]);
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    if (!mats.current.length) {
      g.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (m && 'opacity' in m) mats.current.push(m);
      });
    }
    const o = sceneState.atmos * sceneState.reveal;
    g.visible = o > 0.01;
    mats.current.forEach((m) => (m.opacity = 0.75 * o));
  });
  return (
    <group ref={group}>
      <ContactShadows position={[0, -1.08, 0]} scale={6} blur={2.6} far={2.4} resolution={resolution} opacity={0.75} color="#000000" />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Glossy black reflective floor (desktop quality only)               */
/* ------------------------------------------------------------------ */

function radialAlpha() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.45, '#bbbbbb');
  g.addColorStop(1, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function GlossFloor() {
  const mesh = useRef<THREE.Mesh>(null);
  const alpha = useMemo(() => radialAlpha(), []);
  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    const o = sceneState.reveal * sceneState.atmos * (1 - sceneState.explode);
    m.visible = o > 0.02;
    (m.material as THREE.Material).opacity = o;
  });
  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2} position={[0, -1.1, 0]} renderOrder={-2}>
      <circleGeometry args={[7, 64]} />
      <MeshReflectorMaterial
        transparent
        alphaMap={alpha}
        blur={[400, 120]}
        resolution={512}
        mixBlur={1}
        mixStrength={12}
        mirror={0.85}
        roughness={0.85}
        depthScale={1.1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#000000"
        metalness={0.6}
      />
    </mesh>
  );
}

function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    if (runtime.sceneReady) return;
    frames.current++;
    if (frames.current === 3) {
      runtime.sceneReady = true;
      window.dispatchEvent(new Event(EVENTS.sceneReady));
    }
  });
  return null;
}

/* ------------------------------------------------------------------ */
/*  Canvas                                                             */
/* ------------------------------------------------------------------ */

export interface SceneProps {
  active: boolean;
  quality: Quality;
  particles: number;
  dprMax: number;
}

export default function Scene({ active, quality, particles, dprMax }: SceneProps) {
  const [dpr, setDpr] = useState<[number, number]>([1, dprMax]);
  useEffect(() => setDpr([1, dprMax]), [dprMax]);

  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 35, near: 0.1, far: 80, position: [0, 2, 12] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.setClearColor(0x000000, 0);
      }}
      style={{ pointerEvents: 'none' }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr([1, 1])} onIncline={() => setDpr([1, dprMax])} />
      <Director />
      <Lights />
      <Environment frames={1} resolution={quality === 'high' ? 256 : 128}>
        <Lightformer form="rect" intensity={2.4} color="#fff1dc" position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[6, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffb877" position={[-5, 1.5, -2]} rotation-y={Math.PI / 2} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#ffe8cc" position={[5, 1, 2]} rotation-y={-Math.PI / 2} scale={[3, 4, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#c8d8ff" position={[0, 1, -6]} scale={3} />
        {/* thin strip lights = long glossy specular streaks */}
        <Lightformer form="rect" intensity={4} color="#ffffff" position={[-2.5, 2, 4]} rotation-y={0.5} scale={[0.25, 5, 1]} />
        <Lightformer form="rect" intensity={3} color="#ffe2c4" position={[2.8, 2.5, 3.5]} rotation-y={-0.6} scale={[0.2, 5, 1]} />
      </Environment>
      {products.map((p, i) => (
        <BurgerRig key={p.id} index={i} quality={quality} />
      ))}
      <LightBeam />
      <Particles count={particles} />
      {/* GlossFloor removed from the hero: pure black stage, burger blends into darkness */}
      <FadingShadow resolution={quality === 'high' ? 512 : 256} />
      <LabelTracker />
      <ReadySignal />
    </Canvas>
  );
}
