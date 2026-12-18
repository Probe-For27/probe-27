import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { Certificate, Registration, User } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const email = session.user.email.toLowerCase();
  await connectDB();

  const [user, certs, regs] = await Promise.all([
    User.findOne({ email }).lean(),
    Certificate.find({ userEmail: email }).lean(),
    Registration.find({ userEmail: email, paid: true }).lean(),
  ]);

  const certMap = new Map(certs.map((c) => [c.item, c]));
  const combined: { item: string; type: 'workshop' | 'event'; released: boolean; link?: string; issuedAt?: string }[] = [];

  for (const c of certs) {
    combined.push({
      item: c.item,
      type: c.type,
      released: c.released,
      link: c.link || '',
      issuedAt: c.issuedAt || '',
    });
  }

  // Include any paid registration items not yet in Certificate collection
  for (const r of regs) {
    for (const ev of r.events || []) {
      if (!certMap.has(ev)) {
        combined.push({ item: ev, type: 'event', released: false });
        certMap.set(ev, null as never);
      }
    }
    for (const ws of r.workshops || []) {
      if (!certMap.has(ws)) {
        combined.push({ item: ws, type: 'workshop', released: false });
        certMap.set(ws, null as never);
      }
    }
  }

  return NextResponse.json({
    ok: true,
    name: user?.name || session.user.name || email,
    college: user?.college || '',
    certs: combined,
  });
}
