import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';

export const metadata: Metadata = { title: 'Terms and Conditions · PROBE 2027' };

export default function TermsPage() {
  return (
    <SiteShell>
      <h1 className="sr">Terms and Conditions</h1>
      <section className="pg" style={{ background: 'var(--ink)' }}>
        <div className="wrap legal">
          <h2 className="rv">Terms and Conditions</h2>
          <span className="lg-date rv">Last updated: 12 December 2026</span>
          <p className="rv">
            These terms apply when you use the PROBE website, register for any event, workshop or guest lecture, request accommodation, or buy from the PROBE shop. PROBE is the annual international technical symposium of the Department of ECE, NIT Tiruchirappalli. By registering or paying, you agree to these terms.
          </p>
          <h3>Who can take part</h3>
          <ul>
            <li>PROBE is open to students and professionals who register through this website.</li>
            <li>You must give accurate details, including your name, college, roll number, email and phone number.</li>
            <li>You need an account to register. Your registrations, admit cards and orders are linked to your account email.</li>
            <li>You are responsible for keeping your account secure.</li>
          </ul>
          <h3>Registration</h3>
          <ul>
            <li>Registration for events is free. Workshops are paid, and the price is shown on each workshop card.</li>
            <li>Seats are limited and are given on a first-come basis. The live seat count on the site is the latest available figure.</li>
            <li>Your registration is confirmed only after you submit the form and, for paid workshops, your payment is verified.</li>
            <li>Workshops that overlap in the schedule cannot be taken together. The form will block clashing choices.</li>
            <li>Registration is personal and cannot be transferred to another person without written approval from the organisers.</li>
            <li>Some events, such as the hackathon, may open for registration later. Dates and details are announced on the website.</li>
          </ul>
          <h3>Fees and payments</h3>
          <ul>
            <li>Workshop fees include the workshop kit and a certificate, unless stated otherwise on the workshop card.</li>
            <li>Combos are offered at a reduced price. The registration form applies the best available price automatically.</li>
            <li>Payments are made through the payment options shown on the website. Your admit card is available once your payment is verified.</li>
            <li>If a payment is deducted but no confirmation arrives, write to us with your registration ID and payment reference.</li>
          </ul>
          <h3>Cancellations and refunds</h3>
          <ul>
            <li>Fees are generally not refundable once a registration is confirmed.</li>
            <li>If the organisers cancel a workshop or event, the fee for it will be refunded or adjusted against another workshop.</li>
            <li>If a workshop is rescheduled, your registration stays valid for the new slot.</li>
            <li>Refunds, where due, go back to the original payment method.</li>
          </ul>
          <h3>Admit card and entry</h3>
          <ul>
            <li>Bring your admit card and a valid college or government ID to every session. You may be asked to show them.</li>
            <li>Entry to a workshop or event is allowed only for the registered participant.</li>
            <li>Arrive on time. Sessions may begin without latecomers, and seats may not be held.</li>
          </ul>
          <h3>Certificates</h3>
          <ul>
            <li>Certificates are issued to participants who attend and complete the workshop or event.</li>
            <li>Certificates are made from the details you gave at registration. Please check your name and college before you submit.</li>
          </ul>
          <h3>Accommodation</h3>
          <p>
            Accommodation is by request and depends on availability. A request is not a confirmed booking until the organisers approve it. Residents must follow the <Link href="/stay">accommodation guidelines</Link> and the hostel rules, including the boys’ and girls’ hostel allotments.
          </p>
          <h3>Shop and merchandise</h3>
          <ul>
            <li>Prices, sizes and stock are shown on the shop page. Stock is limited.</li>
            <li>An order is confirmed after payment is verified.</li>
            <li>Colours in photos may look slightly different from the product.</li>
            <li>Merchandise can be collected or delivered as described at checkout.</li>
          </ul>
          <h3>Conduct</h3>
          <p>
            All participants must follow our <Link href="/code-of-conduct">Code of conduct</Link>. The organisers may refuse entry to, or remove, anyone who breaks it, and may cancel their registration or accommodation without a refund.
          </p>
          <h3>Changes to the programme</h3>
          <p>
            We try to keep the schedule, venues, speakers and formats as published. The organisers may change or cancel any session because of speaker availability, safety, weather, technical problems or other reasons beyond our control.
          </p>
          <h3>Competitions</h3>
          <ul>
            <li>Each event has its own rules book. By registering, you agree to follow it.</li>
            <li>Judges’ and organisers’ decisions are final.</li>
            <li>Cheating or plagiarism leads to disqualification.</li>
            <li>Prizes, rewards and opportunities are as announced for each event and may change.</li>
          </ul>
          <h3>Governing law</h3>
          <p>These terms are governed by the laws of India. Any dispute is subject to the courts at Tiruchirappalli, Tamil Nadu.</p>
          <h3>Contact us</h3>
          <p>
            For questions about these terms, write to <a href="mailto:ecea.nitt@gmail.com">ecea.nitt@gmail.com</a> or call{' '}
            <a href="tel:+917416162856">+91 74161 62856</a>.
          </p>
          <p>
            See also our <Link href="/code-of-conduct">Code of conduct</Link> and{' '}
            <Link href="/privacy">Privacy policy</Link>.
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
