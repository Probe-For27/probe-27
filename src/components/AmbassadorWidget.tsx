'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

export interface AmbassadorApp {
  id: string;
  name: string;
  phone: string;
  contact2: string;
  college: string;
  city: string;
  dept: string;
  year: string;
  promotionIdea?: string;
  status: string;
  emailSent: boolean;
  time: string;
}

interface AmbassadorPrefill {
  name: string;
  email: string;
  phone: string;
  college: string;
  city: string;
  dept: string;
  year: string;
}

type ModalStep = 'invite' | 'form' | 'done';

const TEN_DIGIT_PHONE = /^\d{10}$/;

function normalizePrefillPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.slice(0, 10);
}

function sanitizePhoneInput(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 10);
}

export function AmbassadorWidget() {
  const { data: session, status } = useSession();
  const [application, setApplication] = useState<AmbassadorApp | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<ModalStep>('invite');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    contact2: '',
    college: '',
    city: '',
    dept: '',
    year: '',
    promotionIdea: '',
  });
  const [prefillEmail, setPrefillEmail] = useState('');
  const [whatsappGroupLink, setWhatsappGroupLink] = useState('');
  const [whatsappQrDataUrl, setWhatsappQrDataUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState('');
  const [emailSent, setEmailSent] = useState<boolean | null>(null);
  const dlgRef = useRef<HTMLDialogElement>(null);

  const applyPrefill = useCallback((prefill: AmbassadorPrefill | null) => {
    if (!prefill) return;
    if (prefill.email) setPrefillEmail(prefill.email);
    setForm((f) => ({
      ...f,
      name: f.name || prefill.name || '',
      phone: f.phone || (prefill.phone ? normalizePrefillPhone(prefill.phone) : ''),
      college: f.college || prefill.college || '',
      city: f.city || prefill.city || '',
      dept: f.dept || prefill.dept || '',
      year: f.year || prefill.year || '',
    }));
  }, []);

  const fetchState = useCallback(
    async (maybeAutoOpen: boolean) => {
      try {
        const res = await fetch('/api/ambassador', { cache: 'no-store' });
        const data = await res.json();
        if (!data?.ok) return;

        setApplication(data.application || null);
        if (data.whatsappGroupLink) setWhatsappGroupLink(data.whatsappGroupLink);
        if (data.whatsappQrDataUrl) setWhatsappQrDataUrl(data.whatsappQrDataUrl);
        applyPrefill(data.prefill || null);
        setLoaded(true);

        const email = session?.user?.email?.toLowerCase();
        const urlWantsOpen =
          typeof window !== 'undefined' &&
          new URLSearchParams(window.location.search).get('ambassador') === '1';

        if (data.application) {
          return;
        }

        if (urlWantsOpen) {
          setStep(data.signedIn ? 'form' : 'invite');
          setOpen(true);
          return;
        }

        if (maybeAutoOpen && data.signedIn && email) {
          try {
            if (!sessionStorage.getItem(`probeCaDismissed:${email}`)) {
              setStep('invite');
              setOpen(true);
            }
          } catch {
            setStep('invite');
            setOpen(true);
          }
        }
      } catch {
        setLoaded(true);
      }
    },
    [applyPrefill, session?.user?.email]
  );

  useEffect(() => {
    if (status === 'loading') return;
    fetchState(status === 'authenticated');
  }, [status, session?.user?.email, fetchState]);

  useEffect(() => {
    const onOpenEvent = () => {
      setErr('');
      if (application) {
        if (!whatsappQrDataUrl || !whatsappGroupLink) fetchState(false);
        setStep('done');
      } else if (status === 'authenticated') {
        fetchState(false);
        setStep('form');
      } else {
        setStep('invite');
      }
      setOpen(true);
    };
    window.addEventListener('probe:open-ambassador', onOpenEvent);
    return () => window.removeEventListener('probe:open-ambassador', onOpenEvent);
  }, [application, status, fetchState, whatsappQrDataUrl, whatsappGroupLink]);

  useEffect(() => {
    const d = dlgRef.current;
    if (!d) return;
    if (open) {
      if (!d.open) d.showModal();
      requestAnimationFrame(() => d.classList.add('on'));
    }
  }, [open]);

  const closeModal = () => {
    const email = session?.user?.email?.toLowerCase();
    if (email && !application) {
      try {
        sessionStorage.setItem(`probeCaDismissed:${email}`, '1');
      } catch {
        // ignore
      }
    }
    const d = dlgRef.current;
    if (d) {
      d.classList.remove('on');
      setTimeout(() => {
        if (d.open) d.close();
        setOpen(false);
      }, 220);
    } else {
      setOpen(false);
    }
  };

  const openFromFab = () => {
    setErr('');
    if (application) {
      if (!whatsappQrDataUrl || !whatsappGroupLink) fetchState(false);
      setStep('done');
    } else {
      if (status === 'authenticated') fetchState(false);
      setStep('invite');
    }
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const phone = form.phone.trim();
    const contact2 = form.contact2.trim();
    if (!TEN_DIGIT_PHONE.test(phone)) {
      setErr('Contact 1 must be a 10-digit number without country code.');
      return;
    }
    if (contact2 && !TEN_DIGIT_PHONE.test(contact2)) {
      setErr('Contact 2 must be a 10-digit number without country code.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/ambassador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, phone, contact2 }),
      });
      const data = await res.json();
      if (!data?.ok) {
        if (data?.application) {
          setApplication(data.application);
          if (data.whatsappGroupLink) setWhatsappGroupLink(data.whatsappGroupLink);
          if (data.whatsappQrDataUrl) setWhatsappQrDataUrl(data.whatsappQrDataUrl);
          setStep('done');
          window.dispatchEvent(new CustomEvent('probe:ambassador-updated', { detail: data.application }));
        } else {
          setErr(data?.error || 'Could not submit application. Please try again.');
        }
      } else {
        setApplication(data.application);
        if (data.whatsappGroupLink) setWhatsappGroupLink(data.whatsappGroupLink);
        if (data.whatsappQrDataUrl) setWhatsappQrDataUrl(data.whatsappQrDataUrl);
        setEmailSent(Boolean(data.emailSent));
        setStep('done');
        window.dispatchEvent(new CustomEvent('probe:ambassador-updated', { detail: data.application }));
      }
    } catch {
      setErr('Network error. Please try again.');
    }
    setSubmitting(false);
  };

  const badgeText =
    application?.status === 'Selected'
      ? 'Ambassador · Selected'
      : application?.status === 'Rejected'
        ? 'Ambassador · Closed'
        : 'Ambassador · Confirmed';

  return (
    <>
      <button
        type="button"
        className={`ca-fab${application ? ' applied' : ''}`}
        aria-label={application ? `College Ambassador status: ${badgeText}` : 'Apply for college ambassador'}
        onClick={openFromFab}
      >
        <span className="ca-dot" aria-hidden="true" />
        <span className="ca-fab-txt">
          {application ? badgeText : 'Apply for college ambassador'}
        </span>
      </button>

      {open && (
        <dialog
          ref={dlgRef}
          className="wel reg-dlg ca-dlg"
          aria-labelledby="caDlgTitle"
          onClick={(e) => {
            if (e.target === dlgRef.current) closeModal();
          }}
          onCancel={(e) => {
            e.preventDefault();
            closeModal();
          }}
        >
          <button className="wel-x" type="button" aria-label="Close" onClick={closeModal}>
            &times;
          </button>

          {step === 'invite' && (
            <div className="ca-invite">
              <span className="wel-badge ca-badge">PROBE 2027 Campus Program</span>
              <h2 id="caDlgTitle">Apply for College Ambassador</h2>
              <p className="ca-copy">
                Represent PROBE 2027 at your campus, help spread the word about workshops and events, and earn exclusive perks and certificates.
                {status === 'authenticated'
                  ? ' We’ll auto-fill details already in your profile and just ask for the remaining information.'
                  : ' Sign in to continue—we’ll reuse your profile details automatically.'}
              </p>
              <div className="wel-cta ca-cta">
                {status === 'authenticated' ? (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setErr('');
                      setStep('form');
                    }}
                  >
                    Continue
                  </button>
                ) : (
                  <Link
                    className="btn"
                    href="/login?next=%2F%3Fambassador%3D1"
                    onClick={closeModal}
                  >
                    Sign in to continue
                  </Link>
                )}
                <button type="button" className="btn ghost" onClick={closeModal}>
                  Close
                </button>
              </div>
            </div>
          )}

          {step === 'form' && (
            <div>
              <span className="wel-badge ca-badge">College Ambassador Application</span>
              <h2 id="caDlgTitle">Complete your details</h2>
              <p className="ca-note">
                Saved profile details are auto-filled and remain editable (except email). Any missing profile fields will be saved to your profile when you submit.
              </p>
              <form className="ca-form" onSubmit={handleSubmit}>
                <div className="ca-grid">
                  <label className="fld">
                    Name *
                    <input
                      name="name"
                      required
                      minLength={2}
                      maxLength={80}
                      placeholder="Full name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </label>
                  <label className="fld">
                    <span>Email</span>
                    <input
                      name="email"
                      type="email"
                      readOnly
                      aria-readonly="true"
                      autoComplete="email"
                      value={prefillEmail || session?.user?.email || ''}
                    />
                    <small className="ca-hint">Linked to your signed-in account (non-editable)</small>
                  </label>
                  <label className="fld">
                    <span>Contact 1 (WhatsApp) *</span>
                    <input
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      required
                      minLength={10}
                      maxLength={10}
                      pattern="[0-9]{10}"
                      title="Enter a 10-digit mobile number without country code"
                      placeholder="9876543210"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: sanitizePhoneInput(e.target.value) })}
                    />
                    <small className="ca-hint">10-digit number without country code (e.g. 9876543210)</small>
                  </label>
                  <label className="fld">
                    <span>Contact 2 (optional)</span>
                    <input
                      name="contact2"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      minLength={10}
                      maxLength={10}
                      pattern="[0-9]{10}"
                      title="Enter a 10-digit contact number without country code"
                      placeholder="9876543210"
                      value={form.contact2}
                      onChange={(e) => setForm({ ...form, contact2: sanitizePhoneInput(e.target.value) })}
                    />
                    <small className="ca-hint">10-digit number without country code (optional)</small>
                  </label>
                  <label className="fld">
                    College name *
                    <input
                      name="college"
                      required
                      minLength={2}
                      maxLength={120}
                      placeholder="Your college or university"
                      value={form.college}
                      onChange={(e) => setForm({ ...form, college: e.target.value })}
                    />
                  </label>
                  <label className="fld">
                    City of college *
                    <input
                      name="city"
                      required
                      minLength={2}
                      maxLength={80}
                      placeholder="e.g. Tiruchirappalli"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                    />
                  </label>
                  <label className="fld">
                    Dept *
                    <input
                      name="dept"
                      required
                      maxLength={60}
                      list="caDeptList"
                      placeholder="e.g. ECE"
                      value={form.dept}
                      onChange={(e) => setForm({ ...form, dept: e.target.value })}
                    />
                    <datalist id="caDeptList">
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
                    Year of study *
                    <select
                      name="year"
                      required
                      value={form.year}
                      onChange={(e) => setForm({ ...form, year: e.target.value })}
                    >
                      <option value="">Select</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                </div>

                <label className="fld">
                  What do you think is the most effective way to promote events and workshops? *
                  <textarea
                    name="promotionIdea"
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={4}
                    placeholder="Share your strategy for reaching students on campus and online..."
                    value={form.promotionIdea}
                    onChange={(e) => setForm({ ...form, promotionIdea: e.target.value })}
                  />
                </label>

                {err && (
                  <p className="err" role="alert" style={{ margin: 0 }}>
                    {err}
                  </p>
                )}

                <div className="wel-cta ca-cta">
                  <button type="submit" className="btn" disabled={submitting}>
                    {submitting ? 'Submitting…' : 'Submit application'}
                  </button>
                  <button type="button" className="btn ghost" onClick={closeModal} disabled={submitting}>
                    Close
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 'done' && application && (
            <div className="ca-done">
              <span className="wel-badge ca-badge">
                {application.status === 'Selected'
                  ? 'Selected'
                  : application.status === 'Rejected'
                    ? 'Application closed'
                    : 'Confirmed'}
              </span>
              <h2 id="caDlgTitle">Application confirmed!</h2>
              <p className="ca-copy">
                Application ID: <strong>{application.id}</strong>
                <br />
                <strong>Please join the WhatsApp group for further details using the QR code or link below.</strong>
              </p>
              <div className="ca-wa-box">
                {whatsappQrDataUrl && (
                  <>
                    <div className="ca-wa-qr-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="ca-wa-qr"
                        src={whatsappQrDataUrl}
                        alt="PROBE Campus Ambassador WhatsApp group QR code"
                      />
                    </div>
                    <p className="ca-wa-caption">Scan this QR code using the WhatsApp camera or tap the button below</p>
                  </>
                )}
                {whatsappGroupLink && (
                  <>
                    <a
                      className="btn ca-wa-btn"
                      href={whatsappGroupLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Join WhatsApp Group
                    </a>
                    <a
                      className="ca-wa-link"
                      href={whatsappGroupLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {whatsappGroupLink}
                    </a>
                  </>
                )}
              </div>
              {emailSent === false && (
                <p className="ca-note" style={{ color: '#ffe49a' }}>
                  Your application is saved, though the confirmation email could not be sent right now.
                </p>
              )}
              {emailSent === true && (
                <p className="ca-note" style={{ color: '#9ff5c8' }}>
                  Confirmation email with the WhatsApp group QR and link sent to {session?.user?.email}.
                </p>
              )}
              <div className="wel-cta ca-cta">
                <Link className="btn" href="/login#account" onClick={closeModal}>
                  View in profile
                </Link>
                <button type="button" className="btn ghost" onClick={closeModal}>
                  Close
                </button>
              </div>
            </div>
          )}

          {!loaded && step === 'invite' && null}
        </dialog>
      )}
    </>
  );
}
