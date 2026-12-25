'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  COORDINATORS,
  GL_URLS,
  VENUE_MAP_URLS,
  REGISTRATIONS_OPEN,
  REGISTRATION_CLOSED_LABEL,
} from '@/lib/probe-data';
import { VenueMapModal, type VenueMapTarget } from '@/components/VenueMapModal';

const ON_CAMPUS = [
  {
    initials: 'SR',
    photo: '/images/speakers/sajjan-raghavan.webp',
    name: 'Mr. Sajjan Raghavan',
    logo: '/images/Qualcomm-Logo.png',
    company: 'Qualcomm',
    desc: 'The opening guest lecture, right after the PROBE inauguration.',
    date: '4 Feb 2027',
    time: '16:30 – 17:30',
    venue: 'EEE Auditorium',
    delay: '0s',
  },
  {
    initials: 'SK',
    photo: '/images/speakers/saravana-kumar-sudalai.webp',
    name: 'Mr. Saravana Kumar Sudalai',
    logo: '/images/Qualcomm-Logo.png',
    company: 'Qualcomm',
    desc: 'A guest lecture from Qualcomm after the SoC workshop.',
    date: '5 Feb 2027',
    time: '12:00 – 13:00',
    venue: 'GJCH Hall 1',
    delay: '0.08s',
  },
  {
    initials: 'VM',
    photo: '/images/speakers/vineeth-menon.webp',
    name: 'Mr. Vineeth Menon',
    logo: '/images/Infineon_Logo.svg',
    company: 'Infineon Technologies',
    desc: 'A forenoon guest lecture from Infineon Technologies.',
    date: '6 Feb 2027',
    time: '10:30 – 11:30',
    venue: 'EEE Auditorium',
    delay: '0s',
  },
  {
    initials: 'JV',
    photo: '/images/speakers/janakiraman-viraraghavan.webp',
    name: 'Dr. Janakiraman Viraraghavan',
    logo: '/images/IITM_Logo.webp',
    company: 'IIT Madras',
    desc: 'An afternoon guest lecture from IIT Madras.',
    date: '6 Feb 2027',
    time: '14:30 – 15:30',
    venue: 'EEE Auditorium',
    delay: '0.08s',
  },
];

const PROBEYOND = [
  {
    href: 'https://youtu.be/z58SkuSJOeI?si=v5-t2LbfHb-dK1pc',
    img: '/images/thumbnail_gl1.png',
    alt: 'PROBEYOND Chapter 1 - Rajat Kumar Singh',
    tag: 'Must watch for aspiring VLSI engineers',
    title: 'Connecting Students to the Semiconductor Industry',
    speaker: 'Mr. Rajat Kumar Singh',
    roles: ['Founder & CEO, VLSI For All'],
    delay: '0s',
  },
  {
    href: 'https://youtu.be/JxZrBRQOjwc?si=EOgW9vvXtkgc0bwU',
    img: '/images/thumbnail_gl2.png',
    alt: 'PROBEYOND Chapter 2 - Abhishek Kumar',
    tag: 'VLSI · Agentic AI · Semiconductor Design',
    title: 'Exploring the Future of VLSI and Agentic AI',
    speaker: 'Mr. Abhishek Kumar',
    roles: ['Senior Engineer, Qualcomm'],
    delay: '0.08s',
  },
  {
    href: 'https://youtu.be/B9GJwTjtVoU?si=u7BhDkN6jpKSNr2B',
    img: '/images/thumbnail_gl3.png',
    alt: 'PROBEYOND Chapter 3 - VSN Murthy Arikapalli',
    tag: 'Defence R&D · Indigenous Innovation',
    title: 'Technology Development, Denial and Indigenous Innovation',
    speaker: 'Mr. VSN Murthy Arikapalli',
    roles: ['Outstanding Scientist, DRDL', 'Project Director, BrahMos · Programme Director, ATGMs'],
    delay: '0s',
  },
  {
    href: 'https://youtu.be/WrjAXMEPYUQ?si=BV9b7pmDf8kZVNHt',
    img: '/images/thumbnail_gl4.png',
    alt: 'PROBEYOND Chapter 4 - Asif Surti',
    tag: 'VLSI · Post-Silicon Validation',
    title: 'Understanding the World of Post-Silicon Validation',
    speaker: 'Mr. Asif Surti',
    roles: ['Validation Engineer, Texas Instruments'],
    delay: '0.08s',
  },
];

export function GLClient() {
  const [tab, setTab] = useState<'oncampus' | 'probeyond'>('oncampus');
  const [mapModal, setMapModal] = useState<VenueMapTarget | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const pb = document.getElementById('probeyond');
      if (pb && pb.getBoundingClientRect().top < window.innerHeight * 0.4) {
        setTab('probeyond');
      } else {
        setTab('oncampus');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <h1 className="sr">Guest Lectures</h1>
      <section className="pg">
        <div className="wrap">
          <div className="gl-section" id="oncampus">
            <div className="rv">
              <h2>Guest Lectures</h2>
              <p className="sub">
                Learn from industry leaders and distinguished experts through exclusive in-person sessions at PROBE 2027.
              </p>
              <nav className="wk-tabs" aria-label="Guest lecture sections">
                <a href="#oncampus" className={tab === 'oncampus' ? 'on' : ''} onClick={() => setTab('oncampus')}>
                  On Campus<span>4</span>
                </a>
                <a href="#probeyond" className={tab === 'probeyond' ? 'on' : ''} onClick={() => setTab('probeyond')}>
                  PROBEYOND<span>4</span>
                </a>
              </nav>
            </div>

            <div className="grid gl4">
              {ON_CAMPUS.map((s) => {
                const regUrl = GL_URLS[s.name];
                const mapUrl = VENUE_MAP_URLS[s.venue] || '';
                return (
                <article key={s.name} className="card gl-card rv" style={{ '--d': s.delay } as React.CSSProperties}>
                  <div className="gl-top">
                    <span className="sp">
                      {s.initials}
                      <img
                        src={s.photo}
                        alt={s.name}
                        onError={(e) => {
                          e.currentTarget.remove();
                        }}
                      />
                    </span>
                    <span className="glc-logo dark">
                      <img src={s.logo} alt={s.company} />
                    </span>
                  </div>
                  <h3>{s.name}</h3>
                  <p>{s.desc}</p>
                  <div className="gl-actions">
                    {regUrl &&
                      (!REGISTRATIONS_OPEN ? (
                        <button type="button" className="btn sm off" disabled aria-disabled="true">
                          {REGISTRATION_CLOSED_LABEL}
                        </button>
                      ) : (
                        <a
                          className="btn sm"
                          href={regUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Register for ${s.name} on Unstop`}
                        >
                          Register
                        </a>
                      ))}
                    <button className="gl-know-btn" type="button">
                      Know Your Guest
                      <svg viewBox="0 0 24 24">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </button>
                  </div>
                  <div className="gl-meta">
                    <span>
                      <svg viewBox="0 0 24 24">
                        <rect x="3" y="4" width="18" height="17" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                      </svg>
                      <b>{s.date}</b>
                    </span>
                    <span>
                      <svg viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7v5l3 2" />
                      </svg>
                      {s.time}
                    </span>
                    {mapUrl ? (
                      <button
                        type="button"
                        className="gl-meta-btn"
                        aria-label={`View map for ${s.venue}`}
                        onClick={() => setMapModal({ title: s.name, venue: s.venue, url: mapUrl })}
                      >
                        <svg viewBox="0 0 24 24">
                          <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                          <circle cx="12" cy="10" r="2.5" />
                        </svg>
                        <span>
                          {s.venue}
                          <small className="gl-meta-hint">View map ↗</small>
                        </span>
                      </button>
                    ) : (
                      <span>
                        <svg viewBox="0 0 24 24">
                          <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                          <circle cx="12" cy="10" r="2.5" />
                        </svg>
                        {s.venue}
                      </span>
                    )}
                  </div>
                </article>
                );
              })}
            </div>
          </div>

          <div className="pb-section" id="probeyond">
            <div className="pb-heading rv">
              <h2>PROBEYOND</h2>
              <p className="sub">
                Think Beyond. Act Beyond. Be Beyond.
                <br />
                Exclusive online sessions featuring industry experts, inspiring ideas and insights into the world of electronics, VLSI and semiconductor technology.
                <br />
                Watch all four chapters of PROBEYOND before PROBE 2027.
              </p>
            </div>

            <div className="grid pb-grid">
              {PROBEYOND.map((p) => (
                <article key={p.title} className="card wk wc pb-card rv" style={{ '--d': p.delay } as React.CSSProperties}>
                  <a
                    className="wk-img"
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Watch ${p.title} on YouTube`}
                  >
                    <img src={p.img} alt={p.alt} loading="lazy" />
                    <span className="pb-play" aria-hidden="true">
                      ▶
                    </span>
                  </a>
                  <div className="wk-body">
                    <p className="pb-tag">{p.tag}</p>
                    <h3>{p.title}</h3>
                    <ul className="wc-meta">
                      <li>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                        <span>{p.speaker}</span>
                      </li>
                      {p.roles.map((r) => (
                        <li key={r}>
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <rect x="2" y="7" width="20" height="14" rx="2" />
                            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                          </svg>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="wc-foot">
                      <div className="wc-row">
                        <div className="wc-price">
                          <b>Free</b>
                          <small>Watch online</small>
                        </div>
                        <a className="btn sm" href={p.href} target="_blank" rel="noopener noreferrer">
                          Watch{' '}
                          <svg className="ar" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M7 17 17 7M8 7h9v9" />
                          </svg>
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="pb-channel rv">
              <div>
                <span className="pb-label">STAY CONNECTED</span>
                <h3>Explore. Learn. Go Beyond.</h3>
                <p>
                  Subscribe to our YouTube channel and never miss a <strong>PROBE</strong>YOND session.
                </p>
              </div>
              <a className="btn" href="https://www.youtube.com/@eceanitt" target="_blank" rel="noopener noreferrer">
                PROBE on YouTube{' '}
                <svg className="ar" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </a>
            </div>

            <div className="cta-row rv">
              <Link className="btn" href="/schedule" data-mag="">
                See the full schedule
              </Link>
              <Link className="btn ghost" href="/map" data-mag="">
                Find the venues
              </Link>
            </div>

            <div className="coord rv">
              <div>
                <h3>Guest lecture coordinators</h3>
                <ul>
                  {COORDINATORS.guest.map(([name, disp, tel]) => (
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
        </div>
      </section>

      <VenueMapModal target={mapModal} onClose={() => setMapModal(null)} />
    </>
  );
}
