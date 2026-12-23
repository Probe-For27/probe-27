export interface KonfhubPrefill {
  name?: string | null;
  email?: string | null;
  organisation?: string | null;
  whatsapp?: string | null;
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
