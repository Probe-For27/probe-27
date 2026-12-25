import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { matchKonfhubTicketName, safeHttpUrl } from '@/lib/konfhub';
import { Certificate, KonfhubTicket, WebhookLog } from '@/models';

export const dynamic = 'force-dynamic';

type AnyRecord = Record<string, unknown>;

function asRecord(value: unknown): AnyRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as AnyRecord) : null;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asNumber(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.KONFHUB_WEBHOOK_SECRET?.trim();
  if (!secret) return true; // Optional: set KONFHUB_WEBHOOK_SECRET in .env.local to enforce

  const headerSecret =
    req.headers.get('x-webhook-secret') ||
    req.headers.get('x-konfhub-secret') ||
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    '';
  const querySecret = req.nextUrl.searchParams.get('secret') || '';

  return headerSecret === secret || querySecret === secret;
}

async function ensureCertificates(email: string, kind: 'workshop' | 'combo' | 'event' | 'other', items: string[]) {
  if (!email || (kind !== 'workshop' && kind !== 'combo' && kind !== 'event')) return;
  const certType: 'workshop' | 'event' = kind === 'event' ? 'event' : 'workshop';
  for (const item of items) {
    if (!item) continue;
    await Certificate.updateOne(
      { userEmail: email, item },
      { $setOnInsert: { userEmail: email, item, type: certType, released: false } },
      { upsert: true }
    );
  }
}

async function processRegistrationPayload(
  webhookId: string,
  eventAt: Date | undefined,
  attendee: AnyRecord
): Promise<{ bookingId: string; userEmail: string; note: string }> {
  const bookingId = asString(attendee['Booking Id']);
  const userEmail = asString(attendee['Email Address']).toLowerCase();
  const attendeeName = asString(attendee['Name']);
  const buyerEmail = asString(attendee['Buyer Email']).toLowerCase();
  const buyerName = asString(attendee['Buyer Name']);
  const teamName = asString(attendee['Team Name']);
  const parentBookingId = asString(attendee['Parent Booking Id']);
  const parentTicketName = asString(attendee['Parent Ticket Name']);

  const ticketDetails = asRecord(attendee['Ticket Details']);
  const ticketName = asString(ticketDetails?.['Ticket Name']);
  const ticketPrice = asNumber(ticketDetails?.['Ticket Price']);

  const amountDetails = asRecord(attendee['Amount Details']);
  const amountPaid = asNumber(amountDetails?.['Amount Paid']);
  const currency = asString(amountDetails?.['Currency']) || 'INR';
  const paymentId = asString(amountDetails?.['Payment ID']) || asString(attendee['payment_id']);

  const ticketUrl = safeHttpUrl(attendee['Ticket URL']);
  const invoiceUrl = safeHttpUrl(attendee['Invoice URL']);

  if (!bookingId || !userEmail || !ticketName) {
    return {
      bookingId,
      userEmail,
      note: 'Skipped: missing Booking Id, Email Address, or Ticket Name',
    };
  }

  const match = matchKonfhubTicketName(ticketName);

  await KonfhubTicket.findOneAndUpdate(
    { bookingId },
    {
      $set: {
        userEmail,
        attendeeName,
        ...(buyerEmail ? { buyerEmail } : {}),
        ...(buyerName ? { buyerName } : {}),
        ticketName,
        ticketKind: match.kind,
        items: match.items,
        ticketPrice,
        amountPaid,
        currency,
        paymentId,
        ...(teamName ? { teamName } : {}),
        ...(parentBookingId ? { parentBookingId } : {}),
        ...(parentTicketName ? { parentTicketName } : {}),
        ...(ticketUrl ? { ticketUrl } : {}),
        ...(invoiceUrl ? { invoiceUrl } : {}),
        ...(eventAt ? { eventAt } : {}),
        lastWebhookId: webhookId,
        status: 'Active',
      },
      $setOnInsert: {
        bookingId,
        checkedIn: false,
      },
    },
    { upsert: true, new: true }
  );

  await ensureCertificates(userEmail, match.kind, match.items);

  // Process any bundled add-on tickets
  const addons = Array.isArray(attendee['Addon Details']) ? attendee['Addon Details'] : [];
  let addonCount = 0;
  for (const rawAddon of addons) {
    const addon = asRecord(rawAddon);
    if (!addon) continue;
    const addonBookingId = asString(addon['Booking Id']);
    const addonEmail = (asString(addon['Email Address']) || userEmail).toLowerCase();
    const addonName = asString(addon['Name']) || attendeeName;
    const addonTicket = asRecord(addon['Ticket Details']);
    const addonTicketName = asString(addonTicket?.['Ticket Name']);
    const addonPrice = asNumber(addonTicket?.['Ticket Price']);

    if (!addonBookingId || !addonEmail || !addonTicketName) continue;

    const addonMatch = matchKonfhubTicketName(addonTicketName);
    await KonfhubTicket.findOneAndUpdate(
      { bookingId: addonBookingId },
      {
        $set: {
          userEmail: addonEmail,
          attendeeName: addonName,
          ticketName: addonTicketName,
          ticketKind: addonMatch.kind === 'other' ? 'addon' : addonMatch.kind,
          items: addonMatch.items,
          ticketPrice: addonPrice,
          amountPaid: addonPrice,
          currency,
          paymentId,
          parentBookingId: bookingId,
          parentTicketName: ticketName,
          ...(eventAt ? { eventAt } : {}),
          lastWebhookId: webhookId,
          status: 'Active',
        },
        $setOnInsert: {
          bookingId: addonBookingId,
          checkedIn: false,
        },
      },
      { upsert: true, new: true }
    );
    await ensureCertificates(addonEmail, addonMatch.kind, addonMatch.items);
    addonCount++;
  }

  return {
    bookingId,
    userEmail,
    note: `Saved ticket "${ticketName}" (${match.kind})${addonCount ? ` + ${addonCount} add-on(s)` : ''}`,
  };
}

async function processCheckUpdate(
  webhookId: string,
  eventType: 'check_in' | 'check_out',
  updates: AnyRecord
): Promise<{ bookingId: string; userEmail: string; note: string }> {
  const bookingId = asString(updates['Booking Id']);
  const userEmail = asString(updates['Email Address']).toLowerCase();
  const checkTime = asString(updates['CheckIn Time']);
  const checkinName = asString(updates['Checkin Name']);

  if (!bookingId) {
    return { bookingId, userEmail, note: `Skipped ${eventType}: missing Booking Id` };
  }

  const patch: AnyRecord = {
    lastWebhookId: webhookId,
    ...(checkinName ? { lastCheckinName: checkinName } : {}),
  };

  if (eventType === 'check_in') {
    patch.checkedIn = true;
    if (checkTime) patch.lastCheckInTime = checkTime;
  } else {
    patch.checkedIn = false;
    if (checkTime) patch.lastCheckOutTime = checkTime;
  }

  const updated = await KonfhubTicket.findOneAndUpdate(
    { bookingId },
    { $set: patch },
    { new: true }
  );

  return {
    bookingId,
    userEmail: updated?.userEmail || userEmail,
    note: updated
      ? `Updated ${eventType} for ${bookingId}`
      : `No ticket found yet for ${eventType} (${bookingId})`,
  };
}

async function handleWebhook(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized webhook' }, { status: 401 });
  }

  const rawBody =
    req.method === 'GET' || req.method === 'HEAD' ? '' : await req.text().catch(() => '');

  let parsedBody: unknown = null;
  if (rawBody) {
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      parsedBody = rawBody;
    }
  }

  const payloadObj = asRecord(parsedBody);
  const webhookId = asString(payloadObj?.['Id']) || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const moduleName = asString(payloadObj?.['Module']);
  const eventType = asString(payloadObj?.['Event Type']);
  const eventAtMs = asNumber(payloadObj?.['Event At']);
  const eventAt = eventAtMs > 0 ? new Date(eventAtMs) : undefined;
  const dataObj = asRecord(payloadObj?.['Data']);
  const receivedAt = new Date().toISOString();

  let processed = false;
  let bookingId = '';
  let userEmail = '';
  let note = 'Logged only';

  if (req.method === 'POST' && payloadObj) {
    try {
      await connectDB();

      if (eventType === 'registration') {
        const rawAttendees = dataObj?.['Attendee Details'];
        const attendees: AnyRecord[] = Array.isArray(rawAttendees)
          ? rawAttendees.map(asRecord).filter((a): a is AnyRecord => Boolean(a))
          : asRecord(rawAttendees)
            ? [asRecord(rawAttendees)!]
            : [];

        if (attendees.length > 0) {
          const results = [];
          for (const attendee of attendees) {
            results.push(await processRegistrationPayload(webhookId, eventAt, attendee));
          }
          const saved = results.filter((r) => r.bookingId && r.userEmail);
          bookingId = saved.map((r) => r.bookingId).join(', ');
          userEmail = saved[0]?.userEmail || '';
          note = results.map((r) => r.note).join(' | ');
          processed = saved.length > 0;
        } else {
          note = 'Skipped registration: missing Data["Attendee Details"]';
        }
      } else if (eventType === 'check_in') {
        const updates = asRecord(dataObj?.['Check In Updates']);
        if (updates) {
          const result = await processCheckUpdate(webhookId, 'check_in', updates);
          bookingId = result.bookingId;
          userEmail = result.userEmail;
          note = result.note;
          processed = Boolean(result.bookingId);
        } else {
          note = 'Skipped check_in: missing Data["Check In Updates"]';
        }
      } else if (eventType === 'check_out') {
        const updates = asRecord(dataObj?.['Check Out Updates']);
        if (updates) {
          const result = await processCheckUpdate(webhookId, 'check_out', updates);
          bookingId = result.bookingId;
          userEmail = result.userEmail;
          note = result.note;
          processed = Boolean(result.bookingId);
        } else {
          note = 'Skipped check_out: missing Data["Check Out Updates"]';
        }
      }

      await WebhookLog.create({
        webhookId,
        eventType,
        module: moduleName,
        bookingId,
        userEmail,
        processed,
        note,
        payload: parsedBody,
      });
    } catch (err) {
      console.error('[Webhook] Failed to process payload:', err);
      note = `Error: ${(err as Error).message || 'Processing failed'}`;
      return NextResponse.json(
        { ok: false, id: webhookId, error: note },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({
    ok: true,
    id: webhookId,
    eventType,
    processed,
    bookingId: bookingId || undefined,
    note,
    receivedAt,
  });
}

export const GET = handleWebhook;
export const POST = handleWebhook;
export const PUT = handleWebhook;
export const PATCH = handleWebhook;
export const DELETE = handleWebhook;
