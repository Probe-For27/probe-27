import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getLiveSeatCounts } from '@/lib/helpers';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    const counts = await getLiveSeatCounts();
    return NextResponse.json({ ok: true, counts });
  } catch (err) {
    console.error('Counts error:', err);
    return NextResponse.json({ ok: false, error: 'Database unavailable.' }, { status: 503 });
  }
}
