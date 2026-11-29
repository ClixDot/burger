'use client';

import { formatPrice } from '@/data/products';
import { runtime } from '@/lib/sceneState';
import { useStore } from '@/lib/store';
import { Magnetic } from '@/components/ui/Magnetic';

const SLOTS = ['ASAP', '12:30', '13:00', '18:30', '19:15', '20:00'];

export function OrderExperience() {
  const { count, subtotal, fulfilment, setFulfilment, slot, setSlot, setCartOpen } = useStore();

  return (
    <section className="section section--beige order" id="order">
      <div className="container order__wrap">
        <div className="order__intro">
          <p className="eyebrow" data-reveal>
            10 — Order
          </p>
          <h2 className="sec-title" data-reveal>
            Hot from the grill, <em>on your time.</em>
          </h2>
          <p className="sec-lede" data-reveal>
            Build your order, choose pickup or delivery and a time. We confirm every request personally before we fire the
            grill.
          </p>
        </div>

        <div className="order__panel" data-reveal>
          <ol className="order__steps">
            <li className={count > 0 ? 'is-done' : ''}>
              <span className="order__step-n">01</span>
              <div>
                <h3>Choose your burgers</h3>
                <p>{count > 0 ? `${count} item${count > 1 ? 's' : ''} in your order` : 'Nothing selected yet'}</p>
              </div>
              <button
                type="button"
                className="link-btn"
                onClick={() => window.scrollTo({ top: runtime.collectionScroll, behavior: 'smooth' })}
              >
                {count > 0 ? 'Add more' : 'Browse'}
              </button>
            </li>
            <li className="is-done">
              <span className="order__step-n">02</span>
              <div>
                <h3>Pickup or delivery</h3>
                <div className="seg seg--light" role="radiogroup" aria-label="Fulfilment">
                  {(['pickup', 'delivery'] as const).map((f) => (
                    <button key={f} type="button" role="radio" aria-checked={fulfilment === f} className={fulfilment === f ? 'is-on' : ''} onClick={() => setFulfilment(f)}>
                      {f === 'pickup' ? 'Pickup' : 'Delivery'}
                    </button>
                  ))}
                </div>
              </div>
            </li>
            <li className="is-done">
              <span className="order__step-n">03</span>
              <div>
                <h3>Pick a time</h3>
                <div className="pills" role="radiogroup" aria-label="Time slot">
                  {SLOTS.map((s) => (
                    <button key={s} type="button" role="radio" aria-checked={slot === s} className={slot === s ? 'is-on' : ''} onClick={() => setSlot(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </li>
          </ol>
          <div className="order__summary">
            <div>
              <p className="order__sum-label">Subtotal</p>
              <p className="order__sum-value">{formatPrice(subtotal)}</p>
            </div>
            <Magnetic>
              <button
                type="button"
                className="btn btn--primary"
                data-cursor="Review"
                onClick={() => (count > 0 ? setCartOpen(true) : window.scrollTo({ top: runtime.collectionScroll, behavior: 'smooth' }))}
              >
                {count > 0 ? 'Review order' : 'Choose a burger'}
              </button>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
