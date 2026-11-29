'use client';

import { forwardRef, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Product, LayerType } from '@/data/products';
import { sceneState } from '@/lib/sceneState';
import {
  R,
  THICKNESS,
  type Quality,
  rng,
  stackLayout,
  topBunGeometry,
  bottomBunGeometry,
  bunMaterial,
  toppingTransforms,
  seedGeometry,
  seedMaterial,
  saltGeometry,
  saltMaterial,
  pattyGeometry,
  pattyMaterial,
  lettuceGeometry,
  lettuceMaterial,
  cheeseGeometry,
  cheeseMaterial,
  sauceGeometry,
  sauceMaterial,
  dripGeometry,
  tomatoGeometry,
  tomatoMaterials,
  pickleGeometry,
  pickleMaterials,
  onionRingGeometry,
  onionMaterial,
  friedRingGeometry,
  friedMaterial,
  baconGeometry,
  baconMaterial,
} from './burgerAssets';

interface Props {
  product: Product;
  quality: Quality;
  /** Only the hero burger reacts to the exploded-view timeline. */
  explodable?: boolean;
  /** Receives the layer groups so DOM labels can track them. */
  onLayers?: (layers: THREE.Group[]) => void;
}

/** A movable sub-part of a layer that slides outward when exploded. */
interface Part {
  key: string;
  x: number;
  y: number;
  z: number;
  ry: number;
  rx?: number;
  rz?: number;
  s?: number;
}

const EXPLODE_GAP = 0.52;

function layerParts(type: LayerType, seed: number): Part[] {
  const r = rng(seed);
  switch (type) {
    case 'tomato':
      return [0, 1, 2].map((k) => {
        const a = (k / 3) * Math.PI * 2 + r() * 0.4;
        return { key: `t${k}`, x: Math.cos(a) * 0.46, y: k * 0.006, z: Math.sin(a) * 0.46, ry: r() * 6, s: 1 + r() * 0.08 };
      });
    case 'pickles':
      return [0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * Math.PI * 2 + r();
        const d = 0.25 + r() * 0.5;
        return { key: `p${k}`, x: Math.cos(a) * d, y: r() * 0.01, z: Math.sin(a) * d, ry: 0, rx: (r() - 0.5) * 0.12, rz: (r() - 0.5) * 0.12 };
      });
    case 'onion':
      return [0, 1, 2, 3].map((k) => ({ key: `o${k}`, x: (r() - 0.5) * 0.7, y: 0.015, z: (r() - 0.5) * 0.7, ry: 0, s: 0.75 + r() * 0.5 }));
    case 'onionRings':
      return [0, 1, 2].map((k) => {
        const a = (k / 3) * Math.PI * 2 + 0.5;
        return { key: `r${k}`, x: Math.cos(a) * 0.45, y: 0.08 + k * 0.02, z: Math.sin(a) * 0.45, ry: 0, rx: (r() - 0.5) * 0.25, rz: (r() - 0.5) * 0.25 };
      });
    case 'bacon':
      return [0, 1].map((k) => ({ key: `b${k}`, x: 0, y: 0.03 + k * 0.02, z: (k - 0.5) * 0.42, ry: (r() - 0.5) * 0.5 }));
    case 'sauce':
      return Array.from({ length: 6 }, (_, k) => {
        const a = (k / 6) * Math.PI * 2 + r() * 0.5;
        return { key: `d${k}`, x: Math.cos(a) * R * 0.99, y: 0.0, z: Math.sin(a) * R * 0.99, ry: -a, s: 0.7 + r() * 0.6 };
      });
    default:
      return [];
  }
}

function LayerMesh({ type, product, quality, seed }: { type: LayerType; product: Product; quality: Quality; seed: number }) {
  const key = product.id;
  switch (type) {
    case 'bunBottom':
      return <mesh geometry={bottomBunGeometry(product.bun, quality, key)} material={bunMaterial(product.bun, quality, key)} />;
    case 'bunTop':
      return <mesh geometry={topBunGeometry(product.bun, quality, key)} material={bunMaterial(product.bun, quality, key)} />;
    case 'patty':
      return <mesh geometry={pattyGeometry(quality, seed % 3)} material={pattyMaterial(quality)} />;
    case 'lettuce':
      return (
        <group>
          <mesh geometry={lettuceGeometry(quality, 1)} material={lettuceMaterial()} />
          <mesh geometry={lettuceGeometry(quality, 2)} material={lettuceMaterial()} position={[0, 0.028, 0]} rotation={[0, 1.3, 0]} scale={0.94} />
        </group>
      );
    case 'cheese':
      return <mesh geometry={cheeseGeometry(quality, seed % 2)} material={cheeseMaterial(product.cheeseColor)} position={[0, 0.02, 0]} rotation={[0, Math.PI / 4 + (seed % 5) * 0.3, 0]} />;
    case 'sauce':
      return <mesh geometry={sauceGeometry(quality)} material={sauceMaterial(product.sauceColor)} position={[0, 0.006, 0]} />;
    default:
      return null;
  }
}

function PartMesh({ type, product, quality }: { type: LayerType; product: Product; quality: Quality }) {
  switch (type) {
    case 'tomato':
      return <mesh geometry={tomatoGeometry(quality)} material={tomatoMaterials()} />;
    case 'pickles':
      return <mesh geometry={pickleGeometry()} material={pickleMaterials()} />;
    case 'onion':
      return (
        <group>
          <mesh geometry={onionRingGeometry(0.28, 0.02, 'a')} material={onionMaterial()} />
          <mesh geometry={onionRingGeometry(0.19, 0.018, 'b')} material={onionMaterial()} />
        </group>
      );
    case 'onionRings':
      return <mesh geometry={friedRingGeometry(quality)} material={friedMaterial(quality)} />;
    case 'bacon':
      return <mesh geometry={baconGeometry(quality, 1)} material={baconMaterial()} />;
    case 'sauce':
      return <mesh geometry={dripGeometry()} material={sauceMaterial(product.sauceColor)} />;
    default:
      return null;
  }
}

export const Burger = forwardRef<THREE.Group, Props>(function Burger({ product, quality, explodable = false, onLayers }, ref) {
  const { items, height } = useMemo(() => stackLayout(product), [product]);
  const layerRefs = useRef<THREE.Group[]>([]);
  const partRefs = useRef<(THREE.Object3D | null)[][]>([]);
  const parts = useMemo(() => items.map((it) => layerParts(it.type, it.index * 31 + product.id.length)), [items, product.id]);
  const seedsRef = useRef<THREE.InstancedMesh>(null);
  const lastExplode = useRef(-1);

  const topLayer = items[items.length - 1];
  const topping = useMemo(() => {
    if (!product.bun.sesame && !product.bun.salt) return null;
    const count = product.bun.sesame ? (quality === 'high' ? 110 : 60) : quality === 'high' ? 70 : 40;
    return toppingTransforms(product.bun, count, product.id);
  }, [product, quality]);

  // per-layer explode personality
  const personality = useMemo(
    () =>
      items.map((it, i) => {
        const r = rng(i * 13 + 5);
        return {
          spin: (i % 2 ? 1 : -1) * (0.35 + r() * 0.4),
          tiltX: (r() - 0.5) * 0.35,
          tiltZ: (r() - 0.5) * 0.35,
          shiftX: it.type === 'cheese' ? 0.35 : it.type === 'lettuce' ? -0.25 : (r() - 0.5) * 0.3,
          scale: it.type === 'lettuce' ? 0.1 : 0,
          outward: it.type === 'tomato' ? 0.55 : it.type === 'pickles' ? 0.5 : it.type === 'onionRings' ? 0.4 : it.type === 'sauce' ? 0.1 : 0.2,
        };
      }),
    [items],
  );

  useLayoutEffect(() => {
    if (!topping || !seedsRef.current) return;
    const m = new THREE.Matrix4();
    topping.forEach((t, i) => {
      m.compose(t.pos, t.quat, new THREE.Vector3(1, 1, 1));
      seedsRef.current!.setMatrixAt(i, m);
    });
    seedsRef.current.instanceMatrix.needsUpdate = true;
    seedsRef.current.computeBoundingSphere();
  }, [topping]);

  useLayoutEffect(() => {
    onLayers?.(layerRefs.current);
  }, [onLayers]);

  const tmpM = useMemo(() => new THREE.Matrix4(), []);
  const tmpV = useMemo(() => new THREE.Vector3(), []);
  const one = useMemo(() => new THREE.Vector3(1, 1, 1), []);

  useFrame(() => {
    if (!explodable) return;
    const e = sceneState.explode;
    if (Math.abs(e - lastExplode.current) < 1e-4) return;
    lastExplode.current = e;
    const n = items.length;
    items.forEach((it, i) => {
      const g = layerRefs.current[i];
      if (!g) return;
      const p = personality[i];
      g.position.set(p.shiftX * e, it.base + e * (i - (n - 1) / 2) * EXPLODE_GAP + e * ((n - 1) / 2) * EXPLODE_GAP * 0.15, 0);
      g.rotation.set(p.tiltX * e, p.spin * e, p.tiltZ * e);
      g.scale.setScalar(1 + p.scale * e);
      const ps = parts[i];
      partRefs.current[i]?.forEach((obj, k) => {
        if (!obj) return;
        const part = ps[k];
        const len = Math.hypot(part.x, part.z) || 1;
        obj.position.set(part.x + (part.x / len) * p.outward * e, part.y + (it.type === 'sauce' ? -e * 0.08 : 0), part.z + (part.z / len) * p.outward * e);
      });
    });
    // sesame lifts subtly off the crown
    if (topping && seedsRef.current) {
      topping.forEach((t, i) => {
        tmpV.copy(t.pos).addScaledVector(t.normal, e * 0.07 * (0.6 + (i % 5) * 0.15));
        tmpM.compose(tmpV, t.quat, one);
        seedsRef.current!.setMatrixAt(i, tmpM);
      });
      seedsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={ref}>
      <group position={[0, -height / 2, 0]}>
        {items.map((it, i) => (
          <group
            key={i}
            ref={(g) => {
              if (g) layerRefs.current[i] = g;
            }}
            position={[0, it.base, 0]}
          >
            <LayerMesh type={it.type} product={product} quality={quality} seed={i} />
            {parts[i].map((part, k) => (
              <group
                key={part.key}
                ref={(o) => {
                  (partRefs.current[i] ||= [])[k] = o;
                }}
                position={[part.x, part.y, part.z]}
                rotation={[part.rx ?? 0, part.ry, part.rz ?? 0]}
                scale={part.s ?? 1}
              >
                <PartMesh type={it.type} product={product} quality={quality} />
              </group>
            ))}
            {it === topLayer && topping && (
              <instancedMesh
                ref={seedsRef}
                args={[product.bun.sesame ? seedGeometry() : saltGeometry(), product.bun.sesame ? seedMaterial() : saltMaterial(), topping.length]}
                frustumCulled={false}
              />
            )}
          </group>
        ))}
      </group>
    </group>
  );
});

export const BURGER_HEIGHT_ESTIMATE = THICKNESS.bunBottom + THICKNESS.bunTop + 0.75;
