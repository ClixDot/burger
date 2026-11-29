const ITEMS = [
  {
    key: 'beef',
    name: 'Dry-aged beef',
    origin: 'Grass-fed chuck & brisket',
    text: 'Aged forty days on the bone, ground every morning and pressed by hand. Seared hard over oak embers for a deep crust.',
  },
  {
    key: 'brioche',
    name: 'Butter brioche',
    origin: 'Baked daily',
    text: 'Enriched with butter and egg, glazed before baking and toasted to order so it holds up to the very last bite.',
  },
  {
    key: 'cheese',
    name: 'Aged cheddar',
    origin: 'Twenty-four months',
    text: 'Sharp, nutty and melted under a cloche for exactly thirty seconds — long enough to drape, never to split.',
  },
  {
    key: 'tomato',
    name: 'Heirloom tomato',
    origin: 'In season only',
    text: 'Sliced thick and seasoned with flaky salt. When they are not at their best, they are not on the burger.',
  },
  {
    key: 'lettuce',
    name: 'Butter lettuce',
    origin: 'Picked whole-head',
    text: 'Soft, sweet leaves that add crunch without the watery bite. Washed in ice water, dried by hand.',
  },
  {
    key: 'pickle',
    name: 'House pickles',
    origin: 'Brined for ten days',
    text: 'Cucumbers, dill, garlic and mustard seed. Sharp enough to cut through the richness of every layer.',
  },
];

function Icon({ k }: { k: string }) {
  switch (k) {
    case 'beef':
      return (
        <svg viewBox="0 0 80 80" aria-hidden>
          <ellipse cx="40" cy="44" rx="30" ry="12" fill="#3b1e10" />
          <ellipse cx="40" cy="40" rx="30" ry="12" fill="#5a2e17" />
          {[22, 34, 46, 58].map((x, i) => <circle key={i} cx={x} cy={38 + (i % 2) * 4} r="1.8" fill="#2a140a" />)}
        </svg>
      );
    case 'brioche':
      return (
        <svg viewBox="0 0 80 80" aria-hidden>
          <path d="M12 52 C12 18 68 18 68 52 Z" fill="#b8682a" />
          <path d="M20 46 C24 30 56 30 60 46" fill="none" stroke="#e3a85c" strokeWidth="3" opacity=".6" />
          {[26, 34, 42, 50, 56].map((x, i) => <ellipse key={i} cx={x} cy={34 + (i % 2) * 5} rx="2.4" ry="1.1" fill="#f4e7c6" />)}
          <rect x="12" y="52" width="56" height="5" rx="2.5" fill="#f1dfb8" />
        </svg>
      );
    case 'cheese':
      return (
        <svg viewBox="0 0 80 80" aria-hidden>
          <path d="M14 30 H66 V44 l-6 0 q-3 12 -6 0 h-16 q-3 16 -7 0 h-10 q-3 9 -6 0 h-1 Z" fill="#f0a31c" />
          <circle cx="30" cy="36" r="2.5" fill="#d98a10" />
          <circle cx="50" cy="35" r="1.8" fill="#d98a10" />
        </svg>
      );
    case 'tomato':
      return (
        <svg viewBox="0 0 80 80" aria-hidden>
          <circle cx="40" cy="40" r="26" fill="#b5180e" />
          <circle cx="40" cy="40" r="22" fill="#d8382a" />
          {[0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2;
            return <ellipse key={i} cx={40 + Math.cos(a) * 11} cy={40 + Math.sin(a) * 11} rx="6" ry="4" transform={`rotate(${(a * 180) / Math.PI} ${40 + Math.cos(a) * 11} ${40 + Math.sin(a) * 11})`} fill="#f39272" />;
          })}
          <circle cx="40" cy="40" r="4" fill="#f5a088" />
        </svg>
      );
    case 'lettuce':
      return (
        <svg viewBox="0 0 80 80" aria-hidden>
          <path d="M40 66 C14 60 8 34 22 18 C28 28 34 22 40 12 C46 22 52 28 58 18 C72 34 66 60 40 66 Z" fill="#6fa83a" />
          <path d="M40 64 V22 M40 44 L28 32 M40 50 L52 36" stroke="#d9e79a" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 80" aria-hidden>
          <circle cx="40" cy="40" r="24" fill="#2e4512" />
          <circle cx="40" cy="40" r="20" fill="#97a64a" />
          {Array.from({ length: 9 }, (_, i) => {
            const a = (i / 9) * Math.PI * 2;
            return <ellipse key={i} cx={40 + Math.cos(a) * 10} cy={40 + Math.sin(a) * 10} rx="2.6" ry="1.5" fill="#ebebbe" />;
          })}
        </svg>
      );
  }
}

export function Ingredients() {
  return (
    <section className="section section--cream ingr" id="ingredients">
      <div className="container">
        <header className="sec-head">
          <p className="eyebrow" data-reveal>
            06 — Fresh ingredients
          </p>
          <h2 className="sec-title" data-reveal>
            Sourced like <em>it matters.</em>
          </h2>
          <p className="sec-lede" data-reveal>
            Six ingredients do most of the work. We buy them whole, prepare them in-house and never hold them longer than a
            day.
          </p>
        </header>
        <ol className="ingr__grid">
          {ITEMS.map((it, i) => (
            <li key={it.key} className="ingr__item" data-reveal>
              <div className="ingr__icon">
                <Icon k={it.key} />
              </div>
              <span className="ingr__num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{it.name}</h3>
              <p className="ingr__origin">{it.origin}</p>
              <p>{it.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
