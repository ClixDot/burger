'use client';

import { products, formatPrice, PRICES_ARE_PLACEHOLDERS } from '@/data/products';
import { sceneState, slotEls } from '@/lib/sceneState';
import { useStore } from '@/lib/store';
import { BurgerAnatomy } from '@/components/products/BurgerAnatomy';
import { AddButton } from '@/components/ui/AddButton';

/** Product cards whose empty "slots" receive the four 3D burgers. */
export function CollectionGrid({ webgl }: { webgl: boolean }) {
  const { openDetail } = useStore();
  return (
    <div className="coll" id="collection">
      <header className="coll__head">
        <p className="eyebrow">05 — The collection</p>
        <h2 className="coll__title">
          Four burgers. <em>No filler.</em>
        </h2>
        {PRICES_ARE_PLACEHOLDERS && <p className="coll__note">Placeholder prices — to be confirmed</p>}
      </header>
      <div className="coll__grid">
        {products.map((p, i) => (
          <article
            key={p.id}
            className="pcard"
            style={{ ['--accent' as string]: p.accent }}
            onPointerEnter={() => (sceneState.hovered = i)}
            onPointerLeave={() => (sceneState.hovered = -1)}
          >
            <div className="pcard__meta">
              <span className="pcard__index">{p.index}</span>
              <span className="pcard__cat">{p.category}</span>
              {p.bestseller && <span className="badge">Bestseller</span>}
            </div>
            <div
              className="pcard__slot"
              ref={(el) => {
                slotEls[i] = el;
              }}
            >
              <span className="pcard__plate" aria-hidden />
              {!webgl && <BurgerAnatomy product={p} />}
            </div>
            <div className="pcard__body">
              <h3 className="pcard__name">{p.name}</h3>
              <p className="pcard__short">{p.short}</p>
              <div className="pcard__foot">
                <span className="price">{formatPrice(p.price)}</span>
                <div className="pcard__actions">
                  <button type="button" className="link-btn" onClick={() => openDetail(p.id)} data-cursor="View">
                    Details
                  </button>
                  <AddButton id={p.id} compact />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
