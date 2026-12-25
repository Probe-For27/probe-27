import { COMBOS, EVENTS_DATA, WORKSHOPS } from '@/lib/probe-data';

export interface KonfhubPrefill {
  name?: string | null;
  email?: string | null;
  organisation?: string | null;
  whatsapp?: string | null;
}

export interface KonfhubTicketMatch {
  kind: 'workshop' | 'combo' | 'event' | 'other';
  items: string[];
}

function normalizeTicketKey(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Matches a KonfHub `Ticket Name` against unique names in `probe-data.ts`
 * (workshops, combos, and events). Case-insensitive and whitespace-normalized.
 */
export function matchKonfhubTicketName(ticketName: string): KonfhubTicketMatch {
  const key = normalizeTicketKey(ticketName);
  if (!key) return { kind: 'other', items: [] };

  const ws = WORKSHOPS.find((w) => normalizeTicketKey(w.name) === key);
  if (ws) return { kind: 'workshop', items: [ws.name] };

  const combo = COMBOS.find((c) => normalizeTicketKey(c.name) === key);
  if (combo) return { kind: 'combo', items: [...combo.pick] };

  const ev = EVENTS_DATA.find((e) => e[0] === 'event' && normalizeTicketKey(e[1]) === key);
  if (ev) return { kind: 'event', items: [ev[1]] };

  return { kind: 'other', items: [ticketName.trim()] };
}

/**
 * Extracts accommodation duration (1, 2, or 3 days) from KonfHub ticket names
 * such as "Accomodation - 1Day", "Accomodation - 2Days", "Accomodation - 3Days".
 * Tolerates either spelling ("Accomodation" / "Accommodation") and flexible spacing/case.
 */
export function parseAccommodationDays(ticketName: string): number {
  const normalized = ticketName.trim().toLowerCase();
  const match = normalized.match(/accom{1,2}odation\s*[-–—]?\s*(\d+)\s*days?/i);
  if (!match) return 0;
  const days = Number(match[1]);
  return Number.isFinite(days) && days > 0 ? days : 0;
}

/**
 * Returns the URL only if it uses http(s), otherwise an empty string.
 */
export function safeHttpUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : '';
}

/**
 * Injects KonfHub Form Prefill query parameters (`name`, `email_id`, etc.)
 * into an embedded KonfHub <iframe> snippet's `src` URL.
 * If no values are provided (e.g. user is logged out), returns `html` unchanged.
 */
export function prefillKonfhubWidget(html: string, user?: KonfhubPrefill): string {
  if (!html || !user) return html;

  const name = user.name?.trim() || '';
  const email = user.email?.trim() || '';
  const organisation = user.organisation?.trim() || '';
  const whatsapp = user.whatsapp?.trim() || '';

  if (!name && !email && !organisation && !whatsapp) return html;

  return html.replace(/(\bsrc\s*=\s*)(["'])(.*?)\2/i, (match, prefix: string, quote: string, rawUrl: string) => {
    try {
      const decodedUrl = rawUrl.replace(/&amp;/g, '&');
      const url = new URL(decodedUrl);

      if (name) url.searchParams.set('name', name);
      if (email) url.searchParams.set('email_id', email);
      if (organisation) url.searchParams.set('organisation', organisation);
      if (whatsapp) url.searchParams.set('whatsapp_number', whatsapp);

      const escaped = url.toString().replace(/&/g, '&amp;');
      return `${prefix}${quote}${escaped}${quote}`;
    } catch {
      return match;
    }
  });
}

/**
 * Extracts the `src` URL from an <iframe> HTML snippet (with HTML entities decoded).
 */
export function extractIframeSrc(html: string): string {
  const match = html.match(/\bsrc\s*=\s*(["'])(.*?)\1/i);
  if (!match) return '';
  return match[2].replace(/&amp;/g, '&').trim();
}
