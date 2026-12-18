import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { Registration, StayRequest, User } from '@/models';
import { escHtml } from '@/lib/helpers';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const email = session.user.email.toLowerCase();
  await connectDB();

  const [user, allRegs, paidStays] = await Promise.all([
    User.findOne({ email }).lean(),
    Registration.find({ userEmail: email }).sort({ createdAt: 1 }).lean(),
    StayRequest.find({ userEmail: email, paid: true }).sort({ createdAt: 1 }).lean(),
  ]);

  const paidRegs = allRegs.filter((r) => r.paid);
  const pendingCount = allRegs.filter((r) => r.status === 'Pending' && r.amount > 0).length;

  const items: { label: string; kind: string; regId: string }[] = [];
  for (const r of paidRegs) {
    for (const ev of r.events || []) items.push({ label: ev, kind: 'Event', regId: r.regId });
    for (const ws of r.workshops || []) items.push({ label: ws, kind: 'Workshop', regId: r.regId });
  }
  for (const s of paidStays) {
    items.push({
      label: `Accommodation · ${s.arrival} (${s.days} ${s.days === 1 ? 'day' : 'days'})`,
      kind: 'Hostel',
      regId: s.stayId,
    });
  }

  if (!items.length) {
    return NextResponse.json({ ok: true, html: '', count: 0, ids: [], pending: pendingCount });
  }

  const name = user?.name || session.user.name || email;
  const college = user?.college || paidRegs[0]?.college || '';
  const roll = user?.roll || paidRegs[0]?.roll || '';
  const dept = user?.dept || paidRegs[0]?.dept || '';
  const ids = [...paidRegs.map((r) => r.regId), ...paidStays.map((s) => s.stayId)];

  const html = `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>PROBE 2027 Admit Card - ${escHtml(name)}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:Figtree,system-ui,-apple-system,sans-serif;background:#030820;color:#f4f6ff;padding:28px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .card{max-width:820px;margin:0 auto;border:1px solid rgba(111,139,255,.45);border-radius:24px;background:radial-gradient(500px circle at 0% 0%,rgba(50,83,220,.4),transparent 60%),#0a1236;padding:36px;overflow:hidden}
  .top{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(185,198,255,.2);padding-bottom:20px;margin-bottom:24px}
  .top h1{font-size:32px;letter-spacing:-.02em}
  .top span{display:inline-block;padding:6px 14px;border-radius:99px;background:#3253dc;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
  .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-bottom:24px}
  .box{padding:12px 16px;border-radius:14px;background:rgba(5,11,36,.6);border:1px solid rgba(185,198,255,.16)}
  .box small{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:#98a4d8;margin-bottom:4px}
  .box b{font-size:15px}
  table{width:100%;border-collapse:collapse;margin-top:8px}
  th,td{text-align:left;padding:12px;border-bottom:1px solid rgba(185,198,255,.14);font-size:14px}
  th{color:#98a4d8;text-transform:uppercase;font-size:11px;letter-spacing:.1em}
  .foot{margin-top:24px;font-size:13px;color:#98a4d8;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}
  @media print{body{background:#030820;padding:0}.card{border-radius:0;max-width:none}}
</style></head>
<body>
  <div class="card">
    <div class="top">
      <div><h1>PROBE 2027</h1><p style="color:#b9c6ff;margin-top:4px">4–7 February 2027 · Dept. of ECE, NIT Tiruchirappalli</p></div>
      <span>Admit Card</span>
    </div>
    <div class="grid">
      <div class="box"><small>Participant Name</small><b>${escHtml(name)}</b></div>
      <div class="box"><small>Email</small><b>${escHtml(email)}</b></div>
      <div class="box"><small>College / University</small><b>${escHtml(college || '—')}</b></div>
      <div class="box"><small>Roll No / Dept</small><b>${escHtml([roll, dept].filter(Boolean).join(' · ') || '—')}</b></div>
    </div>
    <h2 style="font-size:16px;margin-bottom:8px">Confirmed Passes (${items.length})</h2>
    <table>
      <thead><tr><th>Item</th><th>Type</th><th>Pass ID</th></tr></thead>
      <tbody>
        ${items.map((it) => `<tr><td>${escHtml(it.label)}</td><td>${escHtml(it.kind)}</td><td>${escHtml(it.regId)}</td></tr>`).join('')}
      </tbody>
    </table>
    <div class="foot">
      <span>Bring a valid college ID card to the venue.</span>
      <span>IDs: ${escHtml(ids.join(', '))}</span>
    </div>
  </div>
</body></html>`;

  return NextResponse.json({
    ok: true,
    html,
    count: items.length,
    ids,
    pending: pendingCount,
  });
}
