import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';

export const metadata: Metadata = { title: 'Privacy policy · PROBE 2027' };

export default function PrivacyPage() {
  return (
    <SiteShell>
      <h1 className="sr">Privacy policy</h1>
      <section className="pg" style={{ background: 'var(--ink)' }}>
        <div className="wrap legal">
          <h2 className="rv">Privacy Policy</h2>
          <span className="lg-date rv">Last updated: 9 November 2026</span>
          <p className="rv">
            This policy explains what personal information PROBE 2027, the annual international technical symposium of the Department of ECE, NIT Tiruchirappalli, collects, why we collect it and how we handle it.
          </p>
          <h3>Information we collect</h3>
          <ul>
            <li><strong>Registration details:</strong> your full name, college, email address and the event or workshop you choose.</li>
            <li><strong>Accommodation requests:</strong> the details you send us when you request a hostel room.</li>
            <li><strong>Enquiries:</strong> anything you send to our email address or phone number.</li>
            <li><strong>Photos and videos:</strong> images and recordings taken at the symposium.</li>
          </ul>
          <h3>How we use it</h3>
          <ul>
            <li>To process your registration, send payment details and share event updates.</li>
            <li>To run events and workshops, allot rooms and issue certificates.</li>
            <li>To respond to your questions and requests.</li>
            <li>To promote PROBE through photos and videos from the event.</li>
          </ul>
          <h3>Who can see it</h3>
          <p>
            Your details are available only to the PROBE organising team and the Department of ECE, NIT Tiruchirappalli, for running the symposium. We do not sell your information. We do not share it with sponsors or other third parties without your consent, except where the law requires it.
          </p>
          <h3>Cookies and third-party services</h3>
          <p>
            This website does not use advertising or tracking cookies. It loads fonts from Google Fonts, so Google receives your IP address when a page loads. Links to Instagram, LinkedIn, YouTube and Facebook lead to services with their own privacy policies.
          </p>
          <h3>How long we keep it</h3>
          <p>
            We keep registration and accommodation details until the symposium is complete and any certificates, refunds and queries are settled, and then delete or anonymise them within 12 months. Photos and videos may be kept for archive and promotion.
          </p>
          <h3>Your rights</h3>
          <p>
            You may ask us to show you the information we hold about you, correct it or delete it, and you may withdraw consent for its use. Email us and we will respond within a reasonable time.
          </p>
          <h3>Security</h3>
          <p>We take reasonable steps to protect your information, but no online service can be completely secure.</p>
          <h3>Changes to this policy</h3>
          <p>We may update this policy. The date at the top shows when it last changed.</p>
          <h3>Contact</h3>
          <p>
            Questions about privacy: <a href="mailto:eceaprobe@gmail.com">eceaprobe@gmail.com</a> or{' '}
            <a href="tel:+917416162856">+91 74161 62856</a>.
            <br /> See also our <Link href="/terms-and-conditions">Terms and conditions</Link> and{' '}
            <Link href="/code-of-conduct">Code of conduct</Link>.
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
