'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  EVENTS_DATA,
  COORDINATORS,
  CLOSED_EVENTS,
  WIDGETS,
  PERKS,
  PRIZES,
  RULES,
  MODE,
} from '@/lib/probe-data';
import { prefillKonfhubWidget } from '@/lib/konfhub';

const IC: Record<string, string> = {
  logic: '<path d="M4 6h6a6 6 0 0 1 0 12H4z"/><path d="M2 9h2M2 15h2M16 12h4"/>',
  wave: '<path d="M3 12h3l2-6 4 12 3-9 2 3h4"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 4 2.8M16 6h4v2a3 3 0 0 1-4 2.8M12 13v4M8 20h8M10 17h4"/>',
  build: '<path d="M14 6l4 4-9 9H5v-4zM12 8l4 4"/>',
  term: '<path d="M4 17l6-6-6-6M12 19h8"/>',
};
const ICON_MAP: Record<string, string> = {
  'Logic Works': 'logic',
  'Simu Rush': 'wave',
  'Inference Chain': 'link',
  'League of Logic': 'trophy',
  'Build N Blind': 'build',
  Hackathon: 'term',
};

export function EventsClient() {
  const { data: session } = useSession();
  const [counts, setCounts] = useState<Record<string, { n: number; cap: number }> | null>(null);
  const [widgetName, setWidgetName] = useState<string | null>(null);
  const dlgRef = useRef<HTMLDialogElement>(null);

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

  useEffect(() => {
    const d = dlgRef.current;
    if (!d) return;
    if (widgetName) {
      if (!d.open) d.showModal();
      requestAnimationFrame(() => d.classList.add('on'));
    }
  }, [widgetName]);

  const closeWidget = () => {
    const d = dlgRef.current;
    if (d) {
      d.classList.remove('on');
      setTimeout(() => {
        if (d.open) d.close();
        setWidgetName(null);
      }, 250);
    } else {
      setWidgetName(null);
    }
  };

  const events = EVENTS_DATA.filter((e) => e[0] === 'event');

  return (
    <>
      <h1 className="sr">Events</h1>
      <section className="pg">
        <div className="wrap">
          <h2 className="rv">Events</h2>
          <p className="sub rv">
            Six competitive events with cash prizes worth 50K+, rewards worth 2.5L+, gift hampers and goodies.
          </p>
          <div className="grid" data-list="event">
            {events.map((e, i) => {
              const name = e[1];
              const isGold = name === 'Hackathon';
              const closed = CLOSED_EVENTS[name];
              const hasWidget = Boolean(WIDGETS[name]);
              const seat = counts?.[name];
              const left = seat ? Math.max(0, seat.cap - seat.n) : 0;
              const full = Boolean(seat && left === 0);
              const low = Boolean(seat && !full && left <= Math.max(5, Math.ceil(seat.cap * 0.1)));

              return (
                <article
                  key={name}
                  className={`card rv${isGold ? ' gold' : ''}`}
                  style={{ '--d': `${(i % 3) * 0.08}s` } as React.CSSProperties}
                >
                  <div className="ch">
                    <span className="ic" aria-hidden="true">
                      <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: IC[ICON_MAP[name] || 'trophy'] }} />
                    </span>
                    <span className={`date${e[2] === 'Date TBA' ? ' tba' : ''}`}>{e[2]}</span>
                  </div>
                  <em>Event{e[3] ? ` · ${e[3]}` : ''}</em>
                  <h3>{name}</h3>
                  <p>{e[4]}</p>
                  <div className="wm">
                    <span>Free entry</span>
                    <span>Mode: {MODE[name] || 'Offline'}</span>
                    {PERKS[name] ? (
                      <span>{PERKS[name]}</span>
                    ) : (
                      <>
                        <span>{PRIZES[name] ? `Cash prize: ${PRIZES[name]}` : 'Cash prizes'}</span>
                        <span>Hampers and goodies</span>
                      </>
                    )}
                  </div>
                  <div className="ev-foot">
                    {!closed && !hasWidget && (
                      <div className={`seats${!seat ? ' wait' : full ? ' full' : low ? ' low' : ''}`} aria-live="polite">
                        <div className="seats-t">
                          <span>{seat ? `${seat.n} / ${seat.cap} registered` : 'Checking seats…'}</span>
                          {seat && <b className="seats-s">{full ? 'Full' : low ? `${left} left` : 'Open'}</b>}
                        </div>
                        <div className="seats-bar">
                          <i style={seat ? ({ '--p': Math.min(1, seat.n / seat.cap) } as React.CSSProperties) : undefined} />
                        </div>
                      </div>
                    )}
                    <div className="ev-act">
                      {closed ? (
                        <span className="btn sm off" role="link" aria-disabled="true">
                          {closed}
                        </span>
                      ) : hasWidget ? (
                        <button
                          type="button"
                          className="btn sm"
                          aria-label={`Register for ${name}`}
                          onClick={() => setWidgetName(name)}
                        >
                          Register
                        </button>
                      ) : full ? (
                        <span className="btn sm off" aria-disabled="true">
                          Full
                        </span>
                      ) : (
                        <Link className="btn sm" href={`/?event=${encodeURIComponent(name)}#register`} aria-label={`Register for ${name}`}>
                          Register
                        </Link>
                      )}
                      {RULES[name] ? (
                        <a
                          className="btn sm ghost"
                          href={RULES[name]}
                          target="_blank"
                          rel="noopener"
                          aria-label={`Rules book for ${name}`}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width={16}
                            height={16}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            style={{ marginRight: 7, verticalAlign: -3 }}
                          >
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />
                            <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
                          </svg>
                          Rules book
                        </a>
                      ) : (
                        <span className="btn sm ghost off" aria-disabled="true">
                          <svg
                            viewBox="0 0 24 24"
                            width={16}
                            height={16}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            style={{ marginRight: 7, verticalAlign: -3 }}
                          >
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />
                            <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
                          </svg>
                          Rules soon
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="coord rv">
            <div>
              <h3>Event coordinators</h3>
              <ul>
                {COORDINATORS.event.map(([name, disp, tel]) => (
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

      {widgetName && (
        <dialog
          ref={dlgRef}
          className="wel reg-dlg"
          aria-labelledby="regDlgT"
          onClick={(e) => {
            if (e.target === dlgRef.current) closeWidget();
          }}
          onCancel={(e) => {
            e.preventDefault();
            closeWidget();
          }}
        >
          <button className="wel-x" type="button" aria-label="Close registration" onClick={closeWidget}>
            &times;
          </button>
          <h2 id="regDlgT">Register · {widgetName}</h2>
          <div
            className="reg-dlg-body"
            dangerouslySetInnerHTML={{
              __html: prefillKonfhubWidget(WIDGETS[widgetName] || '', {
                name: session?.user?.name,
                email: session?.user?.email,
              }),
            }}
          />
        </dialog>
      )}
    </>
  );
}
