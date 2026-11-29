'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';

/** Desktop-only custom cursor with contextual labels from [data-cursor]. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    document.documentElement.classList.add('has-cursor');
    const d = dot.current!;
    const r = ring.current!;
    const dx = gsap.quickTo(d, 'x', { duration: 0.08 });
    const dy = gsap.quickTo(d, 'y', { duration: 0.08 });
    const rx = gsap.quickTo(r, 'x', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.45, ease: 'power3.out' });
    const move = (e: PointerEvent) => {
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      r.classList.remove('is-out');
      const t = (e.target as HTMLElement | null)?.closest?.('[data-cursor], a, button') as HTMLElement | null;
      const text = t?.dataset.cursor ?? '';
      r.classList.toggle('is-hover', !!t);
      r.classList.toggle('has-label', !!text);
      if (label.current && label.current.textContent !== text) label.current.textContent = text;
    };
    const leave = () => r.classList.add('is-out');
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring is-out" aria-hidden>
        <span ref={label} />
      </div>
      <div ref={dot} className="cursor-dot" aria-hidden />
    </>
  );
}
