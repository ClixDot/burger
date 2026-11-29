'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { EVENTS, labelEls, runtime, sceneState } from '@/lib/sceneState';
import { heroProduct } from '@/data/products';
import { useDeviceProfile } from '@/hooks/useDeviceProfile';
import { CollectionGrid } from '@/components/collection/CollectionGrid';
import { Magnetic } from '@/components/ui/Magnetic';

const Scene = dynamic(() => import('@/components/three/Scene'), { ssr: false });

const CHAPTERS = [
  { id: 'hero', label: 'Ignite', at: 0 },
  { id: 'approach', label: 'Approach', at: 0.6 },
  { id: 'explode', label: 'Anatomy', at: 2.4 },
  { id: 'assemble', label: 'Assembly', at: 4.6 },
  { id: 'collection', label: 'Collection', at: 6.2 },
];

function SplitLine({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`split ${className ?? ''}`} aria-label={text}>
      {text.split('').map((ch, i) => (
        <span key={i} className="split__mask" aria-hidden>
          <span className="split__char">{ch === ' ' ? ' ' : ch}</span>
        </span>
      ))}
    </span>
  );
}

export function Experience() {
  const profile = useDeviceProfile();
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(true);

  // Pause the render loop when the pinned experience is off-screen.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: '200px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Pointer parallax (normalised -1..1).
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(section);
      const S = sceneState;
      const wide = () => window.innerWidth > 900;
      // phones: lift the hero burger above the stacked headline
      S.look.y = window.innerWidth <= 820 ? -0.2 : -0.05;

      /* ---------------- Opening sequence (time-based) ---------------- */
      gsap.set(q('.split__char'), { yPercent: 115 });
      gsap.set(q('[data-intro]'), { autoAlpha: 0, y: 24 });

      const intro = gsap.timeline({ paused: true });
      intro
        .to(q('.exp__glow'), { autoAlpha: 1, duration: 2.4, ease: 'power2.inOut' }, 0)
        .to(S, { reveal: 1, duration: 2.4, ease: 'power2.inOut' }, 0.1) // frame 02 — light beam
        .to(S, { emerge: 1, duration: 2.6, ease: 'power3.out' }, 0.5) // frame 03 — emerges
        .to(S, { dolly: 0, duration: 3, ease: 'power3.inOut' }, 0.2) // frame 04 — camera closes in
        .fromTo(q('.exp__word'), { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 2.4, ease: 'power2.out' }, 1.2)
        .to(q('.split__char'), { yPercent: 0, duration: 1.2, stagger: 0.025, ease: 'expo.out' }, 1.8) // frame 07 — typography
        .to(q('[data-intro]'), { autoAlpha: 1, y: 0, duration: 1, stagger: 0.12, ease: 'power3.out' }, 2.2)
        .fromTo(q('.exp__cue'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 2.9); // frame 08 — invite to scroll

      const play = () => {
        runtime.introStarted = true;
        intro.play();
      };
      if (runtime.introStarted) intro.progress(1);
      else window.addEventListener(EVENTS.intro, play, { once: true });

      /* ---------------- Master scroll timeline ---------------- */
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 6.5)}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            runtime.collectionScroll = self.end;
          },
          onUpdate: (self) => {
            const t = self.progress * tl.duration();
            let idx = 0;
            CHAPTERS.forEach((c, i) => {
              if (t >= c.at - 0.05) idx = i;
            });
            q('.exp__chapters li').forEach((li, i) => li.classList.toggle('is-active', i === idx));
            (q('.exp__progress-fill')[0] as HTMLElement | undefined)?.style.setProperty('transform', `scaleY(${self.progress.toFixed(4)})`);
          },
        },
      });

      // SCENE 01 → hero copy leaves
      tl.addLabel('hero', 0)
        .to(q('.exp__hero'), { autoAlpha: 0, y: -80, duration: 0.8, ease: 'power2.in' }, 0)
        .to(q('.exp__cue'), { autoAlpha: 0, duration: 0.3 }, 0)
        .to(q('.exp__word'), { yPercent: -18, autoAlpha: 0.0, duration: 1.6 }, 0)

        // SCENE 02 — camera approach
        .addLabel('approach', 0.6)
        .to(S.cam, { x: 2.2, y: 1.8, z: 5.2, duration: 1.7, ease: 'power2.inOut' }, 'approach')
        .to(S.look, { x: () => (wide() ? -0.85 : 0), y: 0.1, duration: 1.7, ease: 'power2.inOut' }, 'approach')
        .to(S, { scrollRot: Math.PI * 0.8, duration: 1.7, ease: 'power1.inOut' }, 'approach')
        .fromTo(q('.exp__chapters'), { autoAlpha: 0, x: 30 }, { autoAlpha: 1, x: 0, duration: 0.4 }, 'approach+=0.2')
        .fromTo(q('[data-chapter="approach"]'), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 'approach+=0.45')
        .to(q('[data-chapter="approach"]'), { autoAlpha: 0, y: -50, duration: 0.4, ease: 'power2.in' }, 'approach+=1.45')

        // SCENE 03 — exploded ingredients
        .addLabel('explode', 2.4)
        .to(S.cam, { x: 0.2, y: 1.2, z: 10.2, duration: 1.4, ease: 'power2.inOut' }, 'explode')
        .to(S.look, { x: () => (wide() ? -1.25 : 1.1), y: 0.35, duration: 1.4, ease: 'power2.inOut' }, 'explode')
        .to(q('.exp__chapters'), { autoAlpha: 0, x: 30, duration: 0.4 }, 'explode-=0.2')
        .to(S, { explode: 1, duration: 1.6, ease: 'power3.inOut' }, 'explode')
        .to(S, { heroTilt: 0.16, scrollRot: Math.PI * 1.35, duration: 1.6, ease: 'power2.inOut' }, 'explode')
        .to(S, { labels: 1, duration: 0.45 }, 'explode+=1.15')
        .fromTo(q('[data-chapter="explode"]'), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 'explode+=0.9')
        .addLabel('hold', 4.0)
        .to(q('[data-chapter="explode"]'), { autoAlpha: 0, y: -40, duration: 0.4 }, 'hold+=0.45')

        // SCENE 04 — assembly
        .addLabel('assemble', 4.6)
        .to(S, { labels: 0, duration: 0.3 }, 'assemble')
        .to(S, { explode: 0, duration: 1.3, ease: 'power3.inOut' }, 'assemble')
        .to(S, { heroTilt: 0, scrollRot: Math.PI * 2, duration: 1.3, ease: 'power2.inOut' }, 'assemble')
        .to(S.cam, { x: -1.5, y: 0.95, z: 6.2, duration: 1.3, ease: 'power2.inOut' }, 'assemble')
        .to(S.look, { x: 0, y: 0.1, duration: 1.3 }, 'assemble')
        .fromTo(q('[data-chapter="assemble"]'), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 'assemble+=0.6')
        .to(q('[data-chapter="assemble"]'), { autoAlpha: 0, y: -40, duration: 0.35 }, 'assemble+=1.4')

        // SCENE 05 — transformation into the collection composition
        .addLabel('transform', 6.2)
        .to(S.cam, { x: 0, y: 2.2, z: 13, duration: 1.3, ease: 'power2.inOut' }, 'transform')
        .to(S.look, { x: 0, y: 0, z: 0, duration: 1.3, ease: 'power2.inOut' }, 'transform')
        .to(S, { atmos: 0, duration: 1.1 }, 'transform')
        .to(q('.exp__glow'), { autoAlpha: 0.25, duration: 1.1 }, 'transform')
        .to(S, { c0: 1, duration: 1.4, ease: 'power3.inOut' }, 'transform+=0.15')
        .fromTo(q('.coll__head'), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 'transform+=0.5')
        .fromTo(q('.pcard')[0], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 'transform+=0.95')

        // SCENE 06 — four-burger entrance
        .addLabel('entrance', 7.4)
        .to(S, { c1: 1, duration: 1.0, ease: 'power3.out' }, 'entrance')
        .fromTo(q('.pcard')[1], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 'entrance+=0.35')
        .to(S, { c2: 1, duration: 1.0, ease: 'power3.out' }, 'entrance+=0.45')
        .fromTo(q('.pcard')[2], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 'entrance+=0.8')
        .to(S, { c3: 1, duration: 1.0, ease: 'power3.out' }, 'entrance+=0.9')
        .fromTo(q('.pcard')[3], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 'entrance+=1.25')

        // SCENE 07 — final collection holds
        .addLabel('collection', 9.2)
        .to({}, { duration: 0.8 });

      return () => {
        window.removeEventListener(EVENTS.intro, play);
      };
    },
    { scope: section },
  );

  // Refresh once the canvas exists so measured layouts are correct.
  useEffect(() => {
    if (profile) ScrollTrigger.refresh();
  }, [profile]);

  return (
    <section ref={section} className="exp" id="experience" aria-label="The Ember Signature — cinematic introduction">
      {/* Layer 0: atmosphere + giant word */}
      <div className="exp__bg" aria-hidden>
        <div className="exp__glow" />
        <div className="exp__word">
          <span>Ember</span>
          <span>Burger</span>
        </div>
        <div className="exp__sheen" />
        <div className="exp__vignette" />
        <div className="exp__grain" />
      </div>

      {/* Layer 1: product collection (cards sit under the canvas) */}
      <CollectionGrid webgl={profile?.webgl ?? true} />

      {/* Layer 2: the single WebGL canvas */}
      <div className="exp__canvas">
        {profile && profile.webgl && (
          <Scene active={active} quality={profile.quality} particles={profile.particles} dprMax={profile.dprMax} />
        )}
      </div>

      {/* Layer 3: overlay typography */}
      <div className="exp__overlay">
        <div className="exp__hero">
          <h1 className="sr-only">Ember Burger — built over live fire</h1>
          <p className="exp__tagline" aria-hidden>
            <SplitLine text="Built over live fire" />
          </p>
          <p className="exp__eyebrow-hero" data-intro>
            <span className="dot" /> Burger Atelier
          </p>
          <div className="exp__aside">
            <p data-intro>
              Forty-day dry-aged beef, butter-glazed brioche and a grill that never goes cold. Four burgers, made without
              shortcuts.
            </p>
            <div className="exp__ctas" data-intro>
              <Magnetic>
                <a
                  href="#collection"
                  className="btn btn--primary"
                  data-cursor="Explore"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: runtime.collectionScroll, behavior: 'smooth' });
                  }}
                >
                  Explore the collection
                </a>
              </Magnetic>
              <a href="#order" className="btn btn--ghost">
                Order now
              </a>
            </div>
          </div>
        </div>

        <div className="exp__chapter exp__chapter--approach" data-chapter="approach">
          <p className="eyebrow">02 — The approach</p>
          <h2>
            Every layer,
            <br />
            <em>considered.</em>
          </h2>
          <p>Seared at 400°C over oak embers, rested, then stacked in a fixed order so every bite tastes the same.</p>
        </div>

        <div className="exp__chapter exp__chapter--explode" data-chapter="explode">
          <p className="eyebrow">03 — Anatomy</p>
          <h2>
            Eight layers.
            <br />
            <em>Nothing hidden.</em>
          </h2>
        </div>

        <div className="exp__chapter exp__chapter--assemble" data-chapter="assemble">
          <p className="eyebrow">04 — Assembly</p>
          <h2>
            Stacked by hand.
            <br />
            <em>Every single time.</em>
          </h2>
        </div>

        <ul className="exp__labels" aria-hidden>
          {heroProduct.layers.map((l, i) => (
            <li
              key={i}
              className="xlabel"
              data-side={(heroProduct.layers.length - 1 - i) % 2 === 0 ? 'right' : 'left'}
              ref={(el) => {
                labelEls[i] = el;
              }}
            >
              <span className="xlabel__inner">
                <span className="xlabel__line" />
                <span className="xlabel__text">
                  <em>{String(i + 1).padStart(2, '0')}</em>
                  {l.label}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <div className="exp__cue" aria-hidden>
          <span>Scroll to explore</span>
          <span className="exp__cue-line" />
        </div>

        <nav className="exp__chapters" aria-label="Story chapters">
          <div className="exp__progress">
            <div className="exp__progress-fill" />
          </div>
          <ol>
            {CHAPTERS.map((c, i) => (
              <li key={c.id} className={i === 0 ? 'is-active' : ''}>
                <span>{String(i + 1).padStart(2, '0')}</span> {c.label}
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
