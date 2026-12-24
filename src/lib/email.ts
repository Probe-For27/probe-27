import QRCode from 'qrcode';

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
  whatsappGroupLink?: string;
}

const AMBASSADOR_QR_CID = 'ambassador-wa-qr';

/**
 * Sends a College Ambassador application confirmation email via Resend REST API.
 * Generates the WhatsApp group QR code dynamically from `WHATSAPP_GROUP_LINK`.
 * Set `RESEND_API_KEY` (and optionally `RESEND_FROM_EMAIL` and `WHATSAPP_GROUP_LINK`) in `.env.local`.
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

  const rawWaLink = (payload.whatsappGroupLink ?? process.env.WHATSAPP_GROUP_LINK ?? '').trim();
  const waLink = /^https?:\/\//i.test(rawWaLink) ? rawWaLink : '';
  const safeWaLink = waLink ? escapeHtml(waLink) : '';

  let qrAttachment: { filename: string; content: string; content_id: string } | null = null;
  if (waLink) {
    try {
      const qrBuffer = await QRCode.toBuffer(waLink, {
        type: 'png',
        width: 260,
        margin: 2,
        errorCorrectionLevel: 'M',
      });
      qrAttachment = {
        filename: 'whatsapp-group-qr.png',
        content: qrBuffer.toString('base64'),
        content_id: AMBASSADOR_QR_CID,
      };
    } catch (err) {
      console.warn('[Resend] Could not generate ambassador WhatsApp QR code:', (err as Error).message);
    }
  }

  const subject = `Confirmed: PROBE 2027 College Ambassador (${payload.applicationId})`;

  const text = [
    `Hi ${payload.name},`,
    '',
    `Your PROBE 2027 College Ambassador application (${payload.applicationId}) is confirmed!`,
    '',
    'Please join the WhatsApp group for further details using the QR code or the link below:',
    ...(waLink ? [`WhatsApp group link: ${waLink}`] : []),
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
    'You can view the WhatsApp QR code and group link anytime from your PROBE 2027 profile page.',
    '',
    'Warm regards,',
    'Team PROBE 2027',
    'Department of ECE, NIT Tiruchirappalli',
  ].join('\n');

  const waSectionHtml =
    qrAttachment || safeWaLink
      ? `
    <div style="padding:20px 18px;border-radius:14px;background:rgba(37,211,102,0.1);border:1px solid rgba(37,211,102,0.4);margin:0 0 20px;text-align:center;">
      <p style="margin:0 0 8px;font-size:15px;font-weight:700;color:#ffffff;">Please join the WhatsApp group for further details</p>
      ${
        qrAttachment
          ? `<div style="margin:12px auto;display:inline-block;padding:8px;background:#ffffff;border-radius:12px;">
               <img src="cid:${AMBASSADOR_QR_CID}" alt="PROBE Campus Ambassador WhatsApp group QR code" width="220" height="220" style="display:block;width:220px;height:220px;border-radius:8px;" />
             </div>
             <p style="margin:4px 0 14px;font-size:12.5px;color:#c9f7da;">Scan this QR code using the WhatsApp camera or tap the button below</p>`
          : ''
      }
      ${
        safeWaLink
          ? `<div style="margin:8px 0 10px;">
               <a href="${safeWaLink}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#25d366;color:#052612;text-decoration:none;font-weight:700;font-size:14.5px;">Join WhatsApp Group</a>
             </div>
             <p style="margin:0;font-size:12px;color:#aeb7d6;word-break:break-all;">
               Or open this link: <a href="${safeWaLink}" style="color:#7ef2a6;">${safeWaLink}</a>
             </p>`
          : ''
      }
    </div>`
      : '';

  const html = `
  <div style="font-family:Figtree,Arial,sans-serif;max-width:560px;margin:0 auto;padding:28px 24px;background:#070c24;color:#edf1ff;border-radius:16px;border:1px solid rgba(111,139,255,0.28);">
    <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#ffd970;font-weight:700;">PROBE 2027 · College Ambassador</p>
    <h1 style="margin:0 0 16px;font-size:24px;color:#ffffff;">Application Confirmed!</h1>
    <p style="margin:0 0 14px;line-height:1.6;color:#dfe5ff;">Hi <strong>${safeName}</strong>,</p>
    <p style="margin:0 0 18px;line-height:1.6;color:#dfe5ff;">
      Your <strong>PROBE 2027 College Ambassador</strong> application (<strong>${safeId}</strong>) is <strong>confirmed</strong>!
      <strong>Please join the WhatsApp group for further details.</strong>
    </p>
    ${waSectionHtml}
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
        ...(qrAttachment ? { attachments: [qrAttachment] } : {}),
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
