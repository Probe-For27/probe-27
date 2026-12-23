'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useRef, useState } from 'react';
import { NAV_MAIN, NAV_MORE } from '@/lib/probe-data';
import { Avatar } from './Avatar';
import RopeLayer from './nav/RopeLayer';

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [moreOpen, setMoreOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [localAvatar, setLocalAvatar] = useState<number | null>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const readCart = () => {
      try {
        const arr = JSON.parse(localStorage.getItem('probeCart') || '[]');
        if (Array.isArray(arr)) {
          setCartCount(arr.reduce((s, i) => s + (Number(i?.q) || 0), 0));
        }
      } catch {
        setCartCount(0);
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
    const readAvatar = () => {
      const email = session?.user?.email?.toLowerCase();
      if (!email) {
        setLocalAvatar(null);
        return;
      }
      try {
        const raw = localStorage.getItem('probeAvatar:' + email);
        if (raw !== null && raw !== '') {
          setLocalAvatar(Number(raw));
          return;
        }
      } catch {
        // ignore
      }
      setLocalAvatar(typeof session?.user?.avatarIndex === 'number' ? session.user.avatarIndex : null);
    };
    readAvatar();
    window.addEventListener('probeavatar', readAvatar);
    return () => window.removeEventListener('probeavatar', readAvatar);
  }, [session?.user?.email, session?.user?.avatarIndex]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setUserOpen(false);
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    setMoreOpen(false);
    setUserOpen(false);
  }, [pathname]);

  const isHoverable = () =>
    typeof window !== 'undefined' && window.matchMedia('(hover:hover)').matches;

  const user = session?.user;
  const shownName = user?.name || user?.email || '';
  const firstName = shownName.split(' ')[0] || 'Account';

  return (
    <>
      <RopeLayer />
      <nav className="topnav" data-navbar aria-label="Main">
      <b className="brand">
        <Link href="/" aria-label="PROBE, 35th edition">
          <span className="br-t">
            <img className="br-m" src="/images/Logo.png" alt="PROBE" width={2000} height={700} />
          </span>
          <img className="br-l" src="/images/35logo.png" alt="PROBE 35th edition" width={2000} height={700} />
        </Link>
      </b>
      <div className="links">
        {NAV_MAIN.slice(1).map(([href, label]) => (
          <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
            {label}
          </Link>
        ))}
        <div
          className={`more${moreOpen ? ' open' : ''}`}
          id="more"
          ref={moreRef}
          onMouseEnter={() => {
            if (isHoverable()) setMoreOpen(true);
          }}
          onMouseLeave={() => {
            if (isHoverable()) setMoreOpen(false);
          }}
        >
          <button
            className="mbtn"
            type="button"
            aria-expanded={moreOpen}
            aria-haspopup="true"
            aria-controls="mm"
            onClick={() => setMoreOpen((o) => !o)}
          >
            <span className="mt-d">More</span>
            <span className="mt-m">Menu</span>{' '}
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6l5 5 5-5" />
            </svg>
          </button>
          <ul className="menu" id="mm">
            {NAV_MAIN.map(([href, label]) => (
              <li className="mo" key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
            {NAV_MORE.map(([href, label]) => (
              <li key={href}>
                <Link href={href} aria-current={pathname === href ? 'page' : undefined}>
                  {label}
                  {href === '/shop' && cartCount > 0 ? <span className="cn">{cartCount}</span> : null}
                  <small></small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <span className={`um${userOpen ? ' open' : ''}`} ref={userRef}>
          {status === 'authenticated' && user ? (
            <>
              <button
                type="button"
                className="um-b"
                aria-haspopup="true"
                aria-expanded={userOpen}
                aria-label={`Account menu for ${firstName}`}
                onClick={() => setUserOpen((o) => !o)}
              >
                <Avatar email={user.email || ''} index={localAvatar} />
                <span className="nm">{firstName}</span>
                <svg
                  className="cv"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              <ul className="um-m">
                <li className="um-h">
                  <span className="um-n">{shownName}</span>
                  <span className="um-e">{user.email}</span>
                </li>
                <li>
                  <Link href="/login#account" onClick={() => setUserOpen(false)}>
                    My account
                  </Link>
                </li>
                <li>
                  <Link href="/login#settings" onClick={() => setUserOpen(false)}>
                    Settings
                  </Link>
                </li>
                <li>
                  <button type="button" onClick={() => signOut({ callbackUrl: '/' })}>
                    Sign out
                  </button>
                </li>
              </ul>
            </>
          ) : (
            <Link className="btn sm" href="/login" data-mag="">
              Login
            </Link>
          )}
        </span>
      </div>
      </nav>
    </>
  );
}
