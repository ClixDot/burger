'use client';

import { products, formatPrice } from '@/data/products';
import { useStore } from '@/lib/store';
import { BurgerAnatomy } from './BurgerAnatomy';
import { AddButton } from '@/components/ui/AddButton';

export function BestSellers() {
  const { openDetail } = useStore();
  const ranked = [...products].sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
  return (
    <section className="section section--cream best" id="bestsellers">
      <div className="container">
        <header className="sec-head sec-head--row">
          <div>
            <p className="eyebrow" data-reveal>
              09 — Best sellers
            </p>
            <h2 className="sec-title" data-reveal>
              What the <em>regulars</em> order.
            </h2>
          </div>
          <p className="sec-lede" data-reveal>
            Hover a burger to see how it is built. Every cross-section is drawn from the same recipe data as the 3D models
            above.
          </p>
        </header>
        <ol className="best__list">
          {ranked.map((p, i) => (
            <li key={p.id} className="best__row" data-reveal style={{ ['--accent' as string]: p.accent }}>
              <span className="best__rank">{String(i + 1).padStart(2, '0')}</span>
              <button type="button" className="best__art" onClick={() => openDetail(p.id)} aria-label={`View ${p.name}`} data-cursor="View">
                <BurgerAnatomy product={p} />
              </button>
              <div className="best__info">
                <p className="best__cat">
                  {p.category}
                  {p.bestseller && <span className="badge badge--dark">Bestseller</span>}
                </p>
                <h3>{p.name}</h3>
                <p className="best__desc">{p.short}</p>
              </div>
              <div className="best__buy">
                <span className="price">{formatPrice(p.price)}</span>
                <AddButton id={p.id} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
