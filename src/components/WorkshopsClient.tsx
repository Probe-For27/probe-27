'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  WORKSHOPS,
  COORDINATORS,
  COMBOS,
  WIMG,
  CO_LOGO,
  VENUE_MAP_URLS,
  REGISTRATIONS_OPEN,
  REGISTRATION_CLOSED_LABEL,
  sumOf,
  type WorkshopItem,
} from '@/lib/probe-data';
import { KonfhubWidgetModal } from '@/components/KonfhubWidgetModal';
import { VenueMapModal, type VenueMapTarget } from '@/components/VenueMapModal';

function trimLogo(img: HTMLImageElement) {
  if (img.dataset.t) return;
  img.dataset.t = '1';
  try {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const W = (c.width = img.naturalWidth);
    const H = (c.height = img.naturalHeight);
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, W, H).data;
    let l = W, r = -1, t = H, b = -1;
    for (let y = 0; y < H; y++) {
      for (let i = 0; i < W; i++) {
        if (d[(y * W + i) * 4 + 3] > 20) {
          if (i < l) l = i;
          if (i > r) r = i;
          if (y < t) t = y;
          if (y > b) b = y;
        }
      }
    }
    if (r < l) return;
    const o = document.createElement('canvas');
    o.width = r - l + 1;
    o.height = b - t + 1;
    o.getContext('2d')?.drawImage(c, l, t, o.width, o.height, 0, 0, o.width, o.height);
    img.src = o.toDataURL();
  } catch {
    // ignore
  }
}

export function WorkshopsClient() {
  const { data: session } = useSession();
  const [tab, setTab] = useState<'workshops' | 'combos'>('workshops');
  const [widgetModal, setWidgetModal] = useState<{ title: string; html: string } | null>(null);
  const [mapModal, setMapModal] = useState<VenueMapTarget | null>(null);

  const renderCard = (w: WorkshopItem, i: number) => {
    const coName = w.partner || '';
    const mapUrl = w.mapUrl || VENUE_MAP_URLS[w.venue] || '';

    return (
      <article key={w.name} className="card wk wc rv" style={{ '--d': `${(i % 3) * 0.08}s` } as React.CSSProperties}>
        <div className="wk-img">
          <img src={w.image} alt={`${w.name} workshop`} loading="lazy" />
          {coName ? (
            <span className={`wk-by co${CO_LOGO[coName] ? ' lg' : ''}`}>
              {CO_LOGO[coName] ? (
                <img
                  data-co={coName}
                  src={CO_LOGO[coName]}
                  alt={`Conducted by ${coName}`}
                  onLoad={(ev) => trimLogo(ev.currentTarget)}
                />
              ) : (
                `Conducted by ${coName}`
              )}
            </span>
          ) : w.tag ? (
            <span className="wk-by st">{w.tag}</span>
          ) : null}
        </div>
        <div className="wk-body">
          <h3>{w.name}</h3>
          <p className="wc-desc">{w.about || w.summary}</p>
          <div className="wc-tiles">
            <div className="wc-tile">
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                Date
              </span>
              <b>{w.date}</b>
            </div>
            <div className="wc-tile">
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                Time
              </span>
              <b>{w.time || 'TBA'}</b>
            </div>
            {mapUrl ? (
              <button
                type="button"
                className="wc-tile wc-tile-btn"
                aria-label={`View map for ${w.venue}`}
                onClick={() => setMapModal({ title: w.name, venue: w.venue, url: mapUrl })}
              >
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  Venue
                </span>
                <b>{w.venue || 'TBA'}</b>
                <small className="wc-tile-hint">View map ↗</small>
              </button>
            ) : (
              <div className="wc-tile">
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  Venue
                </span>
                <b>{w.venue || 'TBA'}</b>
              </div>
            )}
            <div className="wc-tile">
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="12" rx="2" />
                  <path d="M8 20h8M12 16v4" />
                </svg>
                Mode
              </span>
              <b>{w.mode || 'Offline'}</b>
            </div>
          </div>
          <div className="wc-foot">
            <div className="wc-row">
              <div className="wc-price">
                <b>₹{w.price}/-</b>
              </div>
              {!REGISTRATIONS_OPEN ? (
                <button type="button" className="btn sm off" disabled aria-disabled="true">
                  {REGISTRATION_CLOSED_LABEL}
                </button>
              ) : w.widget ? (
                <button
                  type="button"
                  className="btn sm"
                  aria-label={`Register for ${w.name}`}
                  onClick={() => setWidgetModal({ title: w.name, html: w.widget! })}
                >
                  Register
                </button>
              ) : (
                <Link className="btn sm" href={`/?event=${encodeURIComponent(w.name)}#register`} aria-label={`Register for ${w.name}`}>
                  Register
                </Link>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <>
      <h1 className="sr">Workshops</h1>
      <section className="pg" style={{ background: 'var(--ink)' }}>
        <div className="wrap">
          <h2 className="rv">Workshops</h2>
          <p className="sub rv">
            {WORKSHOPS.length} hands-on workshops designed to build real-world skills.
            <br /> Active participants win rewards worth 1L+ and company goodies.
          </p>

          <nav className="wk-tabs" aria-label="Workshop sections">
            <a href="#workshops" className={tab === 'workshops' ? 'on' : ''} onClick={() => setTab('workshops')}>
              Workshops<span>{WORKSHOPS.length}</span>
            </a>
            <a href="#combos" className={tab === 'combos' ? 'on' : ''} onClick={() => setTab('combos')}>
              Combos<span>{COMBOS.length}</span>
            </a>
          </nav>

          <div className="grid" data-list="work">
            <h3 className="wk-h" id="workshops">
              Workshops
            </h3>
            {WORKSHOPS.map(renderCard)}
          </div>

          <div className="combo-sec" id="combos">
            <h3 className="rv">Workshop combos</h3>
            <p className="sub rv">
              Take more than one workshop and pay less. The registration form applies the best price automatically. Workshops that overlap in the schedule can’t be taken together, and every combo below is clash-free.
            </p>
            <div className="grid cmb-grid">
              {COMBOS.map((c, i) => {
                const full = sumOf(c.pick);
                const best = c.pick.length === 3;
                return (
                  <article key={c.name} className={`card cmb rv${best ? ' best' : ''}`} style={{ '--d': `${(i % 4) * 0.08}s` } as React.CSSProperties}>
                    <h3>
                      {c.name}
                      {best && <em className="cmb-flag">Best value</em>}
                    </h3>
                    <ul className="combo-w">
                      {c.pick.map((p) => (
                        <li key={p} data-w={p}>
                          <img src={WIMG[p] || ''} alt="" loading="lazy" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="cmb-p">
                      <b>₹{c.price}</b>
                      <s>₹{full}</s>
                      <span className="cmb-save">Save ₹{full - c.price}</span>
                    </div>
                    {!REGISTRATIONS_OPEN ? (
                      <button type="button" className="btn sm off" disabled aria-disabled="true">
                        {REGISTRATION_CLOSED_LABEL}
                      </button>
                    ) : c.widget ? (
                      <button
                        type="button"
                        className="btn sm"
                        aria-label={`Register for the ${c.name} combo`}
                        onClick={() => setWidgetModal({ title: `${c.name} combo`, html: c.widget! })}
                      >
                        Register for combo
                      </button>
                    ) : (
                      <Link className="btn sm" href={`/?combo=${encodeURIComponent(c.name)}#register`} aria-label={`Register for the ${c.name} combo`}>
                        Register for combo
                      </Link>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          <div className="coord rv">
            <div>
              <h3>Workshop coordinators</h3>
              <ul>
                {COORDINATORS.work.map(([name, disp, tel]) => (
                  <li key={tel}>
                    <a href={`tel:${tel}`}>
                      {name} <span>{disp}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <KonfhubWidgetModal
        target={
          widgetModal
            ? {
                title: widgetModal.title,
                html: widgetModal.html,
                prefill: {
                  name: session?.user?.name,
                  email: session?.user?.email,
                },
              }
            : null
        }
        onClose={() => setWidgetModal(null)}
      />
      <VenueMapModal target={mapModal} onClose={() => setMapModal(null)} />
    </>
  );
}
