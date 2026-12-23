import { NextResponse } from 'next/server';
import { clearWebhookEvents, getWebhookEvents } from '@/lib/webhook-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const events = getWebhookEvents();
  return NextResponse.json(
    { ok: true, count: events.length, events },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function DELETE() {
  clearWebhookEvents();
  return NextResponse.json({ ok: true });
}
