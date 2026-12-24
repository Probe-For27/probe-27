import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';

export const metadata: Metadata = { title: 'Sponsors · PROBE 2027' };

export default function SponsorsPage() {
  return (
    <SiteShell>
      <h1 className="sr">Our Sponsors</h1>
      <section className="pg" style={{ background: 'var(--ink)' }}>
        <div className="wrap">
          <h2 className="rv">Our Sponsors</h2>
          <p className="sub rv">PROBE runs because industry partners back students who build.</p>
          <div className="spn-title rv">
            <div>
              <span className="spn-badge">Title sponsor</span>
              <img className="spn-logo" src="/images/Qualcomm-Logo.png" width={900} height={210} alt="Qualcomm" />
            </div>
          </div>
          <p className="spn-label rv">Other Partners</p>
          <div className="spn-grid rv">
            <div className="spn-tile">
              <img src="/images/Unstop-Logo.png" alt="Unstop" loading="lazy" />
              <span>Platform Partner</span>
            </div>
            <div className="spn-tile">
              <img src="/images/ProVlogic-Logo.png" alt="ProVlogic" loading="lazy" />
              <span>Training Partner</span>
            </div>
            <div className="spn-tile">
              <img src="/images/aceonline-Logo.png" alt="Ace Online" loading="lazy" />
              <span>Exam Partner</span>
            </div>
            <div className="spn-tile">
              <img src="/images/mavensilicon-Logo.png" alt="Maven Silicon" loading="lazy" />
              <span>Event Partner</span>
            </div>
            <div className="spn-tile">
              <img src="/images/myequation-Logo.png" alt="My Equation" loading="lazy" />
              <span>EdTech Partner</span>
            </div>
          </div>
          <div className="spn-cta rv">
            <div>
              <strong>Partner with PROBE</strong>
              <p>Reach students and engineers from across the country. Get in touch to sponsor a workshop, event or prize.</p>
            </div>
            <a className="btn" href="mailto:marketing.ecea.nitt@gmail.com?subject=Sponsoring%20PROBE" data-mag="">
              Become a sponsor
            </a>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
