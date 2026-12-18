import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { Registration, Certificate } from '@/models';
import { bestWorkshopPrice, itemsClash, CLOSED_EVENTS } from '@/lib/probe-data';
import { getLiveSeatCounts, makeId } from '@/lib/helpers';

const regSchema = z.object({
  n: z.string().trim().min(2).max(80),
  c: z.string().trim().min(2).max(100),
  roll: z.string().trim().min(1).max(30),
  y: z.string().trim().min(1).max(20),
  dept: z.string().trim().min(1).max(60),
  p: z.string().trim().regex(/^\+?[0-9]{10,14}$/, 'Please enter a valid phone number.'),
  ev: z.array(z.string()).default([]),
  ws: z.array(z.string()).default([]),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Please sign in to register.' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = regSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid registration data.' }, { status: 400 });
  }

  const { ev, ws } = parsed.data;
  if (!ev.length && !ws.length) {
    return NextResponse.json({ ok: false, error: 'Please select at least one event or workshop.' }, { status: 400 });
  }

  const pickedAll = [...ev, ...ws];
  for (const name of pickedAll) {
    if (CLOSED_EVENTS[name]) {
      return NextResponse.json({ ok: false, error: `${name} registration is not open yet.` }, { status: 400 });
    }
  }

  // Schedule clash validation
  for (let i = 0; i < pickedAll.length; i++) {
    for (let j = i + 1; j < pickedAll.length; j++) {
      if (itemsClash(pickedAll[i], pickedAll[j])) {
        return NextResponse.json(
          { ok: false, error: `${pickedAll[i]} clashes with ${pickedAll[j]} in the schedule.` },
          { status: 400 }
        );
      }
    }
  }

  await connectDB();

  // Seat capacity validation
  const counts = await getLiveSeatCounts();
  for (const name of pickedAll) {
    const info = counts[name];
    if (info && info.n >= info.cap) {
      return NextResponse.json({ ok: false, error: `Sorry, ${name} is now full.` }, { status: 409 });
    }
  }

  const amount = ws.length ? bestWorkshopPrice(ws) : 0;
  const isFree = amount === 0;
  const seq = (await Registration.countDocuments()) + 1;
  const regId = makeId('PRB27', seq);
  const email = session.user.email.toLowerCase();

  await Registration.create({
    regId,
    userEmail: email,
    name: parsed.data.n,
    college: parsed.data.c,
    roll: parsed.data.roll,
    year: parsed.data.y,
    dept: parsed.data.dept,
    phone: parsed.data.p,
    events: ev,
    workshops: ws,
    amount,
    status: isFree ? 'Paid' : 'Pending',
    paid: isFree,
    cardSent: isFree,
  });

  // Ensure certificate placeholders exist for each item
  for (const item of ev) {
    await Certificate.updateOne(
      { userEmail: email, item },
      { $setOnInsert: { userEmail: email, item, type: 'event', released: false } },
      { upsert: true }
    );
  }
  for (const item of ws) {
    await Certificate.updateOne(
      { userEmail: email, item },
      { $setOnInsert: { userEmail: email, item, type: 'workshop', released: false } },
      { upsert: true }
    );
  }

  return NextResponse.json({ ok: true, id: regId, amount, paid: isFree });
}
