'use client';

import { useEffect, useRef, useState } from 'react';

const MEMORIES = [
  ['probe-26-inauguration', 'PROBE ’26', 'Inauguration', 'Inauguration ceremony in the EEE Auditorium'],
  ['probe-26-workshop', 'PROBE ’26', 'Hands-on workshop', 'Students working on circuits during a workshop'],
  ['probe-26-hackathon', 'PROBE ’26', 'Hackathon', 'Teams building during the hackathon'],
  ['probe-25-winners', 'PROBE ’25', 'Prize distribution', 'Winning team receiving their prize'],
  ['probe-25-guest', 'PROBE ’25', 'Guest lecture', 'Guest speaker addressing the audience'],
  ['probe-24-team', 'PROBE ’24', 'The organising team', 'The organising team together on stage'],
];

export function AboutCarousel() {
  const trRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const [countTxt, setCountTxt] = useState(`1 / ${MEMORIES.length}`);
  const [playing, setPlaying] = useState(true);
  const holdRef = useRef(false);

  useEffect(() => {
    const tr = trRef.current;
    const bar = barRef.current;
    if (!tr || !bar) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) setPlaying(false);

    const step = () => {
      const s = tr.firstElementChild as HTMLElement | null;
      return s ? s.offsetWidth + 16 : 300;
    };
    const upd = () => {
      const max = tr.scrollWidth - tr.clientWidth;
      bar.style.width = `${max > 0 ? Math.max(8, (tr.clientWidth / tr.scrollWidth) * 100) : 100}%`;
      bar.style.transform = `translateX(${max > 0 ? (tr.scrollLeft / max) * (tr.scrollWidth / tr.clientWidth - 1) * 100 : 0}%)`;
      setCountTxt(`${Math.round(tr.scrollLeft / step()) + 1} / ${MEMORIES.length}`);
    };
    const onScroll = () => requestAnimationFrame(upd);
    tr.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', upd);
    upd();

    let down = false, sx = 0, sl = 0;
    const pDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      down = true;
      sx = e.clientX;
      sl = tr.scrollLeft;
      tr.classList.add('drag');
    };
    const pMove = (e: PointerEvent) => {
      if (down) tr.scrollLeft = sl - (e.clientX - sx);
    };
    const pUp = () => {
      down = false;
      tr.classList.remove('drag');
    };
    tr.addEventListener('pointerdown', pDown);
    window.addEventListener('pointermove', pMove);
    window.addEventListener('pointerup', pUp);

    return () => {
      tr.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', upd);
      tr.removeEventListener('pointerdown', pDown);
      window.removeEventListener('pointermove', pMove);
      window.removeEventListener('pointerup', pUp);
    };
  }, []);

  const go = (d: number) => {
    const tr = trRef.current;
    if (!tr) return;
    const s = tr.firstElementChild as HTMLElement | null;
    const st = s ? s.offsetWidth + 16 : 300;
    const max = tr.scrollWidth - tr.clientWidth;
    let x = tr.scrollLeft + d * st * Math.max(1, Math.floor(tr.clientWidth / st));
    if (d > 0 && tr.scrollLeft >= max - 4) x = 0;
    else if (d < 0 && tr.scrollLeft <= 4) x = max;
    tr.scrollTo({ left: x, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      if (!holdRef.current) go(1);
    }, 4000);
    return () => clearInterval(id);
  }, [playing]);

  return (
    <div
      className="car rv"
      role="region"
      aria-roledescription="carousel"
      aria-label="Memories from previous editions"
      onMouseEnter={() => (holdRef.current = true)}
      onMouseLeave={() => (holdRef.current = false)}
      onFocus={() => (holdRef.current = true)}
      onBlur={() => (holdRef.current = false)}
    >
      <div className="car-track" id="carTrack" ref={trRef} tabIndex={0}>
        {MEMORIES.map(([file, title, sub, alt]) => (
          <figure key={file} className="car-slide">
            <img
              src={`/images/memories/${file}.webp`}
              width={800}
              height={600}
              loading="lazy"
              draggable={false}
              alt={alt}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <figcaption>
              <b>{title}</b>
              {sub}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="car-ctl">
        <div className="car-bar" aria-hidden="true">
          <i id="carBar" ref={barRef} />
        </div>
        <span className="car-count" id="carCount" aria-live="off">
          {countTxt}
        </span>
        <button type="button" className="car-b" id="carPrev" aria-label="Previous photos" onClick={() => go(-1)}>
          ←
        </button>
        <button type="button" className="car-b" id="carNext" aria-label="Next photos" onClick={() => go(1)}>
          →
        </button>
        <button
          type="button"
          className="car-b"
          id="carPlay"
          aria-pressed={!playing}
          aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? '❚❚' : '▶'}
        </button>
      </div>
    </div>
  );
}
