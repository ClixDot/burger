import { site } from '@/data/site';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <p className="footer__claim">
            One fire. Four burgers.
            <br />
            <em>No shortcuts.</em>
          </p>
          <div className="footer__cols">
            <div>
              <h4>Explore</h4>
              <a href="#ingredients">Ingredients</a>
              <a href="#story">Story</a>
              <a href="#bestsellers">Best sellers</a>
              <a href="#order">Order</a>
            </div>
            <div>
              <h4>Visit</h4>
              {site.address.slice(1).map((l) => (
                <span key={l}>{l}</span>
              ))}
              <a href={site.phoneHref}>{site.phone}</a>
            </div>
            <div>
              <h4>Follow</h4>
              <a href={site.instagram} target="_blank" rel="noreferrer">
                Instagram
              </a>
              <a href={`mailto:${site.email}`}>Email</a>
            </div>
          </div>
        </div>
        <div className="footer__word" aria-hidden>
          Ember
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <span>Prices and contact details are placeholders until confirmed.</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
