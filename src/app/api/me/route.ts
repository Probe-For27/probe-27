import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { Registration, Order, StayRequest, CampusAmbassador } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const email = session.user.email.toLowerCase();
  await connectDB();

  const [regs, orders, stays, ambassador] = await Promise.all([
    Registration.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
    Order.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
    StayRequest.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
    CampusAmbassador.findOne({ userEmail: email }).lean(),
  ]);

  return NextResponse.json({
    ok: true,
    regs: regs.map((r) => ({
      id: r.regId,
      events: (r.events || []).join(', '),
      workshops: (r.workshops || []).join(', '),
      total: r.amount,
      status: r.status,
      paid: r.paid,
      card: r.cardSent,
      time: r.createdAt?.toISOString() || '',
    })),
    orders: orders.map((o) => ({
      id: o.orderId,
      items: o.itemsSummary,
      total: o.total,
      status: o.status,
      paid: o.paid,
      time: o.createdAt?.toISOString() || '',
    })),
    stays: stays.map((s) => ({
      id: s.stayId,
      hostel: s.hostel,
      arrival: s.arrival,
      days: s.days,
      amount: s.amount,
      status: s.status,
      paid: s.paid,
      time: s.createdAt?.toISOString() || '',
    })),
    ambassador: ambassador
      ? {
          id: ambassador.applicationId,
          name: ambassador.name,
          phone: ambassador.phone,
          contact2: ambassador.contact2 || '',
          college: ambassador.college,
          city: ambassador.city,
          dept: ambassador.dept,
          year: ambassador.year,
          status: ambassador.status,
          emailSent: Boolean(ambassador.emailSent),
          time: ambassador.createdAt?.toISOString() || '',
        }
      : null,
  });
}
