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
    let placed = false;

    const updateVignette = (e: PointerEvent) => {
      const nav = document.querySelector<HTMLElement>('[data-navbar]');
      const blackEnd = nav ? nav.getBoundingClientRect().left : 0;
      const span = Math.max(1, window.innerWidth - blackEnd);
      const towardBlack = 1 - Math.min(1, Math.max(0, (e.clientX - blackEnd) / span));
      const eased = towardBlack * towardBlack * (3 - 2 * towardBlack);
      const strength = 0.08 + eased * 0.87;
      document.documentElement.style.setProperty('--vignette-strength', strength.toFixed(3));
    };

    const onMove = (e: PointerEvent) => {
      updateVignette(e);
      tx = e.clientX;
      ty = e.clientY;
      if (!placed) {
        cx = tx;
        cy = ty;
        placed = true;
        o.style.transform = `translate(${cx}px,${cy}px)`;
      }
    };
    const tick = () => {
      if (placed) {
        cx += (tx - cx) * 0.32;
        cy += (ty - cy) * 0.32;
        o.style.transform = `translate(${cx}px,${cy}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerdown', onMove);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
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

    const headingState: {
      el: HTMLElement;
      x: number;
      y: number;
      tx: number;
      ty: number;
      rot: number;
      trot: number;
    }[] = [];
    let headingRaf = 0;

    const deflectedHeadings = still
      ? []
      : Array.from(
          document.querySelectorAll<HTMLElement>(
            'h1:not(.sr):not(.hx-title), h2:not(.hx-title), h3:not(.hx-title), .pg .big',
          ),
        ).filter((el) => !el.closest('.hx-title') && !el.classList.contains('sr'));

    for (const el of deflectedHeadings) {
      headingState.push({ el, x: 0, y: 0, tx: 0, ty: 0, rot: 0, trot: 0 });
    }

    const tickHeadings = () => {
      let active = false;
      for (const s of headingState) {
        s.x += (s.tx - s.x) * 0.15;
        s.y += (s.ty - s.y) * 0.15;
        s.rot += (s.trot - s.rot) * 0.15;

        const atRest =
          s.tx === 0 &&
          s.ty === 0 &&
          s.trot === 0 &&
          Math.abs(s.x) < 0.04 &&
          Math.abs(s.y) < 0.04 &&
          Math.abs(s.rot) < 0.01;

        if (!atRest) active = true;

        if (atRest) {
          s.x = 0;
          s.y = 0;
          s.rot = 0;
          s.el.style.translate = '';
          s.el.style.rotate = '';
        } else {
          s.el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
          s.el.style.rotate = `${s.rot.toFixed(2)}deg`;
        }
      }
      headingRaf = active ? requestAnimationFrame(tickHeadings) : 0;
    };

    const onHeadingPointerMove = (e: PointerEvent) => {
      if (!headingState.length) return;
      const radius = 130;

      for (const s of headingState) {
        const r = s.el.getBoundingClientRect();
        if (!r.width || !r.height) {
          s.tx = 0;
          s.ty = 0;
          s.trot = 0;
          continue;
        }
        const nx = Math.max(r.left, Math.min(e.clientX, r.right));
        const ny = Math.max(r.top, Math.min(e.clientY, r.bottom));
        const edgeDist = Math.hypot(nx - e.clientX, ny - e.clientY);

        if (edgeDist < radius) {
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          let dx = cx - e.clientX;
          let dy = cy - e.clientY;
          const len = Math.hypot(dx, dy) || 1;
          dx /= len;
          dy /= len;

          const force = Math.pow(1 - edgeDist / radius, 2);
          const maxShift = s.el.tagName === 'H3' ? 8 : 13;
          s.tx = dx * maxShift * force;
          s.ty = dy * maxShift * force;
          s.trot = Math.max(-1.1, Math.min(1.1, s.tx * 0.075));
        } else {
          s.tx = 0;
          s.ty = 0;
          s.trot = 0;
        }
      }

      if (!headingRaf) headingRaf = requestAnimationFrame(tickHeadings);
    };

    if (headingState.length) {
      window.addEventListener('pointermove', onHeadingPointerMove, {
        passive: true,
      });
    }

    document.addEventListener('pointermove', onCardMove);

    return () => {
      io.disconnect();
      mo.disconnect();
      document.removeEventListener('pointermove', onCardMove);
      window.removeEventListener('pointermove', onHeadingPointerMove);
      if (headingRaf) cancelAnimationFrame(headingRaf);
      for (const s of headingState) {
        s.el.style.translate = '';
        s.el.style.rotate = '';
      }
      magCleanup.forEach((fn) => fn());
    };
  }, [pathname]);

  return <div id="orb" ref={orbRef} aria-hidden="true" />;
}
