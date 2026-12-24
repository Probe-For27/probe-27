import Link from 'next/link';
import { NAV_MAIN, NAV_MORE } from '@/lib/probe-data';

const MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=Department+of+Electronics+and+Communication+Engineering+NIT+Tiruchirappalli';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer>
      <div className="f-top">
        <div className="f-brand">
          <b>PROBE</b>
          <span className="yrs">POWERING 35TH EDITION</span>
          <p>Annual International Technical Symposium of the Department of ECE, NIT Trichy.</p>
        </div>
        <nav aria-label="Explore">
          <h3>Explore</h3>
          <ul>
            {NAV_MAIN.map(([h, t]) => (
              <li key={h}>
                <Link href={h}>{t}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Information">
          <h3>Information</h3>
          <ul>
            {NAV_MORE.map(([h, t]) => (
              <li key={h}>
                <Link href={h}>{t}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3>Contact</h3>
          <address className="f-contact">
            <div>
              <span>Venue</span>
              Silver Jubilee Building, Dept. of ECE, NIT Tiruchirappalli
              <br />
              <a className="dir" href={MAP_URL} target="_blank" rel="noopener noreferrer">
                Get directions <span aria-hidden="true">→</span>
              </a>
            </div>
            <div>
              <span>Email</span>
              <a href="mailto:eceaprobe@gmail.com">eceaprobe@gmail.com</a>
            </div>
            <div>
              <span>Phone</span>
              <a href="tel:+917416162856">+91 74161 62856</a>
            </div>
          </address>
        </div>
      </div>

      <div className="f-social">
        <p>
          Follow <strong>PROBE</strong> for further updates
        </p>
        <div className="pill-bar">
          <a href="https://probenitt.org" target="_blank" rel="noopener noreferrer" aria-label="PROBE on Website" title="Website">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <ellipse cx="12" cy="12" rx="4.2" ry="10" />
              <path d="M2 12h20M4.2 7h15.6M4.2 17h15.6" />
            </svg>
          </a>
          <a href="https://www.instagram.com/probe.nitt?jplx=MmhoMnNrZnRhb2tv" target="_blank" rel="noopener noreferrer" aria-label="PROBE on Instagram" title="Instagram">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="6" />
              <circle cx="12" cy="12" r="4.6" />
              <circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <a href="https://www.linkedin.com/company/probe-nit-trichy/home/" target="_blank" rel="noopener noreferrer" aria-label="PROBE on LinkedIn" title="LinkedIn">
            <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
              <path d="M4 0h16a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4ZM6.2 4.5a1.9 1.9 0 1 0 .001 0ZM4.5 9.6h3.4v9.9H4.5ZM10 9.6h3.2v1.5c.6-1.1 1.8-1.8 3.3-1.8 2.9 0 3.6 1.9 3.6 4.4v5.8h-3.4v-5.1c0-1.2-.1-2.4-1.6-2.4s-1.7 1.1-1.7 2.3v5.2H10Z" />
            </svg>
          </a>
          <a href="https://www.youtube.com/@eceanitt" target="_blank" rel="noopener noreferrer" aria-label="PROBE on YouTube" title="YouTube">
            <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
              <path d="M6 3.5h12a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5H6a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5ZM10 8.3v7.4L15.6 12Z" />
            </svg>
          </a>
          <a href="https://www.facebook.com/Probe.NITT/" target="_blank" rel="noopener noreferrer" aria-label="PROBE on Facebook" title="Facebook">
            <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
              <path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24ZM13.3 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.5v3h2.8V21Z" />
            </svg>
          </a>
          <a href="https://whatsapp.com/channel/0029VbCUihu9xVJghtQnkc39" target="_blank" rel="noopener noreferrer" aria-label="PROBE on WhatsApp" title="WhatsApp">
            <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
              <path d="M12 0a12 12 0 0 0-10.3 18.1L0 24l6.1-1.6A12 12 0 1 0 12 0Zm0 2.2a9.8 9.8 0 1 1-5.1 18.2l-.4-.2-3.6 1 1-3.5-.2-.4A9.8 9.8 0 0 1 12 2.2ZM8.4 6.6c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3l-2-1c-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.8-.8-1.4-1.7-1.5-2-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2.1c-.2-.6-.5-.5-.7-.5Z" />
            </svg>
          </a>
        </div>
      </div>

      <div className="f-bottom">
        <span>© {year} PROBE · Dept of ECE, NIT Tiruchirappalli. All rights reserved.</span>
        <nav aria-label="Legal">
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms-and-conditions">Terms and conditions</Link>
          <Link href="/code-of-conduct">Code of conduct</Link>
        </nav>
        <a className="totop" href="#">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}
