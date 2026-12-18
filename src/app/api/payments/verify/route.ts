import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import crypto from 'crypto';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { Registration, Order, StayRequest } from '@/models';
import { isRazorpayConfigured } from '@/lib/helpers';

const verifySchema = z.object({
  kind: z.enum(['reg', 'ord', 'stay']),
  id: z.string().min(1),
  order: z.string().min(1),
  payment: z.string().min(1),
  signature: z.string().default(''),
  mode: z.enum(['razorpay', 'local']).optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Invalid verification payload.' }, { status: 400 });
  }

  const { kind, id, order, payment, signature } = parsed.data;
  const email = session.user.email.toLowerCase();

  if (isRazorpayConfigured() && parsed.data.mode !== 'local') {
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(`${order}|${payment}`)
      .digest('hex');
    if (expected !== signature) {
      return NextResponse.json({ ok: false, error: 'Payment signature mismatch.' }, { status: 400 });
    }
  } else if (!order.startsWith('local_ord_')) {
    return NextResponse.json({ ok: false, error: 'Invalid local test order.' }, { status: 400 });
  }

  await connectDB();

  if (kind === 'reg') {
    const updated = await Registration.findOneAndUpdate(
      { regId: id, userEmail: email },
      { $set: { status: 'Paid', paid: true, cardSent: true, razorpayOrderId: order, razorpayPaymentId: payment } },
      { new: true }
    );
    if (!updated) return NextResponse.json({ ok: false, error: 'Registration not found.' }, { status: 404 });
  } else if (kind === 'ord') {
    const updated = await Order.findOneAndUpdate(
      { orderId: id, userEmail: email },
      { $set: { status: 'Paid', paid: true, razorpayOrderId: order, razorpayPaymentId: payment } },
      { new: true }
    );
    if (!updated) return NextResponse.json({ ok: false, error: 'Order not found.' }, { status: 404 });
  } else {
    const updated = await StayRequest.findOneAndUpdate(
      { stayId: id, userEmail: email },
      { $set: { status: 'Paid', paid: true, razorpayOrderId: order, razorpayPaymentId: payment } },
      { new: true }
    );
    if (!updated) return NextResponse.json({ ok: false, error: 'Stay request not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
