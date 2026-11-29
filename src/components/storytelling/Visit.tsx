'use client';

import { useState, type FormEvent } from 'react';
import { site } from '@/data/site';

export function Visit() {
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') || '').trim();
    const email = String(f.get('email') || '').trim();
    const message = String(f.get('message') || '').trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || message.length < 5) {
      setError('Please add your name, a valid email and a short message.');
      return;
    }
    setError('');
    const topic = String(f.get('topic'));
    const body = `${message}\n\n— ${name} (${email})`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${topic} — ${name}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <section className="section section--cream visit" id="visit">
      <div className="container visit__wrap">
        <div className="visit__info">
          <p className="eyebrow" data-reveal>
            11 — Visit
          </p>
          <h2 className="sec-title" data-reveal>
            Come find <em>the fire.</em>
          </h2>
          <div className="visit__cols">
            <div data-reveal>
              <h3>Address</h3>
              <address>
                {site.address.map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </address>
              <a className="link-arrow" href={site.mapsQuery} target="_blank" rel="noreferrer">
                Get directions
              </a>
            </div>
            <div data-reveal>
              <h3>Hours</h3>
              <dl className="hours">
                {site.hours.map((h) => (
                  <div key={h.days}>
                    <dt>{h.days}</dt>
                    <dd>{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div data-reveal>
              <h3>Contact</h3>
              <a className="visit__big" href={site.phoneHref}>
                {site.phone}
              </a>
              <a className="visit__big" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </div>
          </div>
          {site.detailsArePlaceholders && <p className="visit__note">Address, hours and contact details are placeholders.</p>}
        </div>

        <div className="visit__side">
          <div className="map" data-reveal="mask" aria-hidden>
            <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
              <rect width="400" height="300" fill="#14110f" />
              <path d="M-10 210 C80 190 140 240 230 200 S360 150 420 170" stroke="#1b2328" strokeWidth="26" fill="none" />
              {[40, 100, 160, 220, 280, 340].map((x) => (
                <line key={x} x1={x} y1="0" x2={x - 30} y2="300" stroke="#221d19" strokeWidth="7" />
              ))}
              {[50, 120, 260].map((y) => (
                <line key={y} x1="0" y1={y} x2="400" y2={y + 20} stroke="#221d19" strokeWidth="9" />
              ))}
              <path d="M0 140 L400 110" stroke="#3a2a20" strokeWidth="14" />
              <rect x="250" y="40" width="70" height="50" rx="4" fill="#18201a" />
            </svg>
            <span className="map__pin">
              <i />
              Ember
            </span>
          </div>

          <form className="form" onSubmit={onSubmit} noValidate data-reveal>
            <h3>Events, catering & questions</h3>
            <div className="form__row">
              <label>
                <span>Name</span>
                <input name="name" autoComplete="name" required />
              </label>
              <label>
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" required />
              </label>
            </div>
            <label>
              <span>Topic</span>
              <select name="topic" defaultValue="General question">
                <option>General question</option>
                <option>Private event</option>
                <option>Catering</option>
                <option>Press</option>
              </select>
            </label>
            <label>
              <span>Message</span>
              <textarea name="message" rows={4} required />
            </label>
            {error && (
              <p className="form__error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="btn btn--dark">
              {sent ? 'Opened in your email app' : 'Send message'}
            </button>
            <p className="drawer__fine">Opens your email app with the message ready to send.</p>
          </form>
        </div>
      </div>
    </section>
  );
}
