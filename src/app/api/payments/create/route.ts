import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import crypto from 'crypto';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { Registration, Order, StayRequest } from '@/models';
import { isRazorpayConfigured } from '@/lib/helpers';

const createSchema = z.object({
  kind: z.enum(['reg', 'ord', 'stay']),
  id: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Please sign in to pay.' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid payment request.' }, { status: 400 });
  }

  const email = session.user.email.toLowerCase();
  const { kind, id } = parsed.data;
  await connectDB();

  let amountInr = 0;
  let desc = '';
  let name = session.user.name || '';
  let phone = '';

  if (kind === 'reg') {
    const doc = await Registration.findOne({ regId: id, userEmail: email });
    if (!doc) return NextResponse.json({ ok: false, error: 'Registration not found.' }, { status: 404 });
    if (doc.paid) return NextResponse.json({ ok: false, error: 'Already paid.' }, { status: 400 });
    amountInr = doc.amount;
    desc = `PROBE 2027 Registration ${doc.regId}`;
    name = doc.name;
    phone = doc.phone;
  } else if (kind === 'ord') {
    const doc = await Order.findOne({ orderId: id, userEmail: email });
    if (!doc) return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
    if (doc.paid) return NextResponse.json({ ok: false, error: 'Already paid.' }, { status: 400 });
    amountInr = doc.total;
    desc = `PROBE 2027 Shop Order ${doc.orderId}`;
    name = doc.name;
    phone = doc.phone;
  } else {
    const doc = await StayRequest.findOne({ stayId: id, userEmail: email });
    if (!doc) return NextResponse.json({ ok: false, error: 'Stay request not found.' }, { status: 404 });
    if (doc.paid) return NextResponse.json({ ok: false, error: 'Already paid.' }, { status: 400 });
    amountInr = doc.amount;
    desc = `PROBE 2027 Accommodation ${doc.stayId}`;
    name = doc.name;
    phone = doc.phone;
  }

  if (!isRazorpayConfigured()) {
    const orderId = 'local_ord_' + crypto.randomBytes(6).toString('hex');
    return NextResponse.json({
      ok: true,
      mode: 'local',
      order: orderId,
      amount: amountInr * 100,
      currency: 'INR',
      desc,
      name,
      email,
      phone,
    });
  }

  const keyId = process.env.RAZORPAY_KEY_ID!;
  const keySecret = process.env.RAZORPAY_KEY_SECRET!;
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

  const rpRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountInr * 100,
      currency: 'INR',
      receipt: id,
      notes: { kind, id, email },
    }),
  });

  const rpData = await rpRes.json();
  if (!rpRes.ok || !rpData.id) {
    return NextResponse.json({ ok: false, error: 'Could not initialize Razorpay order.' }, { status: 502 });
  }

  return NextResponse.json({
    ok: true,
    mode: 'razorpay',
    key: keyId,
    order: rpData.id,
    amount: rpData.amount,
    currency: 'INR',
    desc,
    name,
    email,
    phone,
  });
}
