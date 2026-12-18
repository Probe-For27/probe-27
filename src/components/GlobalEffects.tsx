'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export function GlobalEffects() {
  const orbRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Smooth cursor glow orb
  useEffect(() => {
    const o = orbRef.current;
    if (!o) return;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const tick = () => {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      o.style.transform = `translate(${cx}px,${cy}px)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Re-attach scroll reveal (.rv), card spotlight (--mx, --my), and magnetic buttons ([data-mag]) on every route change
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            io.unobserve(e.target);
            e.target.classList.add('on');
          }
        });
      },
      { threshold: 0.12 }
    );

    const observeAll = () => {
      document.querySelectorAll('.rv:not(.on)').forEach((el) => io.observe(el));
    };
    observeAll();

    // Also observe dynamically rendered cards (like workshops/events/team)
    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });

    const onCardMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target?.closest?.('.card') as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };

    const magCleanup: (() => void)[] = [];
    if (!still) {
      document.querySelectorAll<HTMLElement>('[data-mag]').forEach((b) => {
        const move = (e: PointerEvent) => {
          const r = b.getBoundingClientRect();
          b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
        };
        const leave = () => {
          b.style.transform = '';
        };
        b.addEventListener('pointermove', move);
        b.addEventListener('pointerleave', leave);
        magCleanup.push(() => {
          b.removeEventListener('pointermove', move);
          b.removeEventListener('pointerleave', leave);
        });
      });
    }

    document.addEventListener('pointermove', onCardMove);

    return () => {
      io.disconnect();
      mo.disconnect();
      document.removeEventListener('pointermove', onCardMove);
      magCleanup.forEach((fn) => fn());
    };
  }, [pathname]);

  return <div id="orb" ref={orbRef} aria-hidden="true" />;
}
