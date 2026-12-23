'use client';

import { useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { STAY_FEE, STAY_WIDGETS } from '@/lib/probe-data';
import { extractIframeSrc, prefillKonfhubWidget } from '@/lib/konfhub';

export function StayClient() {
  const { data: session } = useSession();
  const [form, setForm] = useState({
    arr: '',
    days: '',
    name: '',
    email: '',
    agree: false,
  });
  const [err, setErr] = useState('');
  const [widgetModal, setWidgetModal] = useState<{
    days: number;
    arr: string;
    html: string;
    url: string;
  } | null>(null);
  const dlgRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!session?.user?.email) {
      return;
    }
    const email = session.user.email;
    const name = String(session.user.name || '').trim();
    setForm((f) => ({
      ...f,
      email: f.email || email,
      name: f.name || name,
    }));

    fetch('/api/profile')
      .then((r) => r.json())
      .then((j) => {
        if (j?.ok && j.profile?.name) {
          setForm((f) => ({
            ...f,
            email: f.email || email,
            name: f.name || String(j.profile.name).trim(),
          }));
        }
      })
      .catch(() => {});
  }, [session?.user?.email, session?.user?.name]);

  useEffect(() => {
    const d = dlgRef.current;
    if (!d) return;
    if (widgetModal) {
      if (!d.open) d.showModal();
      requestAnimationFrame(() => d.classList.add('on'));
    }
  }, [widgetModal]);

  const closeWidget = () => {
    const d = dlgRef.current;
    if (d) {
      d.classList.remove('on');
      setTimeout(() => {
        if (d.open) d.close();
        setWidgetModal(null);
      }, 250);
    } else {
      setWidgetModal(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const days = Number(form.days);
    if (!form.arr) {
      setErr('Please select the date you want accommodation from.');
      return;
    }
    const rawWidget = STAY_WIDGETS[days];
    if (!rawWidget) {
      setErr('Please select how many days you need accommodation for.');
      return;
    }
    if (!form.agree) {
      setErr('Please confirm that you have read the guidelines.');
      return;
    }

    const prefill =
      session?.user || form.name.trim() || form.email.trim()
        ? {
            name: form.name.trim() || session?.user?.name || '',
            email: form.email.trim() || session?.user?.email || '',
          }
        : undefined;

    const html = prefillKonfhubWidget(rawWidget, prefill);
    const url = extractIframeSrc(html);
    setWidgetModal({ days, arr: form.arr, html, url });
  };

  const fee = STAY_FEE[Number(form.days)] || 0;

  return (
    <>
      <h1 className="sr">Accommodation</h1>
      <section className="pg" style={{ background: 'var(--ink)' }}>
        <div className="wrap">
          <h2 className="rv">Accommodation</h2>
          <p className="sub rv">
            Accommodation is available only for participants.
            <br /> Click below to apply, and please read the guidelines first.
          </p>
          <div className="cta-row rv" style={{ margin: '-10px 0 48px' }}>
            <a className="btn" href="#apply" data-mag="">
              Register for accommodation
            </a>
          </div>

          <h3 className="gl-h rv">Guidelines</h3>
          <div className="gl-panel rv">
            <div className="gl-row">
              <h4>General instructions</h4>
              <ul className="gl-list">
                <li>Maintain cleanliness and cooperate with volunteers.</li>
                <li>Accommodation may be modified or cancelled if required.</li>
              </ul>
            </div>
            <div className="gl-row">
              <h4>Accommodation charges</h4>
              <ul className="gl-fee">
                <li>
                  <span>1 day</span>
                  <b>₹200</b>
                </li>
                <li>
                  <span>2 days</span>
                  <b>₹300</b>
                </li>
                <li>
                  <span>3 days</span>
                  <b>₹400</b>
                </li>
              </ul>
            </div>
            <div className="gl-row gl-row-highlight">
              <div className="gl-row-head">
                <h4>Caution deposit</h4>
                <span className="gl-imp-badge">Important</span>
              </div>
              <div>
                <p className="gl-p">
                  <b>₹300</b> refundable deposit <strong>(cash only)</strong>.
                </p>
                <p className="gl-p">Refund is subject to:</p>
                <ul className="gl-list">
                  <li>Proper room condition</li>
                  <li>No rule violations</li>
                  <li>Return of issued items</li>
                </ul>
              </div>
            </div>
            <div className="gl-row">
              <h4>Eligibility</h4>
              <ul className="gl-list">
                <li>Only registered PROBE participants.</li>
                <li>First-come, first-served basis.</li>
              </ul>
            </div>
            <div className="gl-row">
              <h4>Rules and discipline</h4>
              <ul className="gl-list">
                <li>Strict adherence to hostel rules.</li>
                <li>Alcohol and smoking strictly prohibited.</li>
              </ul>
            </div>
            <p className="gl-foot">
              For queries, contact the PROBE Hospitality Team at{' '}
              <a href="mailto:eceaprobe@gmail.com">eceaprobe@gmail.com</a>.
            </p>
          </div>

          <h3 className="gl-h rv" style={{ marginTop: 64 }}>
            Hostels
          </h3>
          <div className="gl-hostels">
            <div className="gl-box rv">
              <h4>Hostels for boys</h4>
              <ul>
                <li>
                  <a href="https://maps.app.goo.gl/bwDk3zk1U1mbFrnSA" target="_blank" rel="noopener noreferrer">
                    Aquamarine A
                  </a>
                </li>
                <li>
                  <a href="https://maps.app.goo.gl/ksvZ5Qmvgw6HFGXg9" target="_blank" rel="noopener noreferrer">
                    Zircon A
                  </a>
                </li>
                <li>
                  <a href="https://maps.app.goo.gl/FoTsgFWg4QDYaQWd9" target="_blank" rel="noopener noreferrer">
                    Zircon B
                  </a>
                </li>
                <li>
                  <a href="https://maps.app.goo.gl/5NUnR1R4CET68LHi6" target="_blank" rel="noopener noreferrer">
                    Zircon C
                  </a>
                </li>
              </ul>
            </div>
            <div className="gl-box rv" style={{ '--d': '.08s' } as React.CSSProperties}>
              <h4>Hostels for girls</h4>
              <ul>
                <li>
                  <a href="https://maps.app.goo.gl/sLyLfbnMHcWgWvjK6" target="_blank" rel="noopener noreferrer">
                    Opal A
                  </a>
                </li>
                <li>
                  <a href="https://maps.app.goo.gl/sLyLfbnMHcWgWvjK6" target="_blank" rel="noopener noreferrer">
                    Opal B
                  </a>
                </li>
                <li>
                  <a href="https://maps.app.goo.gl/sLyLfbnMHcWgWvjK6" target="_blank" rel="noopener noreferrer">
                    Opal E
                  </a>
                </li>
                <li>
                  <a href="https://maps.app.goo.gl/sLyLfbnMHcWgWvjK6" target="_blank" rel="noopener noreferrer">
                    Opal F
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <h3 className="gl-h rv" id="apply" style={{ marginTop: 64 }}>
            Accommodation Request
          </h3>
          <p className="stay-p rv">
            Accommodation is only for registered PROBE participants. Select your check-in date and duration below—no sign-in required.
          </p>
          <div className="stay-inline rv">
            <form id="stayF" className="stay-f" autoComplete="on" onSubmit={handleSubmit}>
              <fieldset className="fs">
                <legend>
                  <i>1</i>Stay details
                </legend>
                <div className="fgrid">
                  <label className="fld">
                    From date
                    <select name="arr" required value={form.arr} onChange={(e) => setForm({ ...form, arr: e.target.value })}>
                      <option value="">Select date</option>
                      <option value="3 Feb 2027">3 Feb 2027</option>
                      <option value="4 Feb 2027">4 Feb 2027</option>
                      <option value="5 Feb 2027">5 Feb 2027</option>
                      <option value="6 Feb 2027">6 Feb 2027</option>
                    </select>
                  </label>
                  <label className="fld">
                    For how many days
                    <select name="days" required value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })}>
                      <option value="">Select duration</option>
                      <option value="1">1 day · ₹200</option>
                      <option value="2">2 days · ₹300</option>
                      <option value="3">3 days · ₹400</option>
                    </select>
                  </label>
                </div>
              </fieldset>

              <fieldset className="fs">
                <legend>
                  <i>2</i>Your details {session?.user ? '(auto-filled)' : '(optional)'}
                </legend>
                <div className="fgrid">
                  <label className="fld">
                    Full name
                    <input
                      name="name"
                      maxLength={80}
                      placeholder={session?.user ? '' : 'Your name'}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </label>
                  <label className="fld">
                    Email
                    <input
                      name="email"
                      type="email"
                      maxLength={120}
                      placeholder={session?.user ? '' : 'you@example.com'}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </label>
                </div>
              </fieldset>

              <label className="chk">
                <input
                  type="checkbox"
                  name="agree"
                  required
                  checked={form.agree}
                  onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                />{' '}
                I have read the guidelines and agree to follow the hostel rules.
              </label>

              <div className="sum">
                <div>
                  <span className="sum-k">Accommodation charge</span>
                  <small>+ ₹300 refundable caution deposit, paid in cash on arrival</small>
                </div>
                <div className="sum-r">
                  <strong id="stayAmt">₹{fee}</strong>
                </div>
              </div>

              <button className="btn" type="submit" id="stayGo">
                Proceed to register
              </button>
              <p id="stayErr" className="err" role="alert">
                {err}
              </p>
            </form>
          </div>
        </div>
      </section>

      <section className="pg">
        <div className="wrap">
          <h2 className="rv">Accommodation</h2>
          <p className="sub rv">Out-of-town participants can stay on campus or nearby. Update the details for your venue.</p>
          <div className="grid">
            <article className="card rv" style={{ '--d': '0.00s' } as React.CSSProperties}>
              <em>On campus</em>
              <h3>Hostel rooms</h3>
              <p>
                Shared rooms for both days.
                <br /> Request at least a week before the symposium. Bring your college ID.
              </p>
              <p className="meta">Fee and availability</p>
            </article>
            <article className="card rv" style={{ '--d': '0.08s' } as React.CSSProperties}>
              <em>Nearby</em>
              <h3>Hotels and Lodges</h3>
              <p>Budget and mid-range options within a short ride of the venue. Add names and distances.</p>
              <p className="meta">Booking options near campus</p>
            </article>
            <article className="card rv" style={{ '--d': '0.16s' } as React.CSSProperties}>
              <em>Getting here</em>
              <h3>How to reach</h3>
              <p>Nearest railway station, airport and bus stop, with the best way to reach the college from each.</p>
              <p className="meta">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Department+of+Electronics+and+Communication+Engineering+NIT+Tiruchirappalli"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Maps →
                </a>
              </p>
            </article>
          </div>
        </div>
      </section>

      {widgetModal && (
        <dialog
          ref={dlgRef}
          className="wel reg-dlg"
          aria-labelledby="stayRegDlgT"
          onClick={(e) => {
            if (e.target === dlgRef.current) closeWidget();
          }}
          onCancel={(e) => {
            e.preventDefault();
            closeWidget();
          }}
        >
          <button className="wel-x" type="button" aria-label="Close registration" onClick={closeWidget}>
            &times;
          </button>
          <h2 id="stayRegDlgT">
            Register · Accommodation ({widgetModal.days} {widgetModal.days === 1 ? 'day' : 'days'})
          </h2>
          <div className="reg-dlg-bar">
            <span>From {widgetModal.arr} · Slow connection?</span>
            {widgetModal.url && (
              <a
                className="btn sm ghost reg-dlg-ext"
                href={widgetModal.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open directly
                <svg className="ar" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </a>
            )}
          </div>
          <div className="reg-dlg-body" dangerouslySetInnerHTML={{ __html: widgetModal.html }} />
        </dialog>
      )}
    </>
  );
}
