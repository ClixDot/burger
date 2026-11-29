'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { EVENTS, runtime } from '@/lib/sceneState';

/** Curtain shown while shaders compile; hands over to the hero opening sequence. */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const counter = { v: 0 };
    const num = el.querySelector('.loader__num') as HTMLElement;
    const bar = el.querySelector('.loader__bar i') as HTMLElement;
    const render = () => {
      num.textContent = String(Math.round(counter.v)).padStart(3, '0');
      bar.style.transform = `scaleX(${counter.v / 100})`;
    };
    const start = performance.now();
    const fill = gsap.to(counter, { v: 86, duration: 1.6, ease: 'power2.out', onUpdate: render });
    let outro: gsap.core.Timeline | null = null;
    let wait = 0;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      wait = window.setTimeout(() => {
        fill.kill();
        outro = gsap
          .timeline({ onComplete: () => setGone(true) })
          .to(counter, { v: 100, duration: 0.45, ease: 'power2.inOut', onUpdate: render })
          .to(el.querySelectorAll('.loader__word span'), { yPercent: -110, duration: 0.7, stagger: 0.04, ease: 'expo.in' }, '+=0.1')
          .add(() => window.dispatchEvent(new Event(EVENTS.intro)), '-=0.1')
          .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut' }, '-=0.25');
      }, Math.max(0, 1300 - (performance.now() - start)));
    };

    if (runtime.sceneReady) finish();
    window.addEventListener(EVENTS.sceneReady, finish);
    const timeout = window.setTimeout(finish, 4500); // never block the page
    return () => {
      window.removeEventListener(EVENTS.sceneReady, finish);
      window.clearTimeout(timeout);
      window.clearTimeout(wait);
      fill.kill();
      outro?.kill();
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="loader" role="status" aria-label="Loading">
      <div className="loader__word" aria-hidden>
        {'EMBER'.split('').map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </div>
      <div className="loader__meta">
        <span>Lighting the grill</span>
        <span className="loader__num">000</span>
      </div>
      <div className="loader__bar">
        <i />
      </div>
    </div>
  );
}
