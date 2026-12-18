import crypto from 'crypto';
import { SeatConfig, Registration } from '@/models';

export const DEFAULT_SEAT_CAPS: Record<string, { cap: number; base: number }> = {
  'SoC Physical Implementation': { cap: 70, base: 42 },
  Voager: { cap: 60, base: 38 },
  'System Verilog for Semiconductor Design': { cap: 60, base: 54 },
  'Face Fusion': { cap: 50, base: 28 },
  'Formal Fundamentals with Jasper': { cap: 50, base: 31 },
  'Snake on Silicon': { cap: 50, base: 24 },
  'Logic Works': { cap: 150, base: 64 },
  'Simu Rush': { cap: 150, base: 51 },
  'Inference Chain': { cap: 120, base: 46 },
  'League of Logic': { cap: 120, base: 39 },
  'Build N Blind': { cap: 100, base: 35 },
};

export function makeId(prefix: string, seq: number): string {
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${String(seq).padStart(4, '0')}-${rand}`;
}

export function escHtml(s: string): string {
  return String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));
}

export async function getLiveSeatCounts(): Promise<Record<string, { n: number; cap: number }>> {
  let configs = await SeatConfig.find().lean();
  if (!configs.length) {
    // Auto-seed defaults on first access if seed script wasn't run yet
    const docs = Object.entries(DEFAULT_SEAT_CAPS).map(([name, v]) => ({
      name,
      cap: v.cap,
      baseRegistered: v.base,
    }));
    await SeatConfig.insertMany(docs, { ordered: false }).catch(() => {});
    configs = await SeatConfig.find().lean();
  }

  const regs = await Registration.find({ status: { $ne: 'Rejected' } }, { events: 1, workshops: 1 }).lean();
  const activeCounts: Record<string, number> = {};
  for (const r of regs) {
    for (const item of [...(r.events || []), ...(r.workshops || [])]) {
      activeCounts[item] = (activeCounts[item] || 0) + 1;
    }
  }

  const out: Record<string, { n: number; cap: number }> = {};
  for (const c of configs) {
    out[c.name] = {
      n: (c.baseRegistered || 0) + (activeCounts[c.name] || 0),
      cap: c.cap,
    };
  }
  return out;
}

export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}
