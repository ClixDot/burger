'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

const QUOTE =
  'We started with one rule: if a layer does not make the burger better, it does not go on the burger. Everything you taste is there on purpose — the crust, the melt, the acid, the soft give of the bun.';

const STATS = [
  { value: 40, suffix: '', label: 'Days dry-aged' },
  { value: 400, suffix: '°', label: 'Celsius over oak embers' },
  { value: 4, suffix: '', label: 'Burgers on the menu. That is it.' },
];

export function Story() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const words = gsap.utils.toArray<HTMLElement>('.story__quote .w');
      gsap.fromTo(
        words,
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: '.story__quote', start: 'top 80%', end: 'bottom 45%', scrub: true },
        },
      );
      gsap.utils.toArray<HTMLElement>('.story__stat-num').forEach((el) => {
        const target = Number(el.dataset.value);
        const o = { v: 0 };
        gsap.to(o, {
          v: target,
          duration: 1.8,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          onUpdate: () => (el.textContent = String(Math.round(o.v))),
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="section section--dark story" id="story">
      <div className="container">
        <p className="eyebrow" data-reveal>
          07 — Our story
        </p>
        <p className="story__quote">
          {QUOTE.split(' ').map((w, i) => (
            <span key={i} className="w">
              {w}{' '}
            </span>
          ))}
        </p>
        <div className="story__cols">
          <p data-reveal>
            Ember began as a single grill at a weekend market and a queue that kept getting longer. We kept the menu small so
            we could keep it perfect: four burgers, one fire, and a kitchen that cooks every patty to order.
          </p>
          <p data-reveal>
            Today the grill is bigger but the idea is the same. We source whole ingredients, bake our own bread and build
            each burger in the same order, by hand, so the first bite and the last one taste exactly as they should.
          </p>
        </div>
        <ul className="story__stats">
          {STATS.map((s) => (
            <li key={s.label} data-reveal>
              <span className="story__stat">
                <span className="story__stat-num" data-value={s.value}>
                  {s.value}
                </span>
                {s.suffix}
              </span>
              <span className="story__stat-label">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
