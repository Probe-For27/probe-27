'use client';

import { useEffect, useState } from 'react';
import { SCHEDULE_DAYS } from '@/lib/probe-data';

const TYPE_LABEL: Record<string, string> = {
  program: 'Program',
  guest: 'Guest lecture',
  workshop: 'Workshop',
  event: 'Event',
};

export function ScheduleClient() {
  const [active, setActive] = useState(0);
  const d = SCHEDULE_DAYS[active];
  let idx = 0;

  useEffect(() => {
    setActive(0);
  }, []);

  return (
    <>
      <h1 className="sr">
        Four days,
        <br /> One flow
      </h1>
      <section className="pg">
        <div className="wrap">
          <h2 className="rv">Schedule</h2>
          <p className="sub rv">
            Four days of innovation, learning, and discovery. Explore the complete PROBE 2027 schedule and plan your experience.
          </p>
          <div className="sch-tabs rv" id="schTabs" role="tablist" aria-label="Schedule days">
            {SCHEDULE_DAYS.map((day, i) => (
              <button
                key={day.tab}
                type="button"
                role="tab"
                aria-selected={i === active}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                  if (!k) return;
                  const j = (i + k + SCHEDULE_DAYS.length) % SCHEDULE_DAYS.length;
                  setActive(j);
                }}
              >
                {day.tab}
              </button>
            ))}
          </div>
          <div id="schPanel" role="tabpanel" aria-live="polite" key={active}>
            <div className="sch-head">
              <h3>{d.title}</h3>
              <p>{d.blurb}</p>
            </div>
            {d.groups.map((g, gi) => (
              <div key={gi}>
                {g.name && <div className="sch-grp">{g.name}</div>}
                <ul className="sch-list">
                  {g.items.map((s, si) => {
                    const currentIdx = idx++;
                    return (
                      <li
                        key={`${gi}-${si}`}
                        className={`sch-item t-${s[0]}`}
                        style={{ '--i': currentIdx } as React.CSSProperties}
                      >
                        <div className="sch-time">
                          <b>{s[2]}</b>
                          <span>to {s[3]}</span>
                        </div>
                        <div className="sch-body">
                          <span className="sch-type">{TYPE_LABEL[s[0]]}</span>
                          <h4>{s[1]}</h4>
                          <span className="sch-meta">{s[4]}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <p className="sch-note">Timings and venues may change. Check this page for updates.</p>
        </div>
      </section>
    </>
  );
}
