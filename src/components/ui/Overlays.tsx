'use client';

import { useEffect, useRef, useState } from 'react';
import { products, formatPrice, PRICES_ARE_PLACEHOLDERS } from '@/data/products';
import { site } from '@/data/site';
import { useStore } from '@/lib/store';
import { BurgerAnatomy } from '@/components/products/BurgerAnatomy';

function useEscape(active: boolean, fn: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && fn();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, fn]);
}

function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    html.style.setProperty('--scrollbar-gap', `${gap}px`);
    html.classList.add('is-locked');
    return () => html.classList.remove('is-locked');
  }, [active]);
}

export function buildOrderMailto(
  lines: { id: string; qty: number }[],
  fulfilment: string,
  slot: string,
  subtotal: number,
) {
  const body = [
    'Hello Ember,',
    '',
    'I would like to place the following order:',
    '',
    ...lines.map((l) => {
      const p = products.find((x) => x.id === l.id)!;
      return `${l.qty} × ${p.name} — ${formatPrice(p.price * l.qty)}`;
    }),
    '',
    `Subtotal: ${formatPrice(subtotal)}`,
    `Fulfilment: ${fulfilment === 'pickup' ? 'Pickup' : 'Delivery'} · ${slot}`,
    '',
    'Name:',
    'Phone:',
    fulfilment === 'delivery' ? 'Delivery address:' : '',
  ].join('\n');
  return `mailto:${site.email}?subject=${encodeURIComponent('Order request')}&body=${encodeURIComponent(body)}`;
}

/* ------------------------------------------------------------------ */

export function CartDrawer() {
  const { lines, subtotal, setQty, remove, cartOpen, setCartOpen, fulfilment, setFulfilment, slot, count } = useStore();
  const close = () => setCartOpen(false);
  useEscape(cartOpen, close);
  useScrollLock(cartOpen);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (cartOpen) panel.current?.focus();
  }, [cartOpen]);

  return (
    <div className={`drawer ${cartOpen ? 'is-open' : ''}`} aria-hidden={!cartOpen}>
      <button type="button" className="drawer__scrim" aria-label="Close order" onClick={close} tabIndex={-1} />
      <div ref={panel} className="drawer__panel" role="dialog" aria-modal="true" aria-label="Your order" tabIndex={-1}>
        <header className="drawer__head">
          <h2>
            Your order <sup>{count}</sup>
          </h2>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close">
            ✕
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="drawer__empty">
            <p className="drawer__empty-title">Nothing on the grill yet.</p>
            <p>Pick a burger from the collection to start your order.</p>
          </div>
        ) : (
          <ul className="drawer__lines">
            {lines.map((l) => {
              const p = products.find((x) => x.id === l.id)!;
              return (
                <li key={l.id} className="cline">
                  <div className="cline__art">
                    <BurgerAnatomy product={p} />
                  </div>
                  <div className="cline__info">
                    <p className="cline__name">{p.name}</p>
                    <p className="cline__cat">{p.category}</p>
                    <div className="qty">
                      <button type="button" onClick={() => setQty(l.id, l.qty - 1)} aria-label={`Remove one ${p.name}`}>
                        −
                      </button>
                      <span aria-live="polite">{l.qty}</span>
                      <button type="button" onClick={() => setQty(l.id, l.qty + 1)} aria-label={`Add one ${p.name}`}>
                        +
                      </button>
                    </div>
                  </div>
                  <div className="cline__right">
                    <span className="price">{formatPrice(p.price * l.qty)}</span>
                    <button type="button" className="link-btn" onClick={() => remove(l.id)}>
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <footer className="drawer__foot">
          <div className="seg" role="radiogroup" aria-label="Fulfilment">
            {(['pickup', 'delivery'] as const).map((f) => (
              <button key={f} type="button" role="radio" aria-checked={fulfilment === f} className={fulfilment === f ? 'is-on' : ''} onClick={() => setFulfilment(f)}>
                {f === 'pickup' ? 'Pickup' : 'Delivery'}
              </button>
            ))}
          </div>
          <div className="drawer__row">
            <span>Subtotal</span>
            <span className="price">{formatPrice(subtotal)}</span>
          </div>
          <p className="drawer__note">
            {fulfilment === 'pickup' ? 'Pickup' : 'Delivery'} · {slot}
            {PRICES_ARE_PLACEHOLDERS && ' · Placeholder prices, final total confirmed by the kitchen.'}
          </p>
          <a
            className={`btn btn--primary btn--block ${lines.length === 0 ? 'is-disabled' : ''}`}
            href={lines.length ? buildOrderMailto(lines, fulfilment, slot, subtotal) : undefined}
            aria-disabled={lines.length === 0}
            onClick={(e) => {
              if (!lines.length) e.preventDefault();
            }}
          >
            Send order request
          </a>
          <p className="drawer__fine">Opens your email app with the order pre-filled. Online payment is not connected yet.</p>
        </footer>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function ProductModal() {
  const { detail, closeDetail, add, setCartOpen } = useStore();
  const [qty, setQty] = useState(1);
  const [shown, setShown] = useState(detail);
  useEscape(!!detail, closeDetail);
  useScrollLock(!!detail);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (detail) {
      setShown(detail);
      setQty(1);
      requestAnimationFrame(() => panel.current?.focus());
    }
  }, [detail]);

  const p = shown;
  return (
    <div className={`modal ${detail ? 'is-open' : ''}`} aria-hidden={!detail}>
      <button type="button" className="modal__scrim" aria-label="Close details" onClick={closeDetail} tabIndex={-1} />
      {p && (
        <div ref={panel} className="modal__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1} style={{ ['--accent' as string]: p.accent }}>
          <button type="button" className="icon-btn modal__close" onClick={closeDetail} aria-label="Close">
            ✕
          </button>
          <div className="modal__art">
            <span className="modal__index">{p.index}</span>
            <BurgerAnatomy product={p} exploded className="anat--live" />
            <p className="modal__hint">Cross-section · bottom to top</p>
          </div>
          <div className="modal__body">
            <p className="eyebrow">
              {p.category}
              {p.bestseller && <span className="badge">Bestseller</span>}
            </p>
            <h2 id="modal-title" className="modal__title">
              {p.name}
            </h2>
            <p className="modal__desc">{p.description}</p>
            <h3 className="modal__h">Ingredients</h3>
            <ul className="chips">
              {p.ingredients.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <h3 className="modal__h">Allergens</h3>
            <p className="modal__allergens">{p.allergens.join(' · ')}</p>
            <div className="modal__buy">
              <div className="qty qty--lg">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                  −
                </button>
                <span aria-live="polite">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity">
                  +
                </button>
              </div>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  add(p.id, qty);
                  closeDetail();
                  window.setTimeout(() => setCartOpen(true), 250);
                }}
              >
                Add {qty} · {formatPrice(p.price * qty)}
              </button>
            </div>
            {PRICES_ARE_PLACEHOLDERS && <p className="drawer__fine">Placeholder price — to be confirmed.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
