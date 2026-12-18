'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  EVENTS_DATA,
  COORDINATORS,
  COMBOS,
  WIMG,
  WINFO,
  CO_LOGO,
  MODE,
  isCo,
  priceOf,
  sumOf,
} from '@/lib/probe-data';

const LOW = 0.1;

function SeatMeter({ seat }: { seat?: { n: number; cap: number } }) {
  if (!seat) {
    return (
      <div className="seats wait" aria-live="polite">
        <div className="seats-t">
          <span>Checking seats…</span>
        </div>
        <div className="seats-bar">
          <i />
        </div>
      </div>
    );
  }
  const left = Math.max(0, seat.cap - seat.n);
  const full = left === 0;
  const low = left > 0 && left <= Math.max(5, Math.ceil(seat.cap * LOW));
  const p = Math.min(1, seat.n / seat.cap);
  return (
    <div className={`seats${full ? ' full' : low ? ' low' : ''}`} aria-live="polite">
      <div className="seats-t">
        <span>{`${seat.n} / ${seat.cap} registered`}</span>
        <b className="seats-s">{full ? 'Full' : low ? `${left} left` : 'Open'}</b>
      </div>
      <div className="seats-bar">
        <i style={{ '--p': p } as React.CSSProperties} />
      </div>
    </div>
  );
}

function ComboSeatMeter({ pick, counts }: { pick: string[]; counts: Record<string, { n: number; cap: number }> | null }) {
  if (!counts) {
    return (
      <div className="seats wait" aria-live="polite">
        <div className="seats-t">
          <span>Checking seats…</span>
        </div>
        <div className="seats-bar">
          <i />
        </div>
      </div>
    );
  }
  const list = pick.map((n) => {
    const raw = counts[n];
    if (!raw) return null;
    const left = Math.max(0, raw.cap - raw.n);
    return {
      n,
      left,
      p: Math.min(1, raw.n / raw.cap),
      full: left === 0,
      low: left > 0 && left <= Math.max(5, Math.ceil(raw.cap * LOW)),
    };
  });
  if (list.some((x) => !x)) return null;
  const valid = list as NonNullable<(typeof list)[number]>[];
  const tight = valid.reduce((a, b) => (b.left < a.left ? b : a));
  const full = valid.some((x) => x.full);
  const low = !full && valid.some((x) => x.low);
  const p = Math.max(...valid.map((x) => x.p));

  return (
    <div className={`seats${full ? ' full' : low ? ' low' : ''}`} aria-live="polite">
      <div className="seats-t">
        <span>
          {full
            ? `Sold out: ${valid.filter((x) => x.full).map((x) => x.n).join(', ')}`
            : `${tight.left}${tight.left === 1 ? ' combo seat' : ' combo seats'} left${low ? ' · limited by ' + tight.n : ''}`}
        </span>
        <b className="seats-s">{full ? 'Full' : low ? 'Filling fast' : 'Open'}</b>
      </div>
      <div className="seats-bar">
        <i style={{ '--p': p } as React.CSSProperties} />
      </div>
    </div>
  );
}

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
  const [counts, setCounts] = useState<Record<string, { n: number; cap: number }> | null>(null);
  const [tab, setTab] = useState<'company' | 'student' | 'combos'>('company');

  useEffect(() => {
    const pull = () => {
      fetch('/api/counts', { cache: 'no-store' })
        .then((r) => r.json())
        .then((j) => {
          if (j?.ok && j.counts) setCounts(j.counts);
        })
        .catch(() => {});
    };
    pull();
    const id = setInterval(() => {
      if (!document.hidden) pull();
    }, 30000);
    return () => clearInterval(id);
  }, []);

  const items = EVENTS_DATA.filter((e) => e[0] === 'work');
  const ind = items.filter(isCo);
  const stu = items.filter((e) => !isCo(e));

  const renderCard = (e: typeof EVENTS_DATA[number], i: number) => {
    const name = e[1];
    const w = WINFO[name];
    const co = isCo(e);
    const coName = co ? e[3].slice(5) : '';
    const seat = counts?.[name];
    const full = Boolean(seat && seat.n >= seat.cap);

    return (
      <article key={name} className="card wk wc rv" style={{ '--d': `${(i % 3) * 0.08}s` } as React.CSSProperties}>
        <div className="wk-img">
          <img src={WIMG[name] || ''} alt={`${name} workshop`} loading="lazy" />
          {co ? (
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
          ) : (
            <span className="wk-by st">Student-led{e[3] ? ` · ${e[3]}` : ''}</span>
          )}
        </div>
        <div className="wk-body">
          <h3>{name}</h3>
          <p className="wc-desc">{w?.about || e[4]}</p>
          <div className="wc-tiles">
            <div className="wc-tile">
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                Date
              </span>
              <b>{e[2]}</b>
            </div>
            <div className="wc-tile">
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
                Time
              </span>
              <b>{w?.time || 'TBA'}</b>
            </div>
            <div className="wc-tile">
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                Venue
              </span>
              <b>{w?.venue || 'TBA'}</b>
            </div>
            <div className="wc-tile">
              <span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="12" rx="2" />
                  <path d="M8 20h8M12 16v4" />
                </svg>
                Mode
              </span>
              <b>{MODE[name] || 'Offline'}</b>
            </div>
          </div>
          <div className="wc-foot">
            <SeatMeter seat={seat} />
            <div className="wc-row">
              <div className="wc-price">
                <b>₹{priceOf(name)}/-</b>
              </div>
              {full ? (
                <span className="btn sm off" aria-disabled="true">
                  Full
                </span>
              ) : (
                <Link className="btn sm" href={`/?event=${encodeURIComponent(name)}#register`} aria-label={`Register for ${name}`}>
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
            Six hands-on workshops: Three by Industry partners and Three led by Students.
            <br /> Active participants win rewards worth 1L+ and company goodies.
          </p>

          <nav className="wk-tabs" aria-label="Workshop sections">
            <a href="#company" className={tab === 'company' ? 'on' : ''} onClick={() => setTab('company')}>
              Company Run<span>{ind.length}</span>
            </a>
            <a href="#student" className={tab === 'student' ? 'on' : ''} onClick={() => setTab('student')}>
              Student Run<span>{stu.length}</span>
            </a>
            <a href="#combos" className={tab === 'combos' ? 'on' : ''} onClick={() => setTab('combos')}>
              Combos<span>{COMBOS.length}</span>
            </a>
          </nav>

          <div className="grid" data-list="work">
            <h3 className="wk-h" id="company">
              Company workshops<small>Conducted by our company partners</small>
            </h3>
            {ind.map(renderCard)}
            <h3 className="wk-h" id="student">
              Student-run workshops<small>Led by students, for students</small>
            </h3>
            {stu.map(renderCard)}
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
                const soldOut = Boolean(counts && c.pick.some((p) => counts[p] && counts[p].n >= counts[p].cap));
                return (
                  <article key={c.name} className={`card cmb rv${best ? ' best' : ''}`} style={{ '--d': `${(i % 4) * 0.08}s` } as React.CSSProperties}>
                    <h3>
                      {c.name}
                      {best && <em className="cmb-flag">Best value</em>}
                    </h3>
                    <ul className="combo-w">
                      {c.pick.map((p) => (
                        <li key={p} data-w={p} className={counts?.[p] && counts[p].n >= counts[p].cap ? 'full' : undefined}>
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
                    <ComboSeatMeter pick={c.pick} counts={counts} />
                    {soldOut ? (
                      <span className="btn sm off" aria-disabled="true">
                        Sold out
                      </span>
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
    </>
  );
}
