export interface WebhookEvent {
  id: string;
  receivedAt: string;
  method: string;
  url: string;
  query: Record<string, string>;
  headers: Record<string, string>;
  body: unknown;
  rawBody: string;
}

const MAX_EVENTS = 100;

declare global {
  // eslint-disable-next-line no-var
  var __webhookTestLogs: WebhookEvent[] | undefined;
}

function getStore(): WebhookEvent[] {
  if (!globalThis.__webhookTestLogs) {
    globalThis.__webhookTestLogs = [];
  }
  return globalThis.__webhookTestLogs;
}

export function recordWebhookEvent(event: WebhookEvent): void {
  const store = getStore();
  store.unshift(event);
  if (store.length > MAX_EVENTS) {
    store.length = MAX_EVENTS;
  }
}

export function getWebhookEvents(): WebhookEvent[] {
  return [...getStore()];
}

export function clearWebhookEvents(): void {
  globalThis.__webhookTestLogs = [];
}
