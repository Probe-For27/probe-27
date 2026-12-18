'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { STAY_FEE } from '@/lib/probe-data';
import { startPayment } from '@/lib/pay-client';

export function StayClient() {
  const { data: session } = useSession();
  const [form, setForm] = useState({
    fn: '',
    ln: '',
    c: '',
    roll: '',
    dept: '',
    y: '',
    e: '',
    p: '',
    g: '',
    reg: '',
    arr: '',
    days: '',
    en: '',
    ep: '',
    agree: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState<{ id: string; amount: number; msg: string; showBtn: boolean } | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!session?.user?.email) return;
    const email = session.user.email;
    const nm = String(session.user.name || '').trim().split(/\s+/);
    setForm((f) => ({
      ...f,
      e: email,
      fn: f.fn || nm[0] || '',
      ln: f.ln || nm.slice(1).join(' ') || '',
    }));

    fetch('/api/profile')
      .then((r) => r.json())
      .then((j) => {
        if (j?.ok && j.profile) {
          const parts = String(j.profile.name || '').trim().split(/\s+/);
          setForm((f) => ({
            ...f,
            e: email,
            fn: f.fn || parts[0] || '',
            ln: f.ln || parts.slice(1).join(' ') || '',
            c: f.c || j.profile.college || '',
            roll: f.roll || j.profile.roll || '',
            dept: f.dept || j.profile.dept || '',
            y: f.y || j.profile.year || '',
            p: f.p || j.profile.phone || '',
          }));
        }
      })
      .catch(() => {});
  }, [session?.user?.email, session?.user?.name]);

  const payStay = async (id: string) => {
    setPaying(true);
    try {
      await startPayment('stay', id);
      setDone((d) =>
        d
          ? {
              ...d,
              showBtn: false,
              msg: 'Payment received. Your accommodation is confirmed and now appears on your account page and admit card.',
            }
          : null
      );
    } catch (e: unknown) {
      const error = e as Error & { cancelled?: boolean };
      setDone((d) =>
        d
          ? {
              ...d,
              msg: error.cancelled
                ? 'Payment not completed. You can pay any time from your account page.'
                : error.message || 'Payment failed. Please try again.',
            }
          : null
      );
    }
    setPaying(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/stays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          n: `${form.fn} ${form.ln}`.trim(),
          c: form.c.trim(),
          roll: form.roll.trim(),
          dept: form.dept.trim(),
          y: form.y,
          p: form.p.replace(/[\s-]/g, ''),
          g: form.g,
          reg: form.reg.trim(),
          arr: form.arr,
          days: Number(form.days),
          en: form.en.trim(),
          ep: form.ep.replace(/[\s-]/g, ''),
        }),
      });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Could not submit. Please try again.');
      setDone({ id: j.id, amount: j.amount, msg: '', showBtn: true });
      payStay(j.id);
    } catch (x: unknown) {
      setErr((x as Error).message || 'Network error. Please try again.');
    }
    setSubmitting(false);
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
            <div className="gl-row">
              <h4>Caution deposit</h4>
              <div>
                <p className="gl-p">
                  <b>₹300</b> refundable deposit (cash only).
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
          <p className="stay-p rv">Accommodation is only for registered PROBE participants. Fill in the form below.</p>
          <div className="stay-inline rv">
            {!session?.user ? (
              <div id="stayGate">
                <p className="stay-p">Please sign in first. Accommodation is only for registered PROBE participants.</p>
                <Link className="btn" href="/login?next=%2Fstay%23apply">
                  Sign in to continue
                </Link>
              </div>
            ) : done ? (
              <div id="stayDone" className="stay-done">
                <h3>Request received</h3>
                <p>
                  Your request ID is <b id="stayId">{done.id}</b>. Complete your payment of <b id="stayPay">₹{done.amount}</b> to confirm your room. The ₹300 refundable deposit is paid in cash at the desk on arrival.
                </p>
                {done.showBtn && (
                  <button className="btn" type="button" id="stayPayNow" disabled={paying} onClick={() => payStay(done.id)}>
                    {paying ? 'Processing...' : 'Pay now'}
                  </button>
                )}
                <p id="stayPayMsg" className="stay-p">
                  {done.msg}
                </p>
              </div>
            ) : (
              <form id="stayF" className="stay-f" autoComplete="on" onSubmit={handleSubmit}>
                <fieldset className="fs">
                  <legend>
                    <i>1</i>Your details
                  </legend>
                  <div className="fgrid">
                    <label className="fld">
                      First name
                      <input name="fn" required maxLength={40} value={form.fn} onChange={(e) => setForm({ ...form, fn: e.target.value })} />
                    </label>
                    <label className="fld">
                      Last name
                      <input name="ln" required maxLength={40} value={form.ln} onChange={(e) => setForm({ ...form, ln: e.target.value })} />
                    </label>
                    <label className="fld">
                      College/University
                      <input name="c" required maxLength={100} value={form.c} onChange={(e) => setForm({ ...form, c: e.target.value })} />
                    </label>
                    <label className="fld">
                      Roll number
                      <input name="roll" required maxLength={20} placeholder="e.g. 108122024" value={form.roll} onChange={(e) => setForm({ ...form, roll: e.target.value })} />
                    </label>
                    <label className="fld">
                      Department
                      <input name="dept" required maxLength={60} list="deptList" placeholder="e.g. ECE" value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })} />
                      <datalist id="deptList">
                        <option value="ECE" />
                        <option value="EEE" />
                        <option value="CSE" />
                        <option value="IT" />
                        <option value="Mechanical" />
                        <option value="Civil" />
                        <option value="Chemical" />
                        <option value="Instrumentation" />
                        <option value="Production" />
                        <option value="Metallurgy" />
                      </datalist>
                    </label>
                    <label className="fld">
                      Year of study
                      <select name="y" required value={form.y} onChange={(e) => setForm({ ...form, y: e.target.value })}>
                        <option value="">Select</option>
                        <option>1</option>
                        <option>2</option>
                        <option>3</option>
                        <option>4</option>
                        <option>Other</option>
                      </select>
                    </label>
                    <label className="fld">
                      Email
                      <input name="e" type="email" readOnly value={form.e} />
                    </label>
                    <label className="fld">
                      Phone
                      <input name="p" type="tel" required maxLength={15} pattern="[0-9+ ]{10,15}" placeholder="+91 xxxxx xxxxx" value={form.p} onChange={(e) => setForm({ ...form, p: e.target.value })} />
                    </label>
                  </div>
                </fieldset>

                <fieldset className="fs">
                  <legend>
                    <i>2</i>Stay details
                  </legend>
                  <div className="fgrid">
                    <label className="fld">
                      Gender
                      <select name="g" required value={form.g} onChange={(e) => setForm({ ...form, g: e.target.value })}>
                        <option value="">Select</option>
                        <option>Male</option>
                        <option>Female</option>
                      </select>
                    </label>
                    <label className="fld">
                      PROBE Registration ID
                      <input name="reg" required maxLength={30} placeholder="PRB27-0001-ABCD" value={form.reg} onChange={(e) => setForm({ ...form, reg: e.target.value })} />
                    </label>
                    <label className="fld">
                      Arrival date
                      <select name="arr" required value={form.arr} onChange={(e) => setForm({ ...form, arr: e.target.value })}>
                        <option value="">Select</option>
                        <option>3 Feb 2027</option>
                        <option>4 Feb 2027</option>
                        <option>5 Feb 2027</option>
                        <option>6 Feb 2027</option>
                      </select>
                    </label>
                    <label className="fld">
                      Number of days
                      <select name="days" required value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })}>
                        <option value="">Select</option>
                        <option value="1">1 day · ₹200</option>
                        <option value="2">2 days · ₹300</option>
                        <option value="3">3 days · ₹400</option>
                      </select>
                    </label>
                  </div>
                </fieldset>

                <fieldset className="fs">
                  <legend>
                    <i>3</i>Emergency contact
                  </legend>
                  <div className="fgrid">
                    <label className="fld">
                      Contact name
                      <input name="en" required minLength={2} maxLength={60} value={form.en} onChange={(e) => setForm({ ...form, en: e.target.value })} />
                    </label>
                    <label className="fld">
                      Contact phone
                      <input name="ep" type="tel" required maxLength={15} pattern="[0-9+ ]{10,15}" value={form.ep} onChange={(e) => setForm({ ...form, ep: e.target.value })} />
                    </label>
                  </div>
                </fieldset>

                <label className="chk">
                  <input type="checkbox" name="agree" required checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} /> I have read the guidelines and agree to follow the hostel rules.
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

                <button className="btn" type="submit" id="stayGo" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit request'}
                </button>
                <p id="stayErr" className="err" role="alert">
                  {err}
                </p>
              </form>
            )}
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
    </>
  );
}
