import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { StayRequest } from '@/models';
import { STAY_FEE } from '@/lib/probe-data';
import { makeId } from '@/lib/helpers';

const staySchema = z.object({
  n: z.string().trim().min(2).max(80),
  c: z.string().trim().min(2).max(100),
  roll: z.string().trim().min(1).max(30),
  dept: z.string().trim().min(1).max(60),
  y: z.string().trim().min(1).max(20),
  p: z.string().trim().regex(/^\+?[0-9]{10,14}$/, 'Invalid phone number.'),
  g: z.enum(['Male', 'Female']),
  reg: z.string().trim().min(3).max(30),
  arr: z.string().trim().min(2).max(40),
  days: z.coerce.number().int().min(1).max(3),
  en: z.string().trim().min(2).max(60),
  ep: z.string().trim().regex(/^\+?[0-9]{10,14}$/, 'Invalid emergency contact phone.'),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Please sign in first.' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = staySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid accommodation details.' }, { status: 400 });
  }

  await connectDB();
  const seq = (await StayRequest.countDocuments()) + 1;
  const stayId = makeId('STAY27', seq);
  const amount = STAY_FEE[parsed.data.days] || 200;
  const hostel = parsed.data.g === 'Male' ? 'Aquamarine A / Zircon (TBA)' : 'Opal Hostel (TBA)';

  await StayRequest.create({
    stayId,
    userEmail: session.user.email.toLowerCase(),
    name: parsed.data.n,
    college: parsed.data.c,
    roll: parsed.data.roll,
    dept: parsed.data.dept,
    year: parsed.data.y,
    phone: parsed.data.p,
    gender: parsed.data.g,
    probeRegId: parsed.data.reg,
    arrival: parsed.data.arr,
    days: parsed.data.days,
    hostel,
    emergencyName: parsed.data.en,
    emergencyPhone: parsed.data.ep,
    amount,
    status: 'Pending',
    paid: false,
  });

  return NextResponse.json({ ok: true, id: stayId, amount });
}
