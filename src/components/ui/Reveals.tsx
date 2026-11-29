'use client';

import { useGSAP, gsap, ScrollTrigger } from '@/lib/gsap';

/** Scroll reveals for every [data-reveal] element outside the pinned hero. */
export function Reveals() {
  useGSAP(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const up = gsap.utils.toArray<HTMLElement>('[data-reveal]:not([data-reveal="mask"])');
    const masks = gsap.utils.toArray<HTMLElement>('[data-reveal="mask"]');
    if (reduce) return;

    gsap.set(up, { autoAlpha: 0, y: 46 });
    ScrollTrigger.batch(up, {
      start: 'top 88%',
      once: true,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', overwrite: true }),
    });

    masks.forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(18% 8% 18% 8% round 28px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 28px)',
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 35%', scrub: true },
        },
      );
    });

    // subtle parallax for footer wordmark
    gsap.fromTo('.footer__word', { yPercent: 30 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });
  return null;
}
