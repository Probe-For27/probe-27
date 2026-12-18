import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { AboutCarousel } from '@/components/AboutCarousel';

export const metadata: Metadata = { title: '35 years of PROBE · PROBE 2027' };

export default function AboutPage() {
  return (
    <SiteShell>
      <h1 className="sr">35 years of PROBE</h1>
      <section className="pg" style={{ background: 'var(--ink)' }}>
        <div className="wrap">
          <h2 className="rv">35 years of PROBE</h2>
          <p className="sub rv">
            From a department event to a national stage. Replace these placeholders with your real milestones and years.
          </p>
          <p className="legtxt rv">
            PROBE is the annual international technical symposium of the Department of Electronics and Communication Engineering, NIT Tiruchirappalli. Four days of circuits, embedded systems, VLSI and robotics, with students and engineers from 47 colleges.
          </p>
          <div className="grid leg4">
            <article className="card rv" style={{ '--d': '0.00s' } as React.CSSProperties}>
              <span className="big">1st</span>
              <h3>Where it began</h3>
              <p>A small department event with a handful of teams and one idea: learn by building.</p>
            </article>
            <article className="card rv" style={{ '--d': '0.08s' } as React.CSSProperties}>
              <span className="big">10th</span>
              <h3>Going intercollege</h3>
              <p>Students from neighbouring colleges joined, and the events grew to fill the campus.</p>
            </article>
            <article className="card rv" style={{ '--d': '0.16s' } as React.CSSProperties}>
              <span className="big">25th</span>
              <h3>Industry joins in</h3>
              <p>Engineers began judging, mentoring and hosting workshops.</p>
            </article>
            <article className="card rv" style={{ '--d': '0.24s' } as React.CSSProperties}>
              <span className="big">35th</span>
              <h3>PROBE today</h3>
              <p>A national symposium with Qualcomm as title sponsor.</p>
            </article>
          </div>
        </div>
      </section>
      <section className="pg">
        <div className="wrap">
          <h2 className="rv">Memories</h2>
          <p className="sub rv">Moments from previous editions of PROBE. Swipe, drag or use the arrows.</p>
        </div>
        <AboutCarousel />
      </section>
    </SiteShell>
  );
}
