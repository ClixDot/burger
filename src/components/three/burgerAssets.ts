import * as THREE from 'three';
import type { BunStyle, LayerType, Product } from '@/data/products';

/* ------------------------------------------------------------------ */
/*  Deterministic noise helpers                                        */
/* ------------------------------------------------------------------ */

export function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

function hash(x: number, y: number, z: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), xf), lerp(c(0, 1, 0), c(1, 1, 0), xf), yf),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), xf), lerp(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf,
  );
}

export function fbm(x: number, y: number, z: number, oct = 3) {
  let a = 0.5, f = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += a * noise3(x * f, y * f, z * f);
    norm += a;
    a *= 0.5;
    f *= 2.03;
  }
  return sum / norm;
}

/* ------------------------------------------------------------------ */
/*  Caches – geometries, materials and textures are shared             */
/* ------------------------------------------------------------------ */

const cache = new Map<string, unknown>();
function once<T>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}

export type Quality = 'high' | 'low';

/* ------------------------------------------------------------------ */
/*  Procedural canvas textures                                         */
/* ------------------------------------------------------------------ */

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void, srgb = true) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Grayscale fbm noise used as a bump map for crust, meat and crumb. */
export function noiseTexture(scale: number, q: Quality) {
  return once(`tex:noise:${scale}:${q}`, () =>
    canvasTexture(q === 'high' ? 256 : 128, (ctx, s) => {
      const img = ctx.createImageData(s, s);
      for (let y = 0; y < s; y++) {
        for (let x = 0; x < s; x++) {
          // tileable via torus mapping
          const u = (x / s) * Math.PI * 2;
          const v = (y / s) * Math.PI * 2;
          const n = fbm(Math.cos(u) * scale + 10, Math.sin(u) * scale + Math.cos(v) * scale, Math.sin(v) * scale, 4);
          const g = Math.max(0, Math.min(255, (n - 0.15) * 1.4 * 255));
          const i = (y * s + x) * 4;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = g;
          img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }, false),
  );
}

function tomatoTexture() {
  return once('tex:tomato', () =>
    canvasTexture(256, (ctx, s) => {
      const c = s / 2;
      const r = rng(7);
      ctx.fillStyle = '#7d120c';
      ctx.fillRect(0, 0, s, s);
      // flesh
      const g = ctx.createRadialGradient(c, c, s * 0.05, c, c, s * 0.5);
      g.addColorStop(0, '#f08a6a');
      g.addColorStop(0.55, '#d8382a');
      g.addColorStop(0.9, '#c0241a');
      g.addColorStop(1, '#8e140d');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.49, 0, Math.PI * 2);
      ctx.fill();
      // locules with seeds
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + 0.3;
        const x = c + Math.cos(a) * s * 0.24;
        const y = c + Math.sin(a) * s * 0.24;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        const lg = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 0.14);
        lg.addColorStop(0, 'rgba(255,190,140,0.95)');
        lg.addColorStop(1, 'rgba(232,90,60,0.6)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.13, s * 0.085, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let j = 0; j < 9; j++) {
          ctx.fillStyle = 'rgba(250,225,150,0.95)';
          ctx.beginPath();
          ctx.ellipse((r() - 0.5) * s * 0.16, (r() - 0.5) * s * 0.09, 3, 1.8, r() * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      // core
      ctx.fillStyle = 'rgba(245,150,120,0.8)';
      ctx.beginPath();
      ctx.arc(c, c, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }),
  );
}

function pickleTexture() {
  return once('tex:pickle', () =>
    canvasTexture(128, (ctx, s) => {
      const c = s / 2;
      const r = rng(3);
      ctx.fillStyle = '#3d5a1c';
      ctx.fillRect(0, 0, s, s);
      const g = ctx.createRadialGradient(c, c, 4, c, c, s * 0.5);
      g.addColorStop(0, '#c9cf7a');
      g.addColorStop(0.6, '#97a64a');
      g.addColorStop(0.85, '#6d7f2c');
      g.addColorStop(1, '#2f4a14');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(c, c, s * 0.49, 0, Math.PI * 2);
      ctx.fill();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        ctx.fillStyle = 'rgba(235,235,190,0.85)';
        ctx.beginPath();
        ctx.ellipse(c + Math.cos(a) * s * 0.2, c + Math.sin(a) * s * 0.2, 4, 2.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let k = 0; k < 60; k++) {
        ctx.fillStyle = `rgba(40,60,10,${0.15 + r() * 0.2})`;
        ctx.fillRect(r() * s, r() * s, 2, 2);
      }
    }),
  );
}

function baconTexture() {
  return once('tex:bacon', () =>
    canvasTexture(256, (ctx, s) => {
      const r = rng(11);
      const bands = ['#8d2a1c', '#e9c3a6', '#a8382a', '#f1d6bd', '#7a2214', '#c9533c', '#efd0b4', '#8d2a1c'];
      const h = s / bands.length;
      bands.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, i * h, s, h + 1);
      });
      for (let k = 0; k < 400; k++) {
        ctx.fillStyle = r() > 0.5 ? 'rgba(60,15,5,0.25)' : 'rgba(255,230,210,0.18)';
        ctx.fillRect(r() * s, r() * s, 2 + r() * 8, 1 + r() * 2);
      }
    }),
  );
}

/* ------------------------------------------------------------------ */
/*  Lathe builder with seam/pole-safe normals and vertex colours       */
/* ------------------------------------------------------------------ */

function buildLathe(
  points: THREE.Vector2[],
  segs: number,
  displace: (v: THREE.Vector3) => void,
  colorFn: (v: THREE.Vector3, n: THREE.Vector3, out: THREE.Color) => void,
) {
  const geo = new THREE.LatheGeometry(points, segs);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    displace(v);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal as THREE.BufferAttribute;
  const P = points.length;
  // stitch the seam
  const n = new THREE.Vector3();
  for (let j = 0; j < P; j++) {
    const a = j, b = segs * P + j;
    n.set(nrm.getX(a) + nrm.getX(b), nrm.getY(a) + nrm.getY(b), nrm.getZ(a) + nrm.getZ(b)).normalize();
    nrm.setXYZ(a, n.x, n.y, n.z);
    nrm.setXYZ(b, n.x, n.y, n.z);
  }
  // clean poles
  for (let j = 0; j < P; j++) {
    if (points[j].x > 0.01) continue;
    const up = j === 0 ? (points[1].y > points[0].y ? -1 : 1) : points[j - 1].y < points[j].y ? 1 : -1;
    for (let i = 0; i <= segs; i++) nrm.setXYZ(i * P + j, 0, up, 0);
  }
  const colors = new Float32Array(pos.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    n.fromBufferAttribute(nrm, i);
    colorFn(v, n, col);
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

/* ------------------------------------------------------------------ */
/*  Dimensions                                                         */
/* ------------------------------------------------------------------ */

export const R = 1.15; // bun radius
export const TOP_H = 0.82;

export const THICKNESS: Record<LayerType, number> = {
  bunBottom: 0.36,
  bunTop: TOP_H,
  lettuce: 0.07,
  tomato: 0.09,
  cheese: 0.035,
  patty: 0.3,
  pickles: 0.04,
  sauce: 0.035,
  onion: 0.045,
  bacon: 0.055,
  onionRings: 0.15,
};

/* ------------------------------------------------------------------ */
/*  Buns                                                               */
/* ------------------------------------------------------------------ */

function domeY(a: number, H: number) {
  return 0.07 + (H - 0.07) * Math.pow(Math.sin(a), 0.72);
}

function bunDisplace(seed: number) {
  return (v: THREE.Vector3) => {
    if (v.y < 0.02) return;
    const n = fbm(v.x * 1.6 + seed, v.y * 1.6, v.z * 1.6, 3) - 0.5;
    const s = 1 + n * 0.06;
    v.x *= s;
    v.z *= s;
    v.y *= 1 + n * 0.04;
  };
}

export function topBunGeometry(bun: BunStyle, q: Quality, key: string) {
  const H = TOP_H * (bun.dome ?? 1);
  return once(`geo:topbun:${key}:${q}`, () => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0.0001, 0), new THREE.Vector2(R * 0.55, 0), new THREE.Vector2(R * 0.9, 0.005), new THREE.Vector2(R * 0.98, 0.025)];
    const steps = q === 'high' ? 28 : 16;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.max(0.0001, R * Math.cos(a)), domeY(a, H)));
    }
    const crown = new THREE.Color(bun.crown), rim = new THREE.Color(bun.rim), crumb = new THREE.Color(bun.crumb);
    const seed = key.length * 3.1;
    return buildLathe(pts, q === 'high' ? 72 : 40, bunDisplace(seed), (v, n, out) => {
      if (n.y < -0.4) {
        out.copy(crumb).multiplyScalar(0.92 + noise3(v.x * 9, 0, v.z * 9) * 0.12);
        return;
      }
      const t = THREE.MathUtils.smoothstep(v.y / H, 0.05, 0.75);
      out.copy(rim).lerp(crown, t);
      const spot = fbm(v.x * 3 + seed, v.y * 3, v.z * 3, 2);
      out.multiplyScalar(0.86 + spot * 0.3);
    });
  });
}

export function bottomBunGeometry(bun: BunStyle, q: Quality, key: string) {
  return once(`geo:botbun:${key}:${q}`, () => {
    const Hb = THICKNESS.bunBottom;
    const pts = [
      new THREE.Vector2(0.0001, 0),
      new THREE.Vector2(R * 0.6, 0),
      new THREE.Vector2(R * 0.92, 0.004),
      new THREE.Vector2(R * 0.985, 0.04),
      new THREE.Vector2(R, 0.12),
      new THREE.Vector2(R * 0.995, Hb - 0.08),
      new THREE.Vector2(R * 0.975, Hb - 0.02),
      new THREE.Vector2(R * 0.95, Hb),
      new THREE.Vector2(R * 0.85, Hb + 0.004),
      new THREE.Vector2(R * 0.4, Hb + 0.01),
      new THREE.Vector2(0.0001, Hb + 0.012),
    ];
    const rim = new THREE.Color(bun.rim), crown = new THREE.Color(bun.crown), crumb = new THREE.Color(bun.crumb);
    return buildLathe(
      pts,
      q === 'high' ? 72 : 40,
      (v) => {
        const n = fbm(v.x * 2 + 4, v.y * 2, v.z * 2, 2) - 0.5;
        v.x *= 1 + n * 0.035;
        v.z *= 1 + n * 0.035;
      },
      (v, n, out) => {
        if (n.y > 0.55 && v.y > Hb - 0.03) {
          out.copy(crumb).multiplyScalar(0.9 + noise3(v.x * 10, 1, v.z * 10) * 0.14);
        } else {
          out.copy(rim).lerp(crown, 0.25 + 0.2 * fbm(v.x * 3, v.y * 3, v.z * 3, 2));
        }
      },
    );
  });
}

/** Sesame seeds / salt flakes placed on the displaced dome surface. */
export function toppingTransforms(bun: BunStyle, count: number, key: string) {
  return once(`xf:topping:${key}:${count}`, () => {
    const H = TOP_H * (bun.dome ?? 1);
    const r = rng(key.length * 17 + count);
    const displace = bunDisplace(key.length * 3.1);
    const placed: THREE.Vector3[] = [];
    const out: { pos: THREE.Vector3; normal: THREE.Vector3; quat: THREE.Quaternion }[] = [];
    let guard = 0;
    while (out.length < count && guard++ < count * 40) {
      const a = 0.22 + Math.pow(r(), 0.8) * 1.28;
      const th = r() * Math.PI * 2;
      const rad = R * Math.cos(a);
      const p = new THREE.Vector3(rad * Math.sin(th), domeY(a, H), rad * Math.cos(th));
      if (placed.some((o) => o.distanceToSquared(p) < 0.012)) continue;
      // profile normal (numerical)
      const e = 0.002;
      const dx = R * Math.cos(a + e) - R * Math.cos(a - e);
      const dy = domeY(a + e, H) - domeY(a - e, H);
      const n2 = new THREE.Vector2(dy, -dx).normalize();
      const normal = new THREE.Vector3(n2.x * Math.sin(th), n2.y, n2.x * Math.cos(th)).normalize();
      displace(p);
      p.addScaledVector(normal, -0.004);
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      quat.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * Math.PI));
      placed.push(p);
      out.push({ pos: p, normal, quat });
    }
    return out;
  });
}

/* ------------------------------------------------------------------ */
/*  Fillings                                                           */
/* ------------------------------------------------------------------ */

export function pattyGeometry(q: Quality, variant: number) {
  return once(`geo:patty:${q}:${variant}`, () => {
    const h = THICKNESS.patty;
    const pr = R * 1.04;
    const pts: THREE.Vector2[] = [];
    const radial = q === 'high' ? 8 : 4;
    for (let i = 0; i <= radial; i++) pts.push(new THREE.Vector2(Math.max(0.0001, (i / radial) * pr * 0.9), 0));
    pts.push(new THREE.Vector2(pr * 0.97, 0.02), new THREE.Vector2(pr, h * 0.3), new THREE.Vector2(pr * 1.005, h * 0.6), new THREE.Vector2(pr * 0.98, h * 0.88), new THREE.Vector2(pr * 0.94, h));
    for (let i = radial; i >= 0; i--) pts.push(new THREE.Vector2(Math.max(0.0001, (i / radial) * pr * 0.9), h + 0.005));
    const dark = new THREE.Color('#2a150c'), mid = new THREE.Color('#5a2e17'), crust = new THREE.Color('#7d4422');
    return buildLathe(
      pts,
      q === 'high' ? 72 : 40,
      (v) => {
        const n = fbm(v.x * 3 + variant * 7, v.y * 3, v.z * 3, 3) - 0.5;
        const rr = Math.hypot(v.x, v.z);
        if (rr > 0.2) {
          const s = 1 + n * 0.09;
          v.x *= s;
          v.z *= s;
        }
        v.y += n * 0.06 * (v.y > h * 0.5 ? 1 : -0.5);
      },
      (v, n, out) => {
        const t = fbm(v.x * 5 + variant, v.y * 5, v.z * 5, 3);
        out.copy(dark).lerp(mid, THREE.MathUtils.smoothstep(t, 0.3, 0.6)).lerp(crust, THREE.MathUtils.smoothstep(t, 0.62, 0.8));
        if (noise3(v.x * 14, v.y * 14, v.z * 14) > 0.82) out.multiplyScalar(0.45); // char
      },
    );
  });
}

function ruffledDisc(
  radius: number,
  rings: number,
  segs: number,
  shape: (r01: number, th: number) => { r: number; y: number },
) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  for (let k = 0; k <= rings; k++) {
    const r01 = k / rings;
    for (let s = 0; s <= segs; s++) {
      const th = (s / segs) * Math.PI * 2;
      const { r, y } = shape(r01, th);
      positions.push(Math.cos(th) * r * radius, y, Math.sin(th) * r * radius);
      uvs.push(0.5 + Math.cos(th) * r01 * 0.5, 0.5 + Math.sin(th) * r01 * 0.5);
    }
  }
  for (let k = 0; k < rings; k++) {
    for (let s = 0; s < segs; s++) {
      const a = k * (segs + 1) + s, b = a + segs + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function lettuceGeometry(q: Quality, variant: number) {
  return once(`geo:lettuce:${q}:${variant}`, () => {
    const segs = q === 'high' ? 180 : 96;
    const g = ruffledDisc(R * 1.13, q === 'high' ? 12 : 7, segs, (r01, th) => {
      const edge = Math.pow(r01, 2.2);
      const wob = 1 + 0.07 * Math.sin(th * 7 + variant) + 0.05 * (noise3(Math.cos(th) * 3, Math.sin(th) * 3, variant) - 0.5);
      return {
        r: r01 * (r01 > 0.6 ? wob : 1 + (wob - 1) * r01),
        y: edge * (0.075 * Math.sin(th * 17 + variant * 2) + 0.05 * (noise3(th * 4, r01 * 3, variant) - 0.5)) - Math.pow(r01, 4) * 0.1,
      };
    });
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const inner = new THREE.Color('#b8d46e'), outer = new THREE.Color('#3f7d22'), mid = new THREE.Color('#7fb33f');
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getZ(i)) / (R * 1.13);
      c.copy(inner).lerp(mid, THREE.MathUtils.smoothstep(r, 0.2, 0.7)).lerp(outer, THREE.MathUtils.smoothstep(r, 0.75, 1.05));
      // veins
      const ang = Math.atan2(pos.getZ(i), pos.getX(i));
      const vein = Math.pow(Math.abs(Math.sin(ang * 9)), 40);
      c.lerp(inner, vein * 0.5);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  });
}

export function sauceGeometry(q: Quality) {
  return once(`geo:sauce:${q}`, () =>
    ruffledDisc(R * 1.0, q === 'high' ? 6 : 4, q === 'high' ? 120 : 72, (r01, th) => ({
      r: r01 * (1 + 0.05 * Math.sin(th * 5) + 0.04 * Math.sin(th * 11 + 1)),
      y: Math.sin(r01 * Math.PI) * 0.022 - Math.pow(r01, 6) * 0.02,
    })),
  );
}

export function dripGeometry() {
  return once('geo:drip', () => {
    // teardrop of sauce hanging from the rim
    const g = new THREE.SphereGeometry(1, 14, 10);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const taper = y > 0 ? 1 - y * 0.55 : 1;
      pos.setXYZ(i, pos.getX(i) * taper, y, pos.getZ(i) * taper);
    }
    g.scale(0.045, 0.075, 0.03);
    g.translate(0, -0.05, 0);
    g.computeVertexNormals();
    return g;
  });
}

export function cheeseGeometry(q: Quality, variant: number) {
  return once(`geo:cheese:${q}:${variant}`, () => {
    const seg = q === 'high' ? 56 : 28;
    const size = 2.3;
    const g = new THREE.PlaneGeometry(size, size, seg, seg);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const over = Math.max(0, r - R * 0.78);
      const melt = noise3(x * 2 + variant, 0, z * 2) * 0.6 + 0.4;
      const y = -Math.pow(over, 1.35) * 1.5 * melt - (noise3(x * 4, 2, z * 4) - 0.5) * 0.01;
      const pull = 1 - Math.min(over, 0.5) * 0.55;
      x *= pull;
      z *= pull;
      pos.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
  });
}

export function tomatoGeometry(q: Quality) {
  return once(`geo:tomato:${q}`, () => {
    const g = new THREE.CylinderGeometry(0.52, 0.52, THICKNESS.tomato, q === 'high' ? 44 : 24, 1);
    g.translate(0, THICKNESS.tomato / 2, 0);
    return g;
  });
}

export function pickleGeometry() {
  return once('geo:pickle', () => {
    const g = new THREE.CylinderGeometry(0.2, 0.2, THICKNESS.pickles, 28, 1);
    g.translate(0, THICKNESS.pickles / 2, 0);
    return g;
  });
}

export function onionRingGeometry(radius: number, tube: number, key: string) {
  return once(`geo:onion:${key}`, () => {
    const g = new THREE.TorusGeometry(radius, tube, 10, 56);
    g.rotateX(Math.PI / 2);
    return g;
  });
}

export function friedRingGeometry(q: Quality) {
  return once(`geo:friedring:${q}`, () => {
    const g = new THREE.TorusGeometry(0.34, 0.085, q === 'high' ? 14 : 8, q === 'high' ? 48 : 28);
    g.rotateX(Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = fbm(v.x * 9, v.y * 9, v.z * 9, 2) - 0.5;
      v.multiplyScalar(1 + n * 0.06);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  });
}

export function baconGeometry(q: Quality, variant: number) {
  return once(`geo:bacon:${q}:${variant}`, () => {
    const g = new THREE.PlaneGeometry(2.25, 0.36, q === 'high' ? 90 : 45, 4);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const y = 0.045 * Math.sin(x * 5.5 + variant) + 0.02 * Math.sin(x * 13 + z * 4) + (noise3(x * 3, variant, z * 3) - 0.5) * 0.03;
      const droop = -Math.pow(Math.max(0, Math.abs(x) - 0.95), 2) * 0.8;
      pos.setY(i, y + droop);
    }
    g.computeVertexNormals();
    return g;
  });
}

export function seedGeometry() {
  return once('geo:seed', () => {
    const g = new THREE.SphereGeometry(1, 8, 6);
    g.scale(0.042, 0.013, 0.022);
    return g;
  });
}

export function saltGeometry() {
  return once('geo:salt', () => {
    const g = new THREE.OctahedronGeometry(0.022, 0);
    g.scale(1, 0.6, 1);
    return g;
  });
}

/* ------------------------------------------------------------------ */
/*  Materials                                                          */
/* ------------------------------------------------------------------ */

export function bunMaterial(bun: BunStyle, q: Quality, key: string) {
  return once(`mat:bun:${key}:${q}`, () => {
    const m = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.48,
      clearcoat: Math.max(0.5, bun.glaze),
      clearcoatRoughness: 0.22,
      sheen: 0.4,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color('#ffd9a0'),
      bumpMap: noiseTexture(5, q),
      bumpScale: 1.2,
    });
    return m;
  });
}

export function pattyMaterial(q: Quality) {
  return once(`mat:patty:${q}`, () =>
    new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.66,
      clearcoat: 0.55,
      clearcoatRoughness: 0.4,
      bumpMap: noiseTexture(14, q),
      bumpScale: 4,
    }),
  );
}

export function lettuceMaterial() {
  return once('mat:lettuce', () =>
    new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.42,
      side: THREE.DoubleSide,
      sheen: 0.8,
      sheenColor: new THREE.Color('#e6ffb0'),
      clearcoat: 0.25,
      clearcoatRoughness: 0.3,
    }),
  );
}

export function cheeseMaterial(color: string) {
  return once(`mat:cheese:${color}`, () =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.32,
      side: THREE.DoubleSide,
      sheen: 0.5,
      sheenColor: new THREE.Color('#fff0b0'),
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
    }),
  );
}

export function sauceMaterial(color: string) {
  return once(`mat:sauce:${color}`, () =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }),
  );
}

export function tomatoMaterials() {
  return once('mat:tomato', () => {
    const tex = tomatoTexture();
    const skin = new THREE.MeshPhysicalMaterial({ color: '#b5180e', roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: 0.1 });
    const flesh = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.26, clearcoat: 0.8, clearcoatRoughness: 0.15 });
    return [skin, flesh, flesh] as THREE.Material[];
  });
}

export function pickleMaterials() {
  return once('mat:pickle', () => {
    const tex = pickleTexture();
    const skin = new THREE.MeshPhysicalMaterial({ color: '#2e4512', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    const flesh = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12 });
    return [skin, flesh, flesh] as THREE.Material[];
  });
}

export function onionMaterial() {
  return once('mat:onion', () =>
    new THREE.MeshPhysicalMaterial({ color: '#f1e6ee', roughness: 0.25, clearcoat: 0.7, sheen: 0.6, sheenColor: new THREE.Color('#d9a8d0') }),
  );
}

export function friedMaterial(q: Quality) {
  return once(`mat:fried:${q}`, () =>
    new THREE.MeshPhysicalMaterial({ color: '#c47a2c', roughness: 0.62, bumpMap: noiseTexture(20, q), bumpScale: 5, clearcoat: 0.2 }),
  );
}

export function baconMaterial() {
  return once('mat:bacon', () =>
    new THREE.MeshPhysicalMaterial({ map: baconTexture(), roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3, side: THREE.DoubleSide }),
  );
}

export function seedMaterial() {
  return once('mat:seed', () => new THREE.MeshPhysicalMaterial({ color: '#f3e3bf', roughness: 0.45, sheen: 0.4 }));
}

export function saltMaterial() {
  return once('mat:salt', () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.15, clearcoat: 1 }));
}

/* ------------------------------------------------------------------ */
/*  Stack layout                                                       */
/* ------------------------------------------------------------------ */

export interface StackItem {
  type: LayerType;
  base: number;
  index: number;
}

export function stackLayout(product: Product) {
  let y = 0;
  const items: StackItem[] = product.layers.map((l, index) => {
    const item = { type: l.type, base: y, index };
    y += THICKNESS[l.type] * (l.type === 'cheese' ? 0.6 : 0.92);
    return item;
  });
  const last = items[items.length - 1];
  const height = last.base + THICKNESS[last.type] * (product.bun.dome ?? 1);
  return { items, height };
}
