import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';

export const metadata: Metadata = { title: 'Code of Conduct · PROBE 2027' };

export default function CodeOfConductPage() {
  return (
    <SiteShell>
      <h1 className="sr">Code of Conduct</h1>
      <section className="pg" style={{ background: 'var(--ink)' }}>
        <div className="wrap legal">
          <h2 className="rv">Code of Conduct</h2>
          <span className="lg-date rv">Last updated: 9 November 2026</span>
          <p className="rv">
            PROBE is a place to build, compete and learn together. This code applies to everyone at the symposium: participants, speakers, volunteers, organisers and sponsors, at every venue, hostel and online channel.
          </p>
          <h3>Be respectful</h3>
          <ul>
            <li>Treat everyone with courtesy, whatever their college, background, gender, religion, ability or experience.</li>
            <li>Harassment, bullying, discrimination, stalking, offensive jokes and unwanted contact or comments are not tolerated.</li>
            <li>Listen to speakers and fellow participants, and cooperate with volunteers and organisers.</li>
          </ul>
          <h3>Compete fairly</h3>
          <ul>
            <li>Follow the rules of each event and workshop.</li>
            <li>Do your own work. Copying, plagiarism, cheating and tampering with others’ work or equipment lead to disqualification.</li>
            <li>Accept the judges’ decisions graciously.</li>
          </ul>
          <h3>Keep the campus safe and clean</h3>
          <ul>
            <li>Carry your college ID and registration at all times.</li>
            <li>Look after the labs, halls, equipment and hostel rooms. You are responsible for any damage you cause.</li>
            <li>Do not litter. Keep the venues and hostels clean.</li>
            <li>Follow safety instructions, especially in labs and around electrical equipment.</li>
          </ul>
          <h3>Prohibited</h3>
          <ul>
            <li>Alcohol, smoking and any illegal substances.</li>
            <li>Weapons and anything that could endanger others.</li>
            <li>Disrupting sessions, or entering restricted areas without permission.</li>
            <li>Recording or sharing images of people in a way that embarrasses or harms them.</li>
          </ul>
          <h3>Hostel rules</h3>
          <p>
            Residents must follow the <Link href="/stay">accommodation guidelines</Link> and the hostel rules, including keeping to the boys’ and girls’ hostel allotments.
          </p>
          <h3>Report a problem</h3>
          <p>
            If you experience or see behaviour that breaks this code, tell any volunteer or organiser, or contact us directly at{' '}
            <a href="mailto:ecea.nitt@gmail.com">ecea.nitt@gmail.com</a> or <a href="tel:+917416162856">+91 74161 62856</a>. We will treat reports seriously and keep them as confidential as we can.
          </p>
          <h3>Consequences</h3>
          <p>
            Depending on how serious the breach is, the organisers may issue a warning, disqualify a team, cancel accommodation, remove someone from the venue without a refund, or report the matter to the institute authorities.
          </p>
          <p>
            See also our <Link href="/terms-and-conditions">Terms and conditions</Link> and{' '}
            <Link href="/privacy">Privacy policy</Link>.
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
