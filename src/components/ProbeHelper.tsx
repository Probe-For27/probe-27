'use client';

import { useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

const EMAIL = 'ecea.nitt@gmail.com';
const START = new Date('2027-02-04T14:30:00+05:30').getTime();
const END = new Date('2027-02-08T00:00:00+05:30').getTime();

const HELPER_CSS = `
.pm{position:fixed;right:22px;bottom:22px;z-index:60;font-family:Figtree,sans-serif;color:var(--white,#f4f6ff)}
.pm *{box-sizing:border-box}
.pm svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pm-fab{position:relative;display:grid;place-items:center;width:60px;height:60px;padding:0;border:1px solid rgba(255,255,255,.25);border-radius:50%;background:linear-gradient(180deg,#5870f6,#3a52dc);color:#fff;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 16px 36px -10px rgba(50,83,220,.9);transition:transform .25s,filter .2s}
.pm-fab:hover{transform:translateY(-2px) scale(1.04);filter:brightness(1.08)}
.pm-fab svg{grid-area:1/1;width:26px;height:26px;transition:transform .3s,opacity .25s}
.pm-fab .x{opacity:0;transform:rotate(-90deg) scale(.6)}
.pm.open .pm-fab .c{opacity:0;transform:rotate(90deg) scale(.6)}
.pm.open .pm-fab .x{opacity:1;transform:none}
.pm-dot{position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#ff5d73;border:2px solid #0a1236}
.pm.open .pm-dot,.pm-dot[hidden]{display:none}
.pm-tease{position:absolute;right:0;bottom:74px;width:min(310px,calc(100vw - 32px));max-width:none;padding:16px 22px;border:1px solid rgba(111,139,255,.4);border-radius:18px 18px 4px 18px;background:rgba(10,18,54,.97);font-size:16px;line-height:1.5;box-shadow:0 18px 40px -16px rgba(0,0,0,.8);cursor:pointer;animation:pmIn .4s}
.pm-tease[hidden]{display:none}
.pm-panel{position:absolute;right:0;bottom:76px;display:flex;flex-direction:column;width:min(380px,calc(100vw - 28px));height:min(620px,calc(100dvh - 120px));overflow:hidden;border:1px solid rgba(111,139,255,.4);border-radius:24px;background:rgba(10,18,54,.97);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:0 40px 80px -20px rgba(0,0,0,.8);opacity:0;visibility:hidden;transform:translateY(14px) scale(.97);transform-origin:bottom right;transition:opacity .25s,transform .3s cubic-bezier(.2,.8,.2,1),visibility .25s}
.pm.open .pm-panel{opacity:1;visibility:visible;transform:none}
.pm-h{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid var(--line,rgba(185,198,255,.17));background:radial-gradient(300px circle at 0 0,rgba(50,83,220,.45),transparent 70%)}
.pm-av{display:grid;place-items:center;flex:none;width:42px;height:42px;border-radius:50%;background:linear-gradient(180deg,#5870f6,#3a52dc);font:800 19px Syne,sans-serif}
.pm-ht{min-width:0}
.pm-t{display:block;font:700 17px/1.2 Syne,sans-serif;letter-spacing:-.01em;white-space:nowrap}
.pm-s{display:flex;align-items:center;gap:7px;margin-top:3px;color:#98a4d8;font:400 12.5px/1.2 Figtree,sans-serif;white-space:nowrap}
.pm-s::before{content:"";width:7px;height:7px;border-radius:50%;background:#4ade80}
.pm-x{display:grid;place-items:center;margin-left:auto;width:34px;height:34px;padding:0;border:1px solid var(--line,rgba(185,198,255,.17));border-radius:50%;background:none;color:var(--q3,#b9c6ff);cursor:pointer}
.pm-x:hover{color:#fff;border-color:var(--q2,#6f8bff)}
.pm-x svg{width:16px;height:16px}
.pm-b{flex:1;overflow-y:auto;padding:16px 16px 6px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}
.pm-m{max-width:88%;padding:10px 14px;border-radius:16px;font-size:14.5px;line-height:1.5;overflow-wrap:anywhere;animation:pmIn .3s}
.pm-m.bot{align-self:flex-start;border-bottom-left-radius:4px;background:rgba(185,198,255,.1);color:#e4e9ff}
.pm-m.me{align-self:flex-end;border-bottom-right-radius:4px;background:linear-gradient(180deg,#5870f6,#3a52dc);color:#fff}
.pm-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.pm-links a,.pm-chip{display:inline-flex;align-items:center;padding:7px 14px;border:1px solid rgba(111,139,255,.5);border-radius:99px;background:rgba(50,83,220,.2);color:#fff;font:600 13px Figtree,sans-serif;text-decoration:none;cursor:pointer;transition:background .2s,border-color .2s}
.pm-links a:hover,.pm-chip:hover{background:rgba(50,83,220,.5);border-color:var(--q2,#6f8bff)}
.pm-typing{display:flex;gap:4px;align-self:flex-start;padding:14px 16px;border-radius:16px;border-bottom-left-radius:4px;background:rgba(185,198,255,.1)}
.pm-typing i{width:6px;height:6px;border-radius:50%;background:var(--q3,#b9c6ff);animation:pmDot 1s infinite}
.pm-typing i:nth-child(2){animation-delay:.15s}.pm-typing i:nth-child(3){animation-delay:.3s}
.pm-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.pm-tile{display:grid;justify-items:center;gap:6px;padding:12px 4px 10px;border:1px solid var(--line,rgba(185,198,255,.17));border-radius:16px;background:rgba(5,11,36,.5);color:#e4e9ff;font:600 12px Figtree,sans-serif;text-decoration:none;transition:transform .2s,border-color .2s,background .2s}
.pm-tile svg{color:var(--q2,#6f8bff)}
.pm-tile:hover{transform:translateY(-2px);border-color:var(--q2,#6f8bff);background:rgba(50,83,220,.25)}
.pm-info{display:grid;gap:8px}
.pm-info a{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 14px;border:1px solid var(--line,rgba(185,198,255,.17));border-radius:14px;background:rgba(5,11,36,.5);color:#e4e9ff;font-size:13.5px;text-decoration:none}
.pm-info a:hover{border-color:var(--q2,#6f8bff)}
.pm-info b{color:#fff;font-weight:700}
.pm-chips{display:flex;gap:8px;overflow-x:auto;padding:8px 16px 4px;scrollbar-width:none}
.pm-chips::-webkit-scrollbar{display:none}
.pm-chip{flex:none;white-space:nowrap}
.pm-f{display:flex;gap:8px;padding:10px 14px 14px}
.pm-f input{flex:1;min-width:0;height:44px;padding:0 16px;border:1px solid var(--line,rgba(185,198,255,.17));border-radius:99px;background:rgba(5,11,36,.7);color:#fff;font:400 15px Figtree,sans-serif}
.pm-f input::placeholder{color:#6d78ad}
.pm-f input:focus{outline:0;border-color:var(--q2,#6f8bff);box-shadow:0 0 0 3px rgba(50,83,220,.3)}
.pm-send{display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:linear-gradient(180deg,#5870f6,#3a52dc);color:#fff;cursor:pointer}
.pm-send svg{width:18px;height:18px}
@keyframes pmIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes pmDot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}
@media(max-width:900px){body:has(#cartBar:not([hidden])) .pm{bottom:88px}}
@media(max-width:560px){.pm{right:14px;bottom:14px}.pm-panel{height:min(620px,calc(100dvh - 100px))}}
@media(prefers-reduced-motion:reduce){.pm *{animation:none!important;transition:none!important}}
@media print{.pm{display:none}}
`;

const TEASE_MESSAGES = [
  'Need help with registration? I can guide you through it.',
  'Looking for accommodation? Let me help you with the details.',
  'Want PROBE merchandise? Ask me about the shop.',
  'Have questions about workshops? I have the details.',
  'Curious about events and guest lectures? Ask me!',
  'Need help with payments or your admit card?',
];

const FAQ_RULES = [
  { k: /\b(hi|hello|hey)\b/i, a: 'Hi! Tap a shortcut above or ask me about registration, payment, accommodation or the shop.' },
  { k: /pay|upi|razorpay|card payment|paid/i, a: 'Payments are made online through Razorpay (or local test checkout when running without Razorpay keys). If you closed the tab before paying, open your account page and pay from there.', l: [['Open my account', '/login']] },
  { k: /admit|ticket|qr|entry pass/i, a: 'Your admit card is available as soon as your payment is confirmed. The latest version is always on your account page.', l: [['Open my account', '/login']] },
  { k: /accommodation|stay|hostel|room|lodging/i, a: 'Accommodation is only for registered participants. It costs ₹200 for 1 day, ₹300 for 2 days and ₹400 for 3 days, plus a ₹300 refundable caution deposit paid in cash on arrival.', l: [['Accommodation', '/stay']] },
  { k: /shop|merch|tee|t-shirt|hoodie|collect|delivery/i, a: 'Merchandise is collected at the PROBE desk during the event, with no delivery fee. Sign in to place an order.', l: [['Open the shop', '/shop']] },
  { k: /date|when|venue|where|location|nit|trichy|tiruchirappalli/i, a: 'PROBE 2027 runs from 4 to 7 February 2027 at the Department of ECE, NIT Tiruchirappalli.', l: [['See events', '/events']] },
  { k: /register|registration|sign ?up|join|enrol/i, a: 'Sign in, complete your profile, then pick your events and workshops on the registration section.', l: [['Register now', '/#register']] },
  { k: /workshop|price|fee|cost|combo/i, a: 'Workshop fees are shown on each workshop card, and combos cost less than buying the same workshops separately.', l: [['Workshops', '/workshops']] },
  { k: /certificate/i, a: 'Certificates appear on your account page once they are released for each event or workshop you attended.', l: [['Open my account', '/login']] },
  { k: /contact|help|email|mail|support|query/i, a: `You can write to us at ${EMAIL} and we will get back to you.`, l: [['Email us', `mailto:${EMAIL}`]] },
];

const CHIPS: [string, string][] = [
  ['How do I pay?', 'pay'],
  ['Where is my admit card?', 'admit card'],
  ['Accommodation fees', 'accommodation'],
  ['Collect merchandise', 'collect shop'],
];

const TILES = [
  { label: 'Register', href: '/#register', icon: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4"/>' },
  { label: 'Events', href: '/events', icon: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>' },
  { label: 'Workshops', href: '/workshops', icon: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>' },
  { label: 'Stay', href: '/stay', icon: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>' },
  { label: 'Shop', href: '/shop', icon: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0"/>' },
  { label: 'Lectures', href: '/gl', icon: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>' },
  { label: 'Account', href: '/login', icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
  { label: 'Email', href: `mailto:${EMAIL}`, icon: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>' },
];

type Msg = { who: 'bot' | 'me'; text: string; links?: [string, string][] };

export function ProbeHelper() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(true);
  const [teaseText, setTeaseText] = useState('');
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [cartInfo, setCartInfo] = useState({ count: 0, total: 0 });
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const readCart = () => {
      try {
        const arr = JSON.parse(localStorage.getItem('probeCart') || '[]');
        if (Array.isArray(arr)) {
          setCartInfo({
            count: arr.reduce((s, i) => s + (Number(i?.q) || 0), 0),
            total: arr.reduce((s, i) => s + (Number(i?.price) || 0) * (Number(i?.q) || 0), 0),
          });
        }
      } catch {
        setCartInfo({ count: 0, total: 0 });
      }
    };
    readCart();
    window.addEventListener('probecart', readCart);
    window.addEventListener('storage', readCart);
    return () => {
      window.removeEventListener('probecart', readCart);
      window.removeEventListener('storage', readCart);
    };
  }, []);

  useEffect(() => {
    let idx = 0;
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;
    try {
      if (sessionStorage.getItem('pmSeen')) {
        setSeen(true);
        return;
      }
      setSeen(false);
    } catch {
      return;
    }

    const cycle = () => {
      try {
        if (sessionStorage.getItem('pmSeen')) return;
      } catch {
        return;
      }
      setTeaseText(TEASE_MESSAGES[idx]);
      idx = (idx + 1) % TEASE_MESSAGES.length;
      t1 = setTimeout(() => {
        setTeaseText('');
        t2 = setTimeout(cycle, 1000);
      }, 5000);
    };
    t2 = setTimeout(cycle, 3000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const toggle = (next: boolean) => {
    setOpen(next);
    if (next) {
      setSeen(true);
      setTeaseText('');
      try {
        sessionStorage.setItem('pmSeen', '1');
      } catch {
        // ignore
      }
      if (!window.matchMedia('(max-width:560px)').matches) {
        setTimeout(() => inputRef.current?.focus(), 250);
      }
    }
  };

  const ask = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setMessages((m) => [...m, { who: 'me', text: trimmed }]);
    setTyping(true);
    const hit = FAQ_RULES.find((f) => f.k.test(trimmed));
    setTimeout(() => {
      setTyping(false);
      if (hit) {
        setMessages((m) => [...m, { who: 'bot', text: hit.a, links: hit.l as [string, string][] | undefined }]);
      } else {
        setMessages((m) => [
          ...m,
          {
            who: 'bot',
            text: 'I’m not sure about that one. Please email us and the team will help.',
            links: [[`Email ${EMAIL}`, `mailto:${EMAIL}`]],
          },
        ]);
      }
    }, 450);
  };

  const now = Date.now();
  const [evLabel, evVal] =
    now < START
      ? ['Countdown', `${Math.ceil((START - now) / 864e5)} days to go`]
      : now < END
        ? ['PROBE 2027', 'Happening now']
        : ['PROBE 2027', 'Thank you for joining us'];
  const firstName = session?.user?.name?.trim().split(/\s+/)[0] || '';

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: HELPER_CSS }} />
      <div className={`pm${open ? ' open' : ''}`}>
        {!open && teaseText && (
          <div
            className="pm-tease"
            role="button"
            tabIndex={0}
            onClick={() => toggle(true)}
            onKeyDown={(e) => e.key === 'Enter' && toggle(true)}
          >
            {teaseText}
          </div>
        )}
        <div className="pm-panel" id="pmPanel" role="dialog" aria-label="PROBE help">
          <div className="pm-h">
            <span className="pm-av">P</span>
            <div className="pm-ht">
              <span className="pm-t">Probe Bot</span>
              <span className="pm-s">Online</span>
            </div>
            <button className="pm-x" type="button" aria-label="Close help" onClick={() => toggle(false)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="pm-b" id="pmBody" aria-live="polite" ref={bodyRef}>
            <div className="pm-m bot">
              {firstName ? `Hi ${firstName}! ` : 'Hi! '}I’m the PROBE 2027 helper. Here’s everything important in one place.
            </div>
            <div className="pm-tiles">
              {TILES.map((t) =>
                t.href.startsWith('mailto:') ? (
                  <a key={t.label} className="pm-tile" href={t.href}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: t.icon }} />
                    <span>{t.label}</span>
                  </a>
                ) : (
                  <Link key={t.label} className="pm-tile" href={t.href} onClick={() => setOpen(false)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: t.icon }} />
                    <span>{t.label}</span>
                  </Link>
                )
              )}
            </div>
            <div className="pm-info">
              <Link href="/events" onClick={() => setOpen(false)}>
                <span>{evLabel}</span>
                <b>{evVal}</b>
              </Link>
              {cartInfo.count > 0 && (
                <Link href="/shop#cart" onClick={() => setOpen(false)}>
                  <span>Your cart ({cartInfo.count})</span>
                  <b>₹{cartInfo.total.toLocaleString('en-IN')}</b>
                </Link>
              )}
              <Link href="/login" onClick={() => setOpen(false)}>
                <span>{session?.user ? 'My admit card & orders' : 'Account'}</span>
                <b>{session?.user ? 'Open' : 'Sign in'}</b>
              </Link>
            </div>
            {messages.map((m, i) => (
              <div key={i} className={`pm-m ${m.who}`}>
                {m.text}
                {m.links && m.links.length > 0 && (
                  <div className="pm-links">
                    {m.links.map(([label, href]) =>
                      href.startsWith('mailto:') ? (
                        <a key={label} href={href}>
                          {label}
                        </a>
                      ) : (
                        <Link key={label} href={href} onClick={() => setOpen(false)}>
                          {label}
                        </Link>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div className="pm-typing">
                <i />
                <i />
                <i />
              </div>
            )}
          </div>
          <div className="pm-chips">
            {CHIPS.map(([label, q]) => (
              <button key={label} type="button" className="pm-chip" onClick={() => ask(q)}>
                {label}
              </button>
            ))}
          </div>
          <div className="pm-f">
            <input
              ref={inputRef}
              type="text"
              maxLength={120}
              placeholder="Ask a question…"
              aria-label="Your question"
              autoComplete="off"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  ask(input);
                  setInput('');
                }
              }}
            />
            <button
              className="pm-send"
              type="button"
              aria-label="Send"
              onClick={() => {
                ask(input);
                setInput('');
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m22 2-7 20-4-9-9-4zM22 2 11 13" />
              </svg>
            </button>
          </div>
        </div>
        <button
          className="pm-fab"
          type="button"
          aria-expanded={open}
          aria-controls="pmPanel"
          aria-label={open ? 'Close help' : 'Open help'}
          onClick={() => toggle(!open)}
        >
          <svg className="c" viewBox="0 0 24 24">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <svg className="x" viewBox="0 0 24 24">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
          <span className="pm-dot" hidden={seen || open} />
        </button>
      </div>
    </>
  );
}
