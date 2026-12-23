'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';

interface DeflectTextProps {
  text: string;
  className?: string;
}

export function DeflectText({ text, className }: DeflectTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const chars = Array.from(root.querySelectorAll<HTMLElement>('.hx-ch'));
    const states = chars.map(() => ({ x: 0, y: 0, tx: 0, ty: 0 }));
    let raf = 0;

    const tick = () => {
      let active = false;

      chars.forEach((char, i) => {
        const s = states[i];
        s.x += (s.tx - s.x) * 0.16;
        s.y += (s.ty - s.y) * 0.16;

        const atRest =
          s.tx === 0 &&
          s.ty === 0 &&
          Math.abs(s.x) < 0.04 &&
          Math.abs(s.y) < 0.04;

        if (!atRest) active = true;

        if (atRest) {
          s.x = 0;
          s.y = 0;
          char.style.transform = '';
        } else {
          char.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${(s.x * 0.16).toFixed(2)}deg)`;
        }
      });

      raf = active ? requestAnimationFrame(tick) : 0;
    };

    const queue = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const radius = 165;
      const maxShift = 22;

      chars.forEach((char, i) => {
        const rect = char.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = cx - e.clientX;
        const dy = cy - e.clientY;
        const dist = Math.hypot(dx, dy);

        if (dist < radius && dist > 0.01) {
          const force = Math.pow(1 - dist / radius, 2);
          states[i].tx = (dx / dist) * maxShift * force;
          states[i].ty = (dy / dist) * maxShift * force;
        } else {
          states[i].tx = 0;
          states[i].ty = 0;
        }
      });

      queue();
    };

    const reset = () => {
      states.forEach((s) => {
        s.tx = 0;
        s.ty = 0;
      });
      queue();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('blur', reset);
    document.documentElement.addEventListener('mouseleave', reset);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('blur', reset);
      document.documentElement.removeEventListener('mouseleave', reset);
      if (raf) cancelAnimationFrame(raf);
      chars.forEach((char) => {
        char.style.transform = '';
      });
    };
  }, [text]);

  return (
    <span ref={rootRef} className={`hx-word${className ? ` ${className}` : ''}`} aria-hidden="true">
      {Array.from(text).map((char, i) =>
        char === ' ' ? (
          <span key={`space-${i}`} className="hx-sp">
            &nbsp;
          </span>
        ) : (
          <span
            key={`${char}-${i}`}
            className="hx-ch"
            style={{ '--ci': i } as CSSProperties}
          >
            {char}
          </span>
        ),
      )}
    </span>
  );
}
