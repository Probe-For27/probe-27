import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import {
  Registration,
  Order,
  StayRequest,
  CampusAmbassador,
  KonfhubTicket,
  AccommodationTicket,
} from '@/models';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const email = session.user.email.toLowerCase();
  await connectDB();

  const [regs, orders, stays, ambassador, tickets, accommodationTickets] = await Promise.all([
    Registration.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
    Order.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
    StayRequest.find({ userEmail: email }).sort({ createdAt: -1 }).lean(),
    CampusAmbassador.findOne({ userEmail: email }).lean(),
    KonfhubTicket.find({ $or: [{ userEmail: email }, { buyerEmail: email }] })
      .sort({ eventAt: -1, createdAt: -1 })
      .lean(),
    AccommodationTicket.find({ $or: [{ userEmail: email }, { buyerEmail: email }] })
      .sort({ eventAt: -1, createdAt: -1 })
      .lean(),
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
    tickets: tickets.map((t) => ({
      bookingId: t.bookingId,
      userEmail: t.userEmail,
      attendeeName: t.attendeeName || '',
      buyerEmail: t.buyerEmail || '',
      buyerName: t.buyerName || '',
      ticketName: t.ticketName,
      kind: t.ticketKind,
      items: t.items || [],
      ticketPrice: t.ticketPrice || 0,
      amountPaid: t.amountPaid || 0,
      currency: t.currency || 'INR',
      paymentId: t.paymentId || '',
      teamName: t.teamName || '',
      parentTicketName: t.parentTicketName || '',
      ticketUrl: t.ticketUrl || '',
      invoiceUrl: t.invoiceUrl || '',
      checkedIn: Boolean(t.checkedIn),
      lastCheckInTime: t.lastCheckInTime || '',
      lastCheckOutTime: t.lastCheckOutTime || '',
      status: t.status || 'Active',
      time: (t.eventAt || t.createdAt)?.toISOString() || '',
    })),
    accommodationTickets: accommodationTickets.map((t) => ({
      bookingId: t.bookingId,
      userEmail: t.userEmail,
      attendeeName: t.attendeeName || '',
      buyerEmail: t.buyerEmail || '',
      buyerName: t.buyerName || '',
      ticketName: t.ticketName,
      days: t.days || 0,
      ticketPrice: t.ticketPrice || 0,
      amountPaid: t.amountPaid || 0,
      currency: t.currency || 'INR',
      paymentId: t.paymentId || '',
      ticketUrl: t.ticketUrl || '',
      invoiceUrl: t.invoiceUrl || '',
      checkedIn: Boolean(t.checkedIn),
      lastCheckInTime: t.lastCheckInTime || '',
      lastCheckOutTime: t.lastCheckOutTime || '',
      status: t.status || 'Active',
      time: (t.eventAt || t.createdAt)?.toISOString() || '',
    })),
  });
}
