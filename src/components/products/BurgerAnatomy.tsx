import { useId, type ReactElement } from 'react';
import type { LayerType, Product } from '@/data/products';

const H: Record<LayerType, number> = {
  bunBottom: 26,
  bunTop: 64,
  lettuce: 10,
  tomato: 10,
  cheese: 6,
  patty: 22,
  pickles: 7,
  sauce: 5,
  onion: 6,
  bacon: 9,
  onionRings: 14,
};

function wave(x0: number, x1: number, y: number, amp: number, n: number) {
  const step = (x1 - x0) / n;
  let d = `M${x0},${y}`;
  for (let i = 0; i < n; i++) d += ` q${step / 2},${i % 2 ? amp : -amp} ${step},0`;
  return d;
}

/** Deterministic SVG cross-section of a product, generated from the same layer data as the 3D model. */
export function BurgerAnatomy({ product, className = '', exploded = false }: { product: Product; className?: string; exploded?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const n = product.layers.length;
  const total = product.layers.reduce((s, l) => s + H[l.type] * (l.type === 'bunTop' ? product.bun.dome ?? 1 : 1) * 0.86, 0);
  let y = 100 + total / 2 + 6;
  const crown = `crown-${uid}`;

  const shapes = product.layers.map((layer, i) => {
    const h = H[layer.type] * (layer.type === 'bunTop' ? product.bun.dome ?? 1 : 1);
    const bottom = y;
    y -= h * 0.86;
    const top = bottom - h;
    let el: ReactElement | null = null;
    switch (layer.type) {
      case 'bunBottom':
        el = (
          <>
            <path d={`M30,${top} h180 v${h - 10} q0,10 -10,10 h-160 q-10,0 -10,-10 Z`} fill={product.bun.rim} />
            <rect x={31} y={top} width={178} height={4} rx={2} fill={product.bun.crumb} />
          </>
        );
        break;
      case 'bunTop': {
        const seeds = product.bun.sesame
          ? Array.from({ length: 16 }, (_, k) => {
              const t = (k + 0.5) / 16;
              const x = 52 + t * 136;
              const yy = bottom - h * (1 - Math.pow((x - 120) / 92, 2)) * 0.98 + 7 + (k % 3) * 4;
              return <ellipse key={k} cx={x} cy={yy} rx={3.4} ry={1.6} transform={`rotate(${(k * 37) % 60 - 30} ${x} ${yy})`} fill="#f4e7c6" />;
            })
          : product.bun.salt
            ? Array.from({ length: 12 }, (_, k) => {
                const x = 56 + k * 11.5;
                const yy = bottom - h * (1 - Math.pow((x - 120) / 92, 2)) * 0.98 + 8 + (k % 2) * 5;
                return <rect key={k} x={x} y={yy} width={3} height={3} transform={`rotate(45 ${x} ${yy})`} fill="#ffffff" opacity={0.9} />;
              })
            : null;
        el = (
          <>
            <path d={`M26,${bottom} C26,${top - h * 0.28} 214,${top - h * 0.28} 214,${bottom} Z`} fill={`url(#${crown})`} />
            <rect x={28} y={bottom - 4} width={184} height={4} rx={2} fill={product.bun.crumb} opacity={0.9} />
            {seeds}
          </>
        );
        break;
      }
      case 'patty':
        el = (
          <>
            <rect x={22} y={top} width={196} height={h} rx={10} fill="#4a2614" />
            {[40, 70, 98, 130, 160, 192].map((x, k) => (
              <circle key={k} cx={x} cy={top + 6 + (k % 2) * 9} r={2.2} fill="#2a140a" />
            ))}
            <rect x={30} y={top + 2} width={180} height={3} rx={1.5} fill="#7d4422" opacity={0.6} />
          </>
        );
        break;
      case 'cheese':
        el = (
          <path
            d={`M24,${top} h192 v${h} l-10,0 q-4,12 -8,0 h-40 q-5,16 -10,0 h-70 q-4,10 -8,0 h-36 q-5,14 -10,0 Z`}
            fill={product.cheeseColor}
          />
        );
        break;
      case 'lettuce':
        el = <path d={`${wave(18, 222, top + 3, 4, 14)} v${h - 3} H18 Z`} fill="#6fa83a" stroke="#4f8a2b" strokeWidth={1} />;
        break;
      case 'tomato':
        el = (
          <>
            <rect x={34} y={top} width={172} height={h} rx={h / 2} fill="#c8281c" />
            <rect x={52} y={top + 3} width={136} height={3} rx={1.5} fill="#ef8a6a" opacity={0.7} />
          </>
        );
        break;
      case 'pickles':
        el = (
          <>
            {[62, 104, 146, 182].map((x, k) => (
              <ellipse key={k} cx={x} cy={top + h / 2} rx={17} ry={h / 2} fill={k % 2 ? '#7a9534' : '#6d8a2c'} />
            ))}
          </>
        );
        break;
      case 'sauce':
        el = (
          <>
            <path d={`${wave(26, 214, top + 2, 2, 10)} v${h - 2} H26 Z`} fill={product.sauceColor} />
            <path d={`M70,${bottom} q4,10 8,0 M150,${bottom} q4,12 8,0`} fill={product.sauceColor} />
          </>
        );
        break;
      case 'onion':
        el = (
          <>
            {[70, 120, 168].map((x, k) => (
              <ellipse key={k} cx={x} cy={top + h / 2} rx={20} ry={h / 2} fill="none" stroke="#efe3f0" strokeWidth={2.2} />
            ))}
          </>
        );
        break;
      case 'bacon':
        el = (
          <>
            <path d={wave(26, 214, top + h / 2, 4, 8)} fill="none" stroke="#a8382a" strokeWidth={h} strokeLinecap="round" />
            <path d={wave(30, 210, top + h / 2, 4, 8)} fill="none" stroke="#efd0b4" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
          </>
        );
        break;
      case 'onionRings':
        el = (
          <>
            {[72, 120, 168].map((x, k) => (
              <ellipse key={k} cx={x} cy={top + h / 2} rx={22} ry={h / 2 - 2} fill="none" stroke="#c47a2c" strokeWidth={6} />
            ))}
          </>
        );
        break;
    }
    return (
      <g key={i} className="anat__layer" style={{ ['--d' as string]: i - (n - 1) / 2 }}>
        {el}
      </g>
    );
  });

  return (
    <svg
      className={`anat ${exploded ? 'anat--exploded' : ''} ${className}`}
      viewBox="0 0 240 200"
      role="img"
      aria-label={`${product.name} cross-section: ${product.ingredients.join(', ')}`}
    >
      <defs>
        <linearGradient id={crown} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={product.bun.crown} />
          <stop offset="1" stopColor={product.bun.rim} />
        </linearGradient>
      </defs>
      <ellipse cx={120} cy={186} rx={96} ry={6} fill="currentColor" opacity={0.12} />
      {shapes}
    </svg>
  );
}
