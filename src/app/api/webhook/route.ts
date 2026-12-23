import { NextRequest, NextResponse } from 'next/server';
import { recordWebhookEvent, type WebhookEvent } from '@/lib/webhook-store';

export const dynamic = 'force-dynamic';

async function handleWebhook(req: NextRequest) {
  const rawBody =
    req.method === 'GET' || req.method === 'HEAD' ? '' : await req.text().catch(() => '');

  let parsedBody: unknown = null;
  if (rawBody) {
    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      parsedBody = rawBody;
    }
  }

  const query: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((value, key) => {
    query[key] = value;
  });

  const headers: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    headers[key] = value;
  });

  const event: WebhookEvent = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    receivedAt: new Date().toISOString(),
    method: req.method,
    url: req.nextUrl.pathname + req.nextUrl.search,
    query,
    headers,
    body: parsedBody,
    rawBody,
  };

  recordWebhookEvent(event);

  console.log('\n========== WEBHOOK RECEIVED ==========');
  console.log(JSON.stringify(event, null, 2));
  console.log('======================================\n');

  return NextResponse.json({
    ok: true,
    id: event.id,
    receivedAt: event.receivedAt,
  });
}

export const GET = handleWebhook;
export const POST = handleWebhook;
export const PUT = handleWebhook;
export const PATCH = handleWebhook;
export const DELETE = handleWebhook;
