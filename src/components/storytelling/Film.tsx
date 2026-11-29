'use client';

import { useEffect, useRef, useState } from 'react';
import { FILM_SRC } from '@/data/products';

const SCENES = [
  { tc: '00:00:02', title: 'Oak catches.', sub: 'The grill is lit at 10:00 every morning.' },
  { tc: '00:00:09', title: 'Beef meets fire.', sub: 'Ninety seconds a side. No press, no shortcuts.' },
  { tc: '00:00:16', title: 'Cheese drapes.', sub: 'Thirty seconds under the cloche.' },
  { tc: '00:00:23', title: 'Stacked by hand.', sub: 'Bottom to top, the same order every time.' },
];

/**
 * Cinematic film block. When FILM_SRC is set it plays a compressed,
 * muted, lazy-loaded video; otherwise it runs a motion-designed title
 * sequence (no external media required).
 */
export function Film() {
  const frame = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || FILM_SRC) return;
    const id = window.setInterval(() => setScene((s) => (s + 1) % SCENES.length), 3600);
    return () => window.clearInterval(id);
  }, [visible]);

  useEffect(() => {
    const v = frame.current?.querySelector('video');
    if (!v) return;
    if (visible) v.play().catch(() => undefined);
    else v.pause();
  }, [visible]);

  const s = SCENES[scene];
  return (
    <section className="section section--dark film" aria-label="Cinematic food film">
      <div className="container">
        <header className="sec-head sec-head--row">
          <p className="eyebrow" data-reveal>
            08 — The film
          </p>
          <h2 className="sec-title" data-reveal>
            Fire, <em>in motion.</em>
          </h2>
        </header>
        <div ref={frame} className={`film__frame ${visible ? 'is-playing' : ''}`} data-reveal="mask">
          {FILM_SRC ? (
            <video className="film__video" src={FILM_SRC} muted loop playsInline preload="none" />
          ) : (
            <div className="film__seq" aria-live="off">
              <div className="film__embers" aria-hidden>
                {Array.from({ length: 28 }, (_, i) => (
                  <i key={i} style={{ ['--x' as string]: `${(i * 37) % 100}%`, ['--d' as string]: `${(i % 7) * 0.9}s`, ['--s' as string]: `${0.6 + (i % 5) * 0.25}` }} />
                ))}
              </div>
              <div className="film__heat" aria-hidden />
              <div key={scene} className="film__caption">
                <span className="film__tc">{s.tc}</span>
                <p className="film__title">{s.title}</p>
                <p className="film__sub">{s.sub}</p>
              </div>
            </div>
          )}
          <div className="film__bars" aria-hidden>
            <span>EMBER — A short film about fire</span>
            <span className="film__rec">
              <i /> {FILM_SRC ? 'Playing' : `Scene ${scene + 1} / ${SCENES.length}`}
            </span>
          </div>
          <div className="film__grain" aria-hidden />
        </div>
      </div>
    </section>
  );
}
