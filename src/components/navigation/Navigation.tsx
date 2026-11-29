'use client';

import { useEffect, useRef, useState } from 'react';
import { runtime } from '@/lib/sceneState';
import { useStore } from '@/lib/store';

const LINKS = [
  { href: '#collection', label: 'Collection' },
  { href: '#ingredients', label: 'Ingredients' },
  { href: '#story', label: 'Story' },
  { href: '#visit', label: 'Visit' },
];

function go(href: string) {
  if (href === '#collection') {
    window.scrollTo({ top: runtime.collectionScroll, behavior: 'smooth' });
    return;
  }
  document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
}

export function Navigation() {
  const { count, setCartOpen, lastAdded } = useStore();
  const [menu, setMenu] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [pulse, setPulse] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      if (y > lastY.current + 4 && y > 400) setHidden(true);
      else if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!lastAdded) return;
    setPulse(true);
    setHidden(false);
    const t = window.setTimeout(() => setPulse(false), 700);
    return () => window.clearTimeout(t);
  }, [lastAdded]);

  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', menu);
  }, [menu]);

  return (
    <>
      <header className={`nav ${hidden && !menu ? 'is-hidden' : ''} ${solid ? 'is-solid' : ''}`}>
        <a
          href="#top"
          className="nav__logo"
          aria-label="Ember — back to top"
          onClick={(e) => {
            e.preventDefault();
            setMenu(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span className="nav__mark">Ember</span>
          <span className="nav__sub">Burger Atelier</span>
        </a>
        <nav className="nav__links" aria-label="Primary">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="nav__link"
              onClick={(e) => {
                e.preventDefault();
                go(l.href);
              }}
            >
              <span data-text={l.label}>{l.label}</span>
            </a>
          ))}
        </nav>
        <div className="nav__right">
          <button
            type="button"
            className={`nav__cart ${pulse ? 'is-pulse' : ''}`}
            onClick={() => setCartOpen(true)}
            aria-label={`Open order, ${count} items`}
            data-cursor="Order"
          >
            Order <span className="nav__count">{count}</span>
          </button>
          <button
            type="button"
            className={`nav__burger ${menu ? 'is-open' : ''}`}
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>
      <div className={`menu ${menu ? 'is-open' : ''}`} aria-hidden={!menu}>
        <ol>
          {LINKS.map((l, i) => (
            <li key={l.href} style={{ transitionDelay: menu ? `${0.1 + i * 0.06}s` : '0s' }}>
              <a
                href={l.href}
                tabIndex={menu ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  setMenu(false);
                  window.setTimeout(() => go(l.href), 350);
                }}
              >
                <span>{String(i + 1).padStart(2, '0')}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ol>
        <p className="menu__foot">Open daily · 12:00 – 23:00</p>
      </div>
    </>
  );
}
