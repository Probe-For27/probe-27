import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';

export const metadata: Metadata = { title: 'Questions, answered · PROBE 2027' };

export default function FaqPage() {
  return (
    <SiteShell>
      <h1 className="sr">Frequently asked questions</h1>
      <section className="pg" style={{ background: 'var(--ink)' }}>
        <div className="wrap">
          <h2 className="rv">FAQ&apos;s</h2>
          <p className="sub rv">Can’t find yours? Email us and we’ll reply within two days.</p>
          <div className="faq rv">
            <details>
              <summary>Who can participate?</summary>
              <p>Undergraduate and postgraduate students from any college. Some events need a team, so check each event card.</p>
            </details>
            <details>
              <summary>How much is registration?</summary>
              <p>₹300 per person. It includes the kit, lunch and a participation certificate.</p>
            </details>
            <details>
              <summary>Can I join more than one event?</summary>
              <p>Yes, as long as the schedules don’t clash. Check the schedule before you register.</p>
            </details>
            <details>
              <summary>Is accommodation available?</summary>
              <p>Yes. Use the Request accommodation button on the Accommodation page at least a week before the event.</p>
            </details>
            <details>
              <summary>What should I bring?</summary>
              <p>Your college ID, a laptop for workshops, and your own components for hardware events unless the rules say otherwise.</p>
            </details>
            <details>
              <summary>Will I get a certificate?</summary>
              <p>Every participant gets a certificate. Winners also receive prizes at the closing ceremony.</p>
            </details>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
