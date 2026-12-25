'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { signIn, signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { AVATARS, avatarIndexForEmail } from '@/lib/probe-data';
import { startPayment } from '@/lib/pay-client';
import { Avatar } from './Avatar';

interface Profile {
  name: string;
  college: string;
  roll: string;
  dept: string;
  year: string;
  phone: string;
  city: string;
  state: string;
  done?: boolean;
}

interface RegRow {
  id: string;
  events: string;
  workshops: string;
  total: number;
  status: string;
  paid: boolean;
  card: boolean;
  time: string;
}

interface OrderRow {
  id: string;
  items: string;
  total: number;
  status: string;
  paid: boolean;
  time: string;
}

interface StayRow {
  id: string;
  hostel: string;
  arrival: string;
  days: number;
  amount: number;
  status: string;
  paid: boolean;
  time: string;
}

interface CertRow {
  item: string;
  type: 'workshop' | 'event';
  released: boolean;
  link?: string;
  issuedAt?: string;
}

interface TicketRow {
  bookingId: string;
  userEmail: string;
  attendeeName: string;
  buyerEmail: string;
  buyerName: string;
  ticketName: string;
  kind: 'workshop' | 'combo' | 'event' | 'addon' | 'other' | string;
  items: string[];
  ticketPrice: number;
  amountPaid: number;
  currency: string;
  paymentId: string;
  teamName: string;
  parentTicketName: string;
  ticketUrl: string;
  invoiceUrl: string;
  checkedIn: boolean;
  lastCheckInTime: string;
  lastCheckOutTime: string;
  status: string;
  time: string;
}

interface AccomTicketRow {
  bookingId: string;
  userEmail: string;
  attendeeName: string;
  buyerEmail: string;
  buyerName: string;
  ticketName: string;
  days: number;
  ticketPrice: number;
  amountPaid: number;
  currency: string;
  paymentId: string;
  ticketUrl: string;
  invoiceUrl: string;
  checkedIn: boolean;
  lastCheckInTime: string;
  lastCheckOutTime: string;
  status: string;
  time: string;
}

interface AmbassadorRow {
  id: string;
  name: string;
  phone: string;
  contact2: string;
  college: string;
  city: string;
  dept: string;
  year: string;
  status: 'Confirmed' | 'In Review' | 'Selected' | 'Rejected' | string;
  emailSent: boolean;
  time: string;
}

const money = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN');
const when = (s: string) => {
  const d = new Date(String(s || ''));
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

function ChipLogoCanvas() {
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const RGB = '111,139,255';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let sc = 1, live = false, raf = 0;

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth;
      live = w > 0;
      if (!live) return;
      cv.width = cv.height = w * d;
      sc = cv.width / 1080;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    let seed = 7;
    const rnd = () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    interface PathObj {
      p: [number, number][];
      c: number[];
      L: number;
      dl?: number;
      sp?: number;
      off?: number;
      gap?: number;
      end?: [number, number];
    }

    const mkPath = (p: [number, number][]): PathObj => {
      const c = [0];
      for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
      return { p, c, L: c[c.length - 1] };
    };
    const sub = (tr: PathObj, a: number, b: number): [number, number][] => {
      const o: [number, number][] = [];
      a = Math.max(0, a);
      b = Math.min(tr.L, b);
      if (b <= a) return o;
      for (let i = 0; i < tr.p.length - 1; i++) {
        const c0 = tr.c[i], c1 = tr.c[i + 1];
        if (c1 < a) continue;
        if (c0 > b) break;
        const pa = Math.max(a, c0), pb = Math.min(b, c1);
        const A = tr.p[i], B = tr.p[i + 1];
        const l = c1 - c0 || 1, f0 = (pa - c0) / l, f1 = (pb - c0) / l;
        if (!o.length) o.push([A[0] + (B[0] - A[0]) * f0, A[1] + (B[1] - A[1]) * f0]);
        o.push([A[0] + (B[0] - A[0]) * f1, A[1] + (B[1] - A[1]) * f1]);
      }
      return o;
    };
    const drawLine = (pts: [number, number][]) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };

    const CX = 540, CY = 540, HALF = 150, PINS = 12, SP = 21;
    const SIDES: [number, number, number, number][] = [[0, -1, 1, 0], [1, 0, 0, 1], [0, 1, -1, 0], [-1, 0, 0, -1]];
    const traces: PathObj[] = [];
    SIDES.forEach(([ox, oy, sx, sy]) => {
      for (let i = 0; i < PINS; i++) {
        const o = (i - (PINS - 1) / 2) * SP;
        const sg = o < 0 ? -1 : 1, ao = Math.abs(o);
        const pt = (u: number, v: number): [number, number] => [CX + u * ox + v * sx, CY + u * oy + v * sy];
        let u = HALF, v = o;
        const pts: [number, number][] = [pt(u, v)];
        const L1 = 26 + rnd() * 70;
        u += L1;
        pts.push(pt(u, v));
        let D = Math.min(28 + ao * (0.5 + rnd() * 0.8) + rnd() * 90, 470 - ao, 330 - L1 - 26);
        D = Math.max(D, 10);
        u += D;
        v += sg * D;
        pts.push(pt(u, v));
        if (rnd() < 0.5) {
          const D2 = Math.min(30 + rnd() * 70, 430 - u);
          if (D2 > 12) {
            u += D2;
            v += sg * D2;
            pts.push(pt(u, v));
          }
        }
        const L2 = Math.min(40 + rnd() * 220, 495 - u);
        if (L2 > 8) {
          u += L2;
          pts.push(pt(u, v));
        }
        const tr = mkPath(pts);
        tr.dl = rnd() * 0.6;
        tr.sp = 480 + rnd() * 420;
        tr.off = rnd() * 2000;
        tr.gap = 80 + rnd() * 420;
        tr.end = pts[pts.length - 1];
        traces.push(tr);
      }
    });

    const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 30): [number, number][] => {
      const p: [number, number][] = [];
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n;
        p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
      }
      return p;
    };
    const H2 = Math.PI / 2;
    const logo = [
      mkPath([[492, 245], [600, 245], ...arc(600, 397, 130, 152, -H2, H2).slice(1), [510, 549], [490, 570], [490, 758]]),
      mkPath([[415, 860], [415, 345], [430, 322], [575, 322], ...arc(575, 397, 80, 75, -H2, H2).slice(1), [505, 472], [490, 455], [490, 420]]),
    ];
    const nodes: [number, number, number][] = [[465, 245, 28], [490, 397, 24], [492, 783, 28]];
    const LS = 0.32;

    let t0 = performance.now();
    const onClick = () => {
      t0 = performance.now();
    };
    cv.addEventListener('click', onClick);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!live) return;
      const t = reduce ? 10 : (now - t0) / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(sc, 0, 0, sc, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const power = clamp((t - 0.05) / 0.5);
      const breath = 0.5 + 0.5 * Math.sin(t * 4);

      const g = ctx.createRadialGradient(CX, CY, 40, CX, CY, 540);
      g.addColorStop(0, `rgba(${RGB},${0.3 * power * (0.7 + 0.3 * breath)})`);
      g.addColorStop(1, `rgba(${RGB},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1080, 1080);

      ctx.globalCompositeOperation = 'lighter';
      for (const tr of traces) {
        const f = ease(clamp((t - 0.5 - (tr.dl || 0)) / 1.1));
        if (f <= 0) continue;
        ctx.strokeStyle = `rgba(${RGB},.34)`;
        ctx.lineWidth = 2.4;
        drawLine(sub(tr, 0, tr.L * f));
        if (f < 1) continue;
        const cyc = tr.L + 130 + (tr.gap || 0);
        const head = ((t - 1.6) * (tr.sp || 500) + (tr.off || 0)) % cyc;
        if (t > 1.6 && head > 0) {
          const tail = 140;
          for (let k = 0; k < 6; k++) {
            const a = head - tail * (1 - k / 6), b = head - tail * (1 - (k + 1) / 6), al = (k + 1) / 6;
            const s = sub(tr, a, b);
            if (s.length < 2) continue;
            ctx.strokeStyle = `rgba(${RGB},${0.16 * al})`;
            ctx.lineWidth = 9;
            drawLine(s);
            ctx.strokeStyle = `rgba(${RGB},${0.95 * al})`;
            ctx.lineWidth = 2.8;
            drawLine(s);
          }
        }
        const fl = head > tr.L ? clamp(1 - (head - tr.L) / 120) : 0;
        const [ex, ey] = tr.end!;
        ctx.strokeStyle = `rgba(${RGB},${0.55 + 0.45 * fl})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ex, ey, 6.5, 0, 6.283);
        ctx.stroke();
        if (fl > 0) {
          ctx.fillStyle = `rgba(${RGB},${0.5 * fl})`;
          ctx.beginPath();
          ctx.arc(ex, ey, 6 + 14 * (1 - fl), 0, 6.283);
          ctx.fill();
        }
      }

      if (power > 0) {
        ctx.globalAlpha = power;
        ctx.fillStyle = `rgba(${RGB},${0.12 + 0.06 * breath})`;
        ctx.strokeStyle = `rgba(${RGB},.9)`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(CX - HALF, CY - HALF, HALF * 2, HALF * 2, 18);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = `rgba(${RGB},.35)`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(CX - HALF + 22, CY - HALF + 22, HALF * 2 - 44, HALF * 2 - 44, 10);
        ctx.stroke();
        ctx.fillStyle = `rgba(${RGB},.9)`;
        ctx.beginPath();
        ctx.arc(CX - HALF + 14, CY - HALF + 14, 4, 0, 6.283);
        ctx.fill();
        ctx.strokeStyle = `rgba(${RGB},.9)`;
        ctx.lineWidth = 3;
        for (const tr of traces) {
          const [a, b] = [tr.p[0], tr.p[1]];
          const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
          ctx.beginPath();
          ctx.moveTo(a[0] - (dx / l) * 12, a[1] - (dy / l) * 12);
          ctx.lineTo(a[0], a[1]);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      const k = ease(clamp((t - 0.2) / 1.0));
      if (k > 0) {
        ctx.save();
        ctx.translate(CX, CY);
        ctx.scale(LS, LS);
        ctx.translate(-572, -538);
        ctx.strokeStyle = `rgba(${RGB},${0.1 + 0.1 * breath})`;
        ctx.lineWidth = 60;
        logo.forEach((p) => drawLine(sub(p, 0, p.L * k)));
        ctx.strokeStyle = `rgba(${RGB},.95)`;
        ctx.lineWidth = 24;
        logo.forEach((p) => drawLine(sub(p, 0, p.L * k)));
        nodes.forEach(([x, y, r]) => {
          ctx.globalAlpha = clamp((k - 0.6) / 0.4);
          ctx.lineWidth = 15;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 6.283);
          ctx.stroke();
          ctx.globalAlpha = 1;
        });
        if (k >= 1) {
          const ph = (t * 1.1) % 1;
          logo.forEach((p, i) => {
            const h = ((ph + i * 0.3) % 1) * (p.L + 260);
            for (let j = 0; j < 5; j++) {
              const a = h - 260 * (1 - j / 5), b = h - 260 * (1 - (j + 1) / 5), s = sub(p, a, b);
              if (s.length < 2) continue;
              ctx.strokeStyle = `rgba(${RGB},${(0.25 * (j + 1)) / 5})`;
              ctx.lineWidth = 46;
              drawLine(s);
              ctx.strokeStyle = `rgba(${RGB},${(0.9 * (j + 1)) / 5})`;
              ctx.lineWidth = 14;
              drawLine(s);
            }
          });
        }
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener('click', onClick);
    };
  }, []);

  return <canvas id="gl" ref={cvRef} />;
}

export function LoginClient({ googleEnabled }: { googleEnabled: boolean }) {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [nextUrl, setNextUrl] = useState('');
  const [view, setView] = useState<'account' | 'settings'>('account');
  const [editing, setEditing] = useState(false);

  // Forms
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ first: '', last: '', email: '', password: '' });
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotErr, setForgotErr] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [signupErr, setSignupErr] = useState('');
  const [busy, setBusy] = useState(false);

  // Account data from MongoDB
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileDraft, setProfileDraft] = useState<Partial<Profile> | null>(null);
  const [provider, setProvider] = useState<'credentials' | 'google'>('credentials');
  const [hasPassword, setHasPassword] = useState(false);
  const [avatarIdx, setAvatarIdx] = useState<number>(0);
  const [pfForm, setPfForm] = useState({
    first: '',
    last: '',
    college: '',
    roll: '',
    dept: '',
    year: '',
    phone: '',
    city: '',
    state: '',
  });
  const [pfErr, setPfErr] = useState('');
  const [regs, setRegs] = useState<RegRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [stays, setStays] = useState<StayRow[]>([]);
  const [certs, setCerts] = useState<CertRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [accomTickets, setAccomTickets] = useState<AccomTicketRow[]>([]);
  const [ambassador, setAmbassador] = useState<AmbassadorRow | null>(null);
  const [admit, setAdmit] = useState<{ html: string; count: number; ids: string[]; pending: number } | null>(null);
  const [admitLoading, setAdmitLoading] = useState(false);

  // Password change
  const [pwForm, setPwForm] = useState({ current: '', next: '', again: '' });
  const [pwErr, setPwErr] = useState('');
  const [pwOk, setPwOk] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const n = params.get('next') || '';
    if (n && n.startsWith('/') && !n.startsWith('//')) setNextUrl(n);
    const urlTab = params.get('tab');
    if (urlTab === 'signup') setTab('signup');
    else if (urlTab === 'forgot') setTab('forgot');

    const syncHash = () => setView(window.location.hash === '#settings' ? 'settings' : 'account');
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const loadAccountData = async () => {
    try {
      const [prRes, meRes, certRes] = await Promise.all([
        fetch('/api/profile').then((r) => r.json()),
        fetch('/api/me').then((r) => r.json()),
        fetch('/api/certificates').then((r) => r.json()),
      ]);
      if (prRes.ok) {
        setProvider(prRes.provider || 'credentials');
        setHasPassword(Boolean(prRes.hasPassword));
        const email = session?.user?.email?.toLowerCase() || '';
        setAvatarIdx(avatarIndexForEmail(email, prRes.avatarIndex));
        if (prRes.profile) {
          setProfile(prRes.profile);
          setProfileDraft(null);
          if (nextUrl) {
            router.replace(nextUrl);
            return;
          }
        } else {
          setProfile(null);
          const draft = prRes.draft || {};
          setProfileDraft(prRes.draft || null);
          const nm = String(draft.name || session?.user?.name || '').trim().split(/\s+/);
          setPfForm((f) => ({
            first: f.first || nm[0] || '',
            last: f.last || nm.slice(1).join(' ') || '',
            college: f.college || draft.college || '',
            roll: f.roll || draft.roll || '',
            dept: f.dept || draft.dept || '',
            year: f.year || draft.year || '',
            phone: f.phone || draft.phone || '',
            city: f.city || draft.city || '',
            state: f.state || draft.state || '',
          }));
        }
      }
      if (meRes.ok) {
        setRegs(meRes.regs || []);
        setOrders(meRes.orders || []);
        setStays(meRes.stays || []);
        setTickets(meRes.tickets || []);
        setAccomTickets(meRes.accommodationTickets || []);
        setAmbassador(meRes.ambassador || null);
      }
      if (certRes.ok) {
        setCerts(certRes.certs || []);
      }
    } catch {
      // ignore
    }
    loadAdmit();
  };

  const loadAdmit = async () => {
    setAdmitLoading(true);
    try {
      const j = await fetch('/api/admit-card').then((r) => r.json());
      if (j.ok) setAdmit({ html: j.html || '', count: j.count || 0, ids: j.ids || [], pending: j.pending || 0 });
    } catch {
      setAdmit(null);
    }
    setAdmitLoading(false);
  };

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.email) {
      loadAccountData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, session?.user?.email]);

  useEffect(() => {
    const onAmbUpdated = (e: Event) => {
      const detail = (e as CustomEvent<AmbassadorRow>).detail;
      if (detail) setAmbassador(detail);
      fetch('/api/profile', { cache: 'no-store' })
        .then((r) => r.json())
        .then((prRes) => {
          if (!prRes?.ok) return;
          if (prRes.profile) {
            setProfile(prRes.profile);
            setProfileDraft(null);
          } else if (prRes.draft) {
            const draft = prRes.draft;
            setProfileDraft(draft);
            const nm = String(draft.name || '').trim().split(/\s+/);
            setPfForm((f) => ({
              first: f.first || nm[0] || '',
              last: f.last || nm.slice(1).join(' ') || '',
              college: f.college || draft.college || '',
              roll: f.roll || draft.roll || '',
              dept: f.dept || draft.dept || '',
              year: f.year || draft.year || '',
              phone: f.phone || draft.phone || '',
              city: f.city || draft.city || '',
              state: f.state || draft.state || '',
            }));
          }
        })
        .catch(() => {
          // ignore
        });
    };
    window.addEventListener('probe:ambassador-updated', onAmbUpdated);
    return () => window.removeEventListener('probe:ambassador-updated', onAmbUpdated);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr('');
    setBusy(true);
    const res = await signIn('credentials', {
      redirect: false,
      email: loginForm.email.trim().toLowerCase(),
      password: loginForm.password,
    });
    setBusy(false);
    if (res?.error) {
      setLoginErr(res.error || 'Invalid email or password.');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotErr('');
    setForgotMsg('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (!data?.ok) {
        setForgotErr(data?.error || 'Could not send reset link. Please try again.');
      } else {
        setForgotMsg(data.message || 'If an account exists with this email, a password reset link has been sent.');
      }
    } catch {
      setForgotErr('Network error. Please try again.');
    }
    setBusy(false);
  };

  const handleSendSetPasswordEmail = async () => {
    const email = session?.user?.email?.trim().toLowerCase();
    if (!email) return;
    setPwErr('');
    setPwOk('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!data?.ok) {
        setPwErr(data?.error || 'Could not send email right now. Please try again.');
      } else {
        setPwOk(`Password setup link sent to ${email}. Check your inbox (and spam folder).`);
      }
    } catch {
      setPwErr('Network error. Please try again.');
    }
    setBusy(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupErr('');
    setBusy(true);
    try {
      const fullName = `${signupForm.first.trim()} ${signupForm.last.trim()}`.trim();
      const email = signupForm.email.trim().toLowerCase();
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fullName, email, password: signupForm.password }),
      });
      const j = await res.json();
      if (!j.ok) {
        setSignupErr(j.error || 'Could not create your account.');
        setBusy(false);
        return;
      }
      await signIn('credentials', { redirect: false, email, password: signupForm.password });
    } catch {
      setSignupErr('Network error. Please try again.');
    }
    setBusy(false);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setPfErr('');
    setBusy(true);
    try {
      const fullName = `${pfForm.first.trim()} ${pfForm.last.trim()}`.trim();
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          college: pfForm.college.trim(),
          roll: pfForm.roll.trim(),
          dept: pfForm.dept.trim(),
          year: pfForm.year,
          phone: pfForm.phone.trim(),
          city: pfForm.city.trim(),
          state: pfForm.state.trim(),
        }),
      });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Could not save. Try again.');
      setProfile(j.profile);
      setProfileDraft(null);
      setEditing(false);
      await update({ name: fullName, profileDone: true });
      if (nextUrl) {
        router.replace(nextUrl);
      }
    } catch (x: unknown) {
      setPfErr((x as Error).message || 'Could not save. Try again.');
    }
    setBusy(false);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr('');
    setPwOk('');
    if (pwForm.next !== pwForm.again) {
      setPwErr('The new passwords do not match.');
      return;
    }
    if (pwForm.next === pwForm.current) {
      setPwErr('The new password must be different from the current one.');
      return;
    }
    setBusy(true);
    try {
      const r = await fetch('/api/profile/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ current: pwForm.current, next: pwForm.next }),
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || 'Could not change the password.');
      setPwOk('Password updated.');
      setPwForm({ current: '', next: '', again: '' });
    } catch (x: unknown) {
      setPwErr((x as Error).message || 'Could not change the password.');
    }
    setBusy(false);
  };

  const pickAvatar = async (i: number) => {
    setAvatarIdx(i);
    const email = session?.user?.email?.toLowerCase();
    if (email) {
      try {
        localStorage.setItem('probeAvatar:' + email, String(i));
      } catch {
        // ignore
      }
    }
    window.dispatchEvent(new Event('probeavatar'));
    await fetch('/api/profile/avatar', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ avatarIndex: i }),
    }).catch(() => {});
    await update({ avatarIndex: i });
  };

  const openAdmit = (autoPrint: boolean) => {
    if (!admit?.html) return;
    let html = admit.html;
    if (autoPrint) {
      const ap = `<script>window.addEventListener("load",function(){setTimeout(function(){window.focus();window.print()},300)});<\/script>`;
      html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, ap + '</body>') : html + ap;
    }
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    const w = window.open(url, '_blank');
    if (!w) {
      URL.revokeObjectURL(url);
      alert('Please allow pop-ups to open your admit card.');
      return;
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  const handlePayItem = async (kind: 'reg' | 'ord' | 'stay', id: string) => {
    try {
      await startPayment(kind, id);
      loadAccountData();
    } catch (e: unknown) {
      const err = e as Error & { cancelled?: boolean };
      if (!err.cancelled) alert(err.message || 'Payment failed.');
    }
  };

  const displayProfile = profile || profileDraft;

  const openEditProfile = () => {
    const nm = String(displayProfile?.name || session?.user?.name || '').trim().split(/\s+/);
    setPfForm({
      first: nm[0] || '',
      last: nm.slice(1).join(' ') || '',
      college: displayProfile?.college || '',
      roll: displayProfile?.roll || '',
      dept: displayProfile?.dept || '',
      year: displayProfile?.year || '',
      phone: displayProfile?.phone || '',
      city: displayProfile?.city || '',
      state: displayProfile?.state || '',
    });
    setPfErr('');
    setEditing(true);
  };

  const fullName = displayProfile?.name || session?.user?.name || '';
  const nameParts = fullName.trim().split(/\s+/);

  return (
    <section className="pg">
      <div className="wrap">
        {status !== 'authenticated' && (
          <div id="out">
            <div className="out-l">
              <h2>Login</h2>
              <p className="sub">
                {/#register$/.test(nextUrl)
                  ? 'Sign in or create an account to continue with your registration.'
                  : 'Sign in with your personal or college email.'}
              </p>

              {googleEnabled && (
                <>
                  <button
                    type="button"
                    className="btn ghost"
                    style={{ width: '100%', maxWidth: 460, justifyContent: 'center' }}
                    onClick={() => signIn('google', { callbackUrl: nextUrl || '/login' })}
                  >
                    Sign in with Google
                  </button>
                  <div className="or-div">
                    <span>or</span>
                  </div>
                </>
              )}

              <div className="tabsw" role="tablist" aria-label="Email account">
                <button
                  type="button"
                  className={`tabw${tab === 'login' ? ' on' : ''}`}
                  role="tab"
                  aria-selected={tab === 'login'}
                  onClick={() => {
                    setTab('login');
                    setLoginErr('');
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  className={`tabw${tab === 'signup' ? ' on' : ''}`}
                  role="tab"
                  aria-selected={tab === 'signup'}
                  onClick={() => {
                    setTab('signup');
                    setSignupErr('');
                  }}
                >
                  Create account
                </button>
              </div>

              {tab === 'login' ? (
                <form id="loginF" className="authf" autoComplete="on" onSubmit={handleLogin}>
                  <label className="fld">
                    Your email
                    <input
                      name="email"
                      type="email"
                      required
                      placeholder="Your mail"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    />
                  </label>
                  <label className="fld">
                    Password
                    <input
                      name="password"
                      type="password"
                      required
                      minLength={6}
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    />
                  </label>
                  <div className="forgot-row forgot-row-end">
                    <button
                      type="button"
                      className="forgot-link"
                      onClick={() => {
                        setForgotEmail(loginForm.email);
                        setForgotErr('');
                        setForgotMsg('');
                        setTab('forgot');
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <button className="btn" type="submit" disabled={busy}>
                    {busy ? 'Please wait…' : 'Sign in'}
                  </button>
                  <p id="loginErr" className="err" role="alert">
                    {loginErr}
                  </p>
                </form>
              ) : tab === 'forgot' ? (
                <form id="forgotF" className="authf" autoComplete="on" onSubmit={handleForgotPassword}>
                  <p className="sub" style={{ margin: 0 }}>
                    Enter your account email and we&rsquo;ll send a link to create a new password. Works for Google sign-in accounts too, so you can log in using both.
                  </p>
                  <label className="fld">
                    Your email
                    <input
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="Your mail"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                    />
                  </label>
                  <button className="btn" type="submit" disabled={busy}>
                    {busy ? 'Sending…' : 'Send reset link'}
                  </button>
                  <div className="forgot-row">
                    <button
                      type="button"
                      className="forgot-link"
                      onClick={() => {
                        setForgotErr('');
                        setForgotMsg('');
                        setTab('login');
                      }}
                    >
                      Back to sign in
                    </button>
                  </div>
                  {forgotErr && (
                    <p className="err" role="alert">
                      {forgotErr}
                    </p>
                  )}
                  {forgotMsg && (
                    <p className="ok-msg" role="status">
                      {forgotMsg}
                    </p>
                  )}
                </form>
              ) : (
                <form id="signupF" className="authf" autoComplete="on" onSubmit={handleSignup}>
                  <label className="fld">
                    First name
                    <input
                      name="first"
                      required
                      maxLength={40}
                      placeholder="As on your college ID"
                      value={signupForm.first}
                      onChange={(e) => setSignupForm({ ...signupForm, first: e.target.value })}
                    />
                  </label>
                  <label className="fld">
                    Last name
                    <input
                      name="last"
                      required
                      maxLength={40}
                      placeholder="Surname"
                      value={signupForm.last}
                      onChange={(e) => setSignupForm({ ...signupForm, last: e.target.value })}
                    />
                  </label>
                  <label className="fld">
                    Your email
                    <input
                      name="email"
                      type="email"
                      required
                      placeholder="Your mail"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    />
                  </label>
                  <label className="fld">
                    Password
                    <input
                      name="password"
                      type="password"
                      required
                      minLength={6}
                      placeholder="At least 6 characters"
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                    />
                  </label>
                  <button className="btn" type="submit" disabled={busy}>
                    {busy ? 'Please wait…' : 'Create account'}
                  </button>
                  <p id="signupErr" className="err" role="alert">
                    {signupErr}
                  </p>
                </form>
              )}
            </div>

            <aside className="out-r" aria-hidden="true">
              <ChipLogoCanvas />
            </aside>
          </div>
        )}

        {status === 'authenticated' && editing && (
          <div id="setup">
            <h2>Complete your profile</h2>
            <p className="sub">We need a few details for your admit card and certificate.</p>
            <form id="pf" autoComplete="on" onSubmit={handleSaveProfile}>
              <div className="fgrid">
                <label className="fld">
                  First name
                  <input required maxLength={40} value={pfForm.first} onChange={(e) => setPfForm({ ...pfForm, first: e.target.value })} />
                </label>
                <label className="fld">
                  Last name
                  <input required maxLength={40} value={pfForm.last} onChange={(e) => setPfForm({ ...pfForm, last: e.target.value })} />
                </label>
                <label className="fld">
                  College
                  <input required maxLength={100} value={pfForm.college} onChange={(e) => setPfForm({ ...pfForm, college: e.target.value })} />
                </label>
                <label className="fld">
                  Roll number
                  <input required maxLength={30} value={pfForm.roll} onChange={(e) => setPfForm({ ...pfForm, roll: e.target.value })} />
                </label>
                <label className="fld">
                  Department
                  <input required maxLength={60} placeholder="e.g. ECE" value={pfForm.dept} onChange={(e) => setPfForm({ ...pfForm, dept: e.target.value })} />
                </label>
                <label className="fld">
                  Year of study
                  <select required value={pfForm.year} onChange={(e) => setPfForm({ ...pfForm, year: e.target.value })}>
                    <option value="">Select</option>
                    <option>1</option>
                    <option>2</option>
                    <option>3</option>
                    <option>4</option>
                    <option>Other</option>
                  </select>
                </label>
                <label className="fld">
                  Phone
                  <input type="tel" required maxLength={15} pattern="[0-9+ ]{10,15}" placeholder="+91 98765 43210" value={pfForm.phone} onChange={(e) => setPfForm({ ...pfForm, phone: e.target.value })} />
                </label>
                <label className="fld">
                  Home city
                  <input required maxLength={60} value={pfForm.city} onChange={(e) => setPfForm({ ...pfForm, city: e.target.value })} />
                </label>
                <label className="fld">
                  Home state / country
                  <input required maxLength={60} value={pfForm.state} onChange={(e) => setPfForm({ ...pfForm, state: e.target.value })} />
                </label>
              </div>
              <button className="btn" type="submit" disabled={busy}>
                Save and continue
              </button>
              <p id="pfErr" className="err" role="alert">
                {pfErr}
              </p>
            </form>
          </div>
        )}

        {status === 'authenticated' && !editing && (
          <div id="in">
            <div className="acct-head">
              <div id="aAv">
                <Avatar email={session.user.email || ''} index={avatarIdx} size="lg" />
              </div>
              <div>
                <div className="acct-name-row">
                  <h2 id="aName">{fullName}</h2>
                  <button
                    type="button"
                    className={`ca-pill${ambassador ? ' applied' : ''}`}
                    aria-label={
                      ambassador
                        ? `College Ambassador status: ${ambassador.status === 'Selected' ? 'Ambassador · Selected' : ambassador.status === 'Rejected' ? 'Ambassador · Closed' : 'Ambassador · Confirmed'} — view WhatsApp QR and link`
                        : 'Apply for ambassador'
                    }
                    onClick={() => window.dispatchEvent(new Event('probe:open-ambassador'))}
                  >
                    <span className="ca-dot" aria-hidden="true" />
                    <span>
                      {ambassador
                        ? ambassador.status === 'Selected'
                          ? 'Ambassador · Selected'
                          : ambassador.status === 'Rejected'
                            ? 'Ambassador · Closed'
                            : 'Ambassador · Confirmed'
                        : 'Apply for ambassador'}
                    </span>
                  </button>
                </div>
                <p id="aMail" className="sub">
                  {session.user.email}
                </p>
              </div>
            </div>
            <div className="cta-row">
              <button className="btn ghost sm" type="button" onClick={openEditProfile}>
                Edit profile
              </button>
              <button className="btn ghost sm" type="button" onClick={() => signOut({ callbackUrl: '/' })}>
                Sign out
              </button>
            </div>

            {view === 'account' ? (
              <div id="acctView">
                <h3>Personal details</h3>
                <dl id="pd" className="pd">
                  {[
                    ['First name', nameParts[0] || ''],
                    ['Last name', nameParts.slice(1).join(' ')],
                    ['Email', session.user.email || ''],
                    ['College', displayProfile?.college || ''],
                    ['Roll number', displayProfile?.roll || ''],
                    ['Department', displayProfile?.dept || ''],
                    ['Year of study', displayProfile?.year ? (/^\d$/.test(displayProfile.year) ? `Year ${displayProfile.year}` : displayProfile.year) : ''],
                    ['Phone', displayProfile?.phone || ''],
                    ['Home city', displayProfile?.city || ''],
                    ['Home state / country', displayProfile?.state || ''],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd className={v ? '' : 'na'}>{v || 'Not provided'}</dd>
                    </div>
                  ))}
                </dl>

                <h3>College Ambassador</h3>
                <div id="ambassador">
                  {ambassador ? (
                    <div className="acct-r">
                      <div>
                        <b>{ambassador.id}</b>
                        <span className="ln">
                          <b>College:</b> {ambassador.college} ({ambassador.city})
                        </span>
                        <span className="ln">
                          <b>Department:</b> {ambassador.dept} · Year {ambassador.year}
                        </span>
                        <span className="ln">
                          <b>Contact:</b> {ambassador.phone}
                          {ambassador.contact2 ? ` / ${ambassador.contact2}` : ''}
                        </span>
                        {when(ambassador.time) && (
                          <span className="ln">Applied {when(ambassador.time)}</span>
                        )}
                        <span className="ln">
                          Please join the WhatsApp group for further details.{' '}
                          <button
                            type="button"
                            className="linkb"
                            onClick={() => window.dispatchEvent(new Event('probe:open-ambassador'))}
                          >
                            View QR &amp; group link
                          </button>
                        </span>
                      </div>
                      <span
                        className={`badge${
                          ambassador.status === 'Selected' ||
                          ambassador.status === 'Confirmed' ||
                          ambassador.status === 'In Review'
                            ? ' ok'
                            : ''
                        }`}
                      >
                        {ambassador.status === 'In Review' ? 'Confirmed' : ambassador.status}
                      </span>
                    </div>
                  ) : (
                    <p className="acct-empty">
                      You haven&apos;t applied yet.{' '}
                      <button
                        type="button"
                        className="linkb"
                        onClick={() => window.dispatchEvent(new Event('probe:open-ambassador'))}
                      >
                        Apply for college ambassador
                      </button>
                    </p>
                  )}
                </div>

                <h3>Registrations</h3>
                <div id="regs">
                  {tickets.map((t) => (
                    <div key={t.bookingId} className="acct-r">
                      <div>
                        <b>{t.ticketName}</b>
                        <span className="ln">
                          <b>Booking ID:</b> {t.bookingId}
                          {t.teamName ? ` · Team: ${t.teamName}` : ''}
                        </span>
                        {t.userEmail &&
                          t.userEmail.toLowerCase() !== (session.user.email || '').toLowerCase() && (
                            <span className="ln">
                              <b>Attendee:</b> {t.attendeeName ? `${t.attendeeName} (${t.userEmail})` : t.userEmail}
                            </span>
                          )}
                        {t.kind === 'combo' && t.items.length > 0 && (
                          <span className="ln">
                            <b>Includes:</b> {t.items.join(', ')}
                          </span>
                        )}
                        {t.parentTicketName && (
                          <span className="ln">
                            <b>Add-on for:</b> {t.parentTicketName}
                          </span>
                        )}
                        <span className="ln">
                          {t.amountPaid > 0
                            ? `Paid ${money(t.amountPaid)}`
                            : t.paymentId === 'free_ticket'
                              ? 'Free ticket'
                              : t.ticketPrice > 0
                                ? `Ticket price ${money(t.ticketPrice)}`
                                : 'Free'}
                          {when(t.time) ? ` · Registered ${when(t.time)}` : ''}
                        </span>
                        {(t.ticketUrl || t.invoiceUrl) && (
                          <div className="cta-row" style={{ marginTop: 10 }}>
                            {t.ticketUrl && (
                              <a
                                className="btn sm"
                                href={t.ticketUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Download ticket
                              </a>
                            )}
                            {t.invoiceUrl && (
                              <a
                                className="btn sm ghost"
                                href={t.invoiceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Invoice
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                      <span className={`badge${t.status === 'Active' ? ' ok' : ''}`}>
                        {t.checkedIn ? 'Checked in' : t.status === 'Cancelled' ? 'Cancelled' : 'Confirmed'}
                      </span>
                    </div>
                  ))}
                  {regs.map((r) => (
                    <div key={r.id} className="acct-r">
                      <div>
                        <b>{r.id}</b>
                        {r.events && (
                          <span className="ln">
                            <b>Events:</b> {r.events}
                          </span>
                        )}
                        {r.workshops && (
                          <span className="ln">
                            <b>Workshops:</b> {r.workshops}
                          </span>
                        )}
                        <span className="ln">
                          {r.total ? `Fee ${money(r.total)}` : 'Free'}
                          {when(r.time) ? ` · Registered ${when(r.time)}` : ''}
                        </span>
                        {r.status === 'Pending' && r.total > 0 && (
                          <button type="button" className="btn sm" onClick={() => handlePayItem('reg', r.id)}>
                            Pay {money(r.total)}
                          </button>
                        )}
                      </div>
                      <span className={`badge${r.paid ? ' ok' : ''}`}>
                        {r.card ? 'Admit card sent' : r.paid ? 'Paid' : r.status === 'Rejected' ? 'Rejected' : 'Payment pending'}
                      </span>
                    </div>
                  ))}
                  {!tickets.length && !regs.length && (
                    <p className="acct-empty">
                      No registrations yet. <Link href="/workshops">Browse workshops</Link>
                    </p>
                  )}
                </div>

                <h3>Accommodation</h3>
                <div id="stays">
                  {accomTickets.map((t) => (
                    <div key={t.bookingId} className="acct-r">
                      <div>
                        <b>{t.ticketName}</b>
                        <span className="ln">
                          <b>Booking ID:</b> {t.bookingId}
                          {t.days > 0 ? ` · ${t.days} ${t.days === 1 ? 'day' : 'days'}` : ''}
                        </span>
                        {t.userEmail &&
                          t.userEmail.toLowerCase() !== (session.user.email || '').toLowerCase() && (
                            <span className="ln">
                              <b>Attendee:</b> {t.attendeeName ? `${t.attendeeName} (${t.userEmail})` : t.userEmail}
                            </span>
                          )}
                        <span className="ln">
                          {t.amountPaid > 0
                            ? `Paid ${money(t.amountPaid)}`
                            : t.paymentId === 'free_ticket'
                              ? 'Free ticket'
                              : t.ticketPrice > 0
                                ? `Ticket price ${money(t.ticketPrice)}`
                                : 'Free'}
                          {when(t.time) ? ` · Registered ${when(t.time)}` : ''}
                        </span>
                        {(t.ticketUrl || t.invoiceUrl) && (
                          <div className="cta-row" style={{ marginTop: 10 }}>
                            {t.ticketUrl && (
                              <a
                                className="btn sm"
                                href={t.ticketUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Download ticket
                              </a>
                            )}
                            {t.invoiceUrl && (
                              <a
                                className="btn sm ghost"
                                href={t.invoiceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Invoice
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                      <span className={`badge${t.status === 'Active' ? ' ok' : ''}`}>
                        {t.checkedIn ? 'Checked in' : t.status === 'Cancelled' ? 'Cancelled' : 'Confirmed'}
                      </span>
                    </div>
                  ))}
                  {stays.map((s) => (
                    <div key={s.id} className="acct-r">
                      <div>
                        <b>{s.id}</b>
                        <span className="ln">
                          <b>Hostel:</b> {s.hostel}
                        </span>
                        <span className="ln">
                          <b>Stay:</b> {s.arrival} · {s.days} {s.days === 1 ? 'day' : 'days'}
                        </span>
                        <span className="ln">
                          Fee {money(s.amount)}
                          {when(s.time) ? ` · Requested ${when(s.time)}` : ''}
                        </span>
                        {s.status === 'Pending' && s.amount > 0 && (
                          <button type="button" className="btn sm" onClick={() => handlePayItem('stay', s.id)}>
                            Pay {money(s.amount)}
                          </button>
                        )}
                      </div>
                      <span className={`badge${s.paid ? ' ok' : ''}`}>
                        {s.paid ? 'Paid' : s.status === 'Rejected' || s.status === 'Cancelled' ? s.status : 'Payment pending'}
                      </span>
                    </div>
                  ))}
                  {!accomTickets.length && !stays.length && (
                    <p className="acct-empty">
                      No accommodation requests yet. <Link href="/stay#apply">Request accommodation</Link>
                    </p>
                  )}
                </div>

                <h3>Admit card</h3>
                <p className="sub">One card for everything you have paid for. It updates automatically whenever you register for something new.</p>
                <div id="adm">
                  {admitLoading && !admit ? (
                    <div className="adm-sk" aria-hidden="true" />
                  ) : admit?.html ? (
                    <div className="adm-c">
                      <h4>
                        PROBE 2027
                        <br /> Admit card
                      </h4>
                      <p>
                        <b>
                          {admit.count} item{admit.count === 1 ? '' : 's'}
                        </b>{' '}
                        across {admit.ids.length} paid registration{admit.ids.length === 1 ? '' : 's'}.
                        <br />
                        Carry your college ID and show this card at the venue.
                      </p>
                      <div className="adm-c-act">
                        <button className="btn" type="button" onClick={() => openAdmit(false)}>
                          Open admit card
                        </button>
                        <button className="btn ghost" type="button" onClick={() => openAdmit(true)}>
                          Download PDF
                        </button>
                        <button className="btn ghost adm-c-r" type="button" onClick={loadAdmit}>
                          Refresh
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="adm-empty">
                      <p>
                        Your admit card appears here as soon as a registration is paid.{' '}
                        {admit?.pending
                          ? `You have ${admit.pending} unpaid registration${admit.pending > 1 ? 's' : ''} above.`
                          : <Link href="/#register">Register for an event</Link>}
                      </p>
                    </div>
                  )}
                </div>

                <h3>Certificates</h3>
                <p className="sub">Certificates are uploaded here after each event or workshop is completed. Come back to download yours.</p>
                <div id="certs">
                  {certs.length ? (
                    certs.map((c) => (
                      <div key={c.item} className="acct-r">
                        <div>
                          <b>{c.item}</b>
                          <span className="ln">{c.type === 'workshop' ? 'Workshop certificate' : 'Event certificate'}</span>
                        </div>
                        {c.link ? (
                          <a className="btn sm" href={c.link} target="_blank" rel="noopener noreferrer">
                            Download
                          </a>
                        ) : c.released ? (
                          <Link className="btn sm" href={`/certificate?item=${encodeURIComponent(c.item)}`}>
                            Download
                          </Link>
                        ) : (
                          <span className="badge wait">After the event</span>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="acct-empty">
                      No certificates yet. Register for an event or workshop to earn one. <Link href="/#register">Register now</Link>
                    </p>
                  )}
                </div>

                <h3>Orders</h3>
                <div id="ords">
                  {orders.length ? (
                    orders.map((o) => (
                      <div key={o.id} className="acct-r">
                        <div>
                          <b>{o.id}</b>
                          {String(o.items || '')
                            .split('; ')
                            .filter(Boolean)
                            .map((ln, idx) => (
                              <span key={idx} className="ln">
                                {ln}
                              </span>
                            ))}
                          <span className="ln">
                            Total {money(o.total)}
                            {when(o.time) ? ` · Ordered ${when(o.time)}` : ''}
                          </span>
                          {o.status === 'Pending' && (
                            <button type="button" className="btn sm" onClick={() => handlePayItem('ord', o.id)}>
                              Pay {money(o.total)}
                            </button>
                          )}
                        </div>
                        <span className={`badge${o.paid ? ' ok' : ''}`}>
                          {o.paid ? 'Paid' : o.status === 'Rejected' ? 'Rejected' : 'Payment pending'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="acct-empty">
                      No purchases yet. <Link href="/shop">Visit the shop</Link>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div id="setView">
                <h3>Settings</h3>
                <p className="sub">Manage your password and your profile picture.</p>
                <div className="set-grid">
                  <section className="set-card">
                    <div className="set-top">
                      <i className="of-i">
                        <svg viewBox="0 0 24 24">
                          <rect x="4" y="11" width="16" height="10" rx="2" />
                          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                        </svg>
                      </i>
                      <h4>Change password</h4>
                    </div>
                    <p className="sub">Use at least 6 characters. You will stay signed in on this device.</p>
                    {hasPassword ? (
                      <form id="pwF" className="authf" onSubmit={handlePasswordChange}>
                        <label className="fld">
                          Current password
                          <input
                            type="password"
                            required
                            value={pwForm.current}
                            onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
                          />
                        </label>
                        <label className="fld">
                          New password
                          <input
                            type="password"
                            required
                            minLength={6}
                            placeholder="At least 6 characters"
                            value={pwForm.next}
                            onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
                          />
                        </label>
                        <label className="fld">
                          Confirm new password
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={pwForm.again}
                            onChange={(e) => setPwForm({ ...pwForm, again: e.target.value })}
                          />
                        </label>
                        <button className="btn" type="submit" disabled={busy}>
                          Update password
                        </button>
                        <p className="err" role="alert">
                          {pwErr}
                        </p>
                        <p className="ok-msg" role="status">
                          {pwOk}
                        </p>
                      </form>
                    ) : (
                      <div className="authf">
                        <p className="sub" style={{ margin: 0 }}>
                          {provider === 'google'
                            ? 'You signed in with Google. Want to sign in with email and password too? We’ll send a link to create a password.'
                            : 'No password is set for this account yet.'}
                        </p>
                        <button
                          className="btn"
                          type="button"
                          disabled={busy}
                          onClick={handleSendSetPasswordEmail}
                        >
                          {busy ? 'Sending…' : 'Send link to set password'}
                        </button>
                        {pwErr && (
                          <p className="err" role="alert">
                            {pwErr}
                          </p>
                        )}
                        {pwOk && (
                          <p className="ok-msg" role="status">
                            {pwOk}
                          </p>
                        )}
                      </div>
                    )}
                  </section>

                  <section className="set-card">
                    <div className="set-top">
                      <i className="of-i">
                        <svg viewBox="0 0 24 24">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      </i>
                      <h4>Avatar</h4>
                    </div>
                    <p className="sub">This is your profile picture in the navbar. Pick the one you like.</p>
                    <div id="avPick" className="av-pick" role="radiogroup" aria-label="Choose an avatar">
                      {AVATARS.map((av, i) => (
                        <button
                          key={av.n}
                          type="button"
                          className="av-opt"
                          role="radio"
                          aria-checked={i === avatarIdx}
                          aria-label={av.n}
                          onClick={() => pickAvatar(i)}
                        >
                          <Avatar index={i} />
                          <span>{av.n}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
