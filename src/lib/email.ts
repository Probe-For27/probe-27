function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface AmbassadorEmailPayload {
  to: string;
  name: string;
  applicationId: string;
  college: string;
  city: string;
  dept: string;
  year: string;
  phone: string;
  contact2?: string;
}

/**
 * Sends a College Ambassador application confirmation email via Resend REST API.
 * Set `RESEND_API_KEY` (and optionally `RESEND_FROM_EMAIL`) in `.env.local`.
 */
export async function sendAmbassadorConfirmationEmail(payload: AmbassadorEmailPayload): Promise<{
  sent: boolean;
  error?: string;
}> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.warn('[Resend] RESEND_API_KEY is not set; skipping confirmation email.');
    return { sent: false, error: 'RESEND_API_KEY not configured' };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || 'PROBE 2027 <onboarding@resend.dev>';
  const safeName = escapeHtml(payload.name);
  const safeId = escapeHtml(payload.applicationId);
  const safeCollege = escapeHtml(payload.college);
  const safeCity = escapeHtml(payload.city);
  const safeDept = escapeHtml(payload.dept);
  const safeYear = escapeHtml(payload.year);
  const safePhone = escapeHtml(payload.phone);
  const safeContact2 = payload.contact2 ? escapeHtml(payload.contact2) : '—';

  const subject = `Application Received: PROBE 2027 College Ambassador (${payload.applicationId})`;

  const text = [
    `Hi ${payload.name},`,
    '',
    `Thank you for applying to become a PROBE 2027 College Ambassador! We have received your application (${payload.applicationId}) and it is currently under review.`,
    '',
    'Please wait while our team reviews applications and declares the results.',
    'If selected, you will receive a congratulations email and be added to our official College Ambassador WhatsApp group.',
    '',
    'Summary of your application:',
    `- Name: ${payload.name}`,
    `- Mobile (WhatsApp): ${payload.phone}`,
    `- Secondary Contact: ${payload.contact2 || '—'}`,
    `- College: ${payload.college}`,
    `- City: ${payload.city}`,
    `- Department: ${payload.dept}`,
    `- Year of Study: ${payload.year}`,
    '',
    'You can check your application status anytime on your PROBE 2027 profile page.',
    '',
    'Warm regards,',
    'Team PROBE 2027',
    'Department of ECE, NIT Tiruchirappalli',
  ].join('\n');

  const html = `
  <div style="font-family:Figtree,Arial,sans-serif;max-width:560px;margin:0 auto;padding:28px 24px;background:#070c24;color:#edf1ff;border-radius:16px;border:1px solid rgba(111,139,255,0.28);">
    <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#ffd970;font-weight:700;">PROBE 2027 · College Ambassador</p>
    <h1 style="margin:0 0 16px;font-size:24px;color:#ffffff;">Application Received</h1>
    <p style="margin:0 0 14px;line-height:1.6;color:#dfe5ff;">Hi <strong>${safeName}</strong>,</p>
    <p style="margin:0 0 14px;line-height:1.6;color:#dfe5ff;">
      Thank you for applying to be a <strong>PROBE 2027 College Ambassador</strong>!
      Your application (<strong>${safeId}</strong>) has been submitted and is currently <strong>Applied &amp; In Review</strong>.
    </p>
    <p style="margin:0 0 18px;line-height:1.6;color:#dfe5ff;">
      Please wait until we declare the results. If selected, you will receive a <strong>congratulations email</strong> and will be added to our official <strong>WhatsApp group</strong>.
    </p>
    <div style="padding:16px 18px;border-radius:12px;background:rgba(50,83,220,0.16);border:1px solid rgba(111,139,255,0.25);margin-bottom:20px;">
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#9eb2ff;font-weight:700;">Your Details</p>
      <p style="margin:4px 0;font-size:14px;color:#edf1ff;"><strong>Mobile (WhatsApp):</strong> ${safePhone}</p>
      <p style="margin:4px 0;font-size:14px;color:#edf1ff;"><strong>Contact 2:</strong> ${safeContact2}</p>
      <p style="margin:4px 0;font-size:14px;color:#edf1ff;"><strong>College:</strong> ${safeCollege} (${safeCity})</p>
      <p style="margin:4px 0;font-size:14px;color:#edf1ff;"><strong>Department:</strong> ${safeDept} · Year ${safeYear}</p>
    </div>
    <p style="margin:0;font-size:13px;color:#aeb7d6;">
      Warm regards,<br/>
      <strong style="color:#ffffff;">Team PROBE 2027</strong> · Department of ECE, NIT Tiruchirappalli
    </p>
  </div>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error('[Resend] Failed to send email:', res.status, errText);
      return { sent: false, error: `Resend HTTP ${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    console.error('[Resend] Error sending email:', err);
    return { sent: false, error: (err as Error).message || 'Network error' };
  }
}

export interface PasswordResetEmailPayload {
  to: string;
  name: string;
  resetUrl: string;
  isGoogleAccount?: boolean;
}

/**
 * Sends a password reset / set-password email via Resend REST API.
 * Works for both email/password accounts and Google-only accounts.
 */
export async function sendPasswordResetEmail(payload: PasswordResetEmailPayload): Promise<{
  sent: boolean;
  error?: string;
}> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.warn('[Resend] RESEND_API_KEY is not set; skipping password reset email.');
    return { sent: false, error: 'RESEND_API_KEY not configured' };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || 'PROBE 2027 <onboarding@resend.dev>';
  const safeName = escapeHtml(payload.name || 'Participant');
  const safeUrl = escapeHtml(payload.resetUrl);
  const title = payload.isGoogleAccount ? 'Set a Password for Your Account' : 'Reset Your Password';
  const subject = payload.isGoogleAccount
    ? 'PROBE 2027 · Create a password for your account'
    : 'PROBE 2027 · Reset your password';
  const intro = payload.isGoogleAccount
    ? 'You requested to set a password for your PROBE 2027 account. Once created, you can sign in using either Google or your email and password.'
    : 'We received a request to reset the password for your PROBE 2027 account. Click the button below to create a new password.';

  const text = [
    `Hi ${payload.name || 'Participant'},`,
    '',
    intro,
    '',
    `Create your new password here (link expires in 1 hour):`,
    payload.resetUrl,
    '',
    'If you did not request this, you can safely ignore this email—your account remains secure.',
    '',
    'Warm regards,',
    'Team PROBE 2027',
    'Department of ECE, NIT Tiruchirappalli',
  ].join('\n');

  const html = `
  <div style="font-family:Figtree,Arial,sans-serif;max-width:560px;margin:0 auto;padding:28px 24px;background:#070c24;color:#edf1ff;border-radius:16px;border:1px solid rgba(111,139,255,0.28);">
    <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#9eb2ff;font-weight:700;">PROBE 2027 · Account Security</p>
    <h1 style="margin:0 0 16px;font-size:24px;color:#ffffff;">${title}</h1>
    <p style="margin:0 0 14px;line-height:1.6;color:#dfe5ff;">Hi <strong>${safeName}</strong>,</p>
    <p style="margin:0 0 22px;line-height:1.6;color:#dfe5ff;">${intro}</p>
    <div style="margin:0 0 22px;">
      <a href="${safeUrl}" style="display:inline-block;padding:13px 24px;border-radius:999px;background:linear-gradient(135deg,#3253dc,#6f8bff);color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;">
        Create new password
      </a>
    </div>
    <p style="margin:0 0 10px;font-size:13px;line-height:1.5;color:#aeb7d6;">
      This link will expire in <strong>1 hour</strong> and can only be used once.
    </p>
    <p style="margin:0 0 18px;font-size:12.5px;line-height:1.5;color:#98a4d8;word-break:break-all;">
      If the button doesn&rsquo;t work, copy and paste this link into your browser:<br/>
      <a href="${safeUrl}" style="color:#9eb2ff;">${safeUrl}</a>
    </p>
    <p style="margin:0 0 16px;font-size:13px;color:#aeb7d6;">
      If you didn&rsquo;t request this, you can safely ignore this email.
    </p>
    <p style="margin:0;font-size:13px;color:#aeb7d6;">
      Warm regards,<br/>
      <strong style="color:#ffffff;">Team PROBE 2027</strong> · Department of ECE, NIT Tiruchirappalli
    </p>
  </div>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error('[Resend] Failed to send password reset email:', res.status, errText);
      return { sent: false, error: `Resend HTTP ${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    console.error('[Resend] Error sending password reset email:', err);
    return { sent: false, error: (err as Error).message || 'Network error' };
  }
}
