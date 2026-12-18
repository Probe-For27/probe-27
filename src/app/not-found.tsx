'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SiteShell } from '@/components/SiteShell';

const NF_CSS = `
.bg404{position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(900px circle at 50% 64%,rgba(50,83,220,.3),transparent 62%)}
.bg404::after{content:"";position:absolute;inset:0;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(ellipse at 50% 58%,#000 15%,transparent 72%);mask-image:radial-gradient(ellipse at 50% 58%,#000 15%,transparent 72%);opacity:.6}
.nf{position:relative;z-index:1;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:clamp(120px,16vw,170px) 0 clamp(10px,3vw,30px);text-align:center}
.nf .copy{padding:0 clamp(18px,6vw,90px)}
.nf .code{display:inline-flex;align-items:center;gap:10px;margin-bottom:22px;padding:6px 16px 6px 12px;border:1px solid rgba(111,139,255,.38);border-radius:99px;background:linear-gradient(135deg,rgba(50,83,220,.3),rgba(10,18,54,.7));font-size:14px;font-weight:500;color:var(--q3)}
.nf .code i{width:8px;height:8px;border-radius:50%;background:#ff9db0;animation:nfping 2s infinite}
@keyframes nfping{70%{box-shadow:0 0 0 9px rgba(255,157,176,0)}100%{box-shadow:0 0 0 0 rgba(255,157,176,0)}}
.nf h1{display:block;max-width:15ch;margin:0 auto;font-size:clamp(40px,6.4vw,76px);line-height:1.02}
.nf h1 em{font-style:normal;background:linear-gradient(90deg,#8aa2ff,#7de0ff);-webkit-background-clip:text;background-clip:text;color:transparent}
.nf .lead{max-width:46ch;margin:20px auto 30px;color:var(--mute);font-size:18px;opacity:1}
.nf .cta{justify-content:center;opacity:1}
.scene{display:block;width:100%;height:clamp(130px,20vw,300px);margin-top:clamp(26px,5vw,60px);overflow:visible}
.cable{fill:none;stroke-width:24;stroke-linejoin:round}
.cable.l{stroke:#b9c6ff;filter:drop-shadow(0 0 10px rgba(185,198,255,.35))}
.cable.r{stroke:#7de0ff;filter:drop-shadow(0 0 10px rgba(125,224,255,.4))}
.pulse{fill:none;stroke:#fff;stroke-width:6;stroke-linecap:round;stroke-dasharray:9 91;opacity:.9;animation:flow 2.6s linear infinite}
.pulse.r{animation-duration:3.1s;animation-delay:-1s}
@keyframes flow{from{stroke-dashoffset:0}to{stroke-dashoffset:-100}}
.sparks{filter:drop-shadow(0 0 6px rgba(125,224,255,.8));opacity:0}
.arc{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;opacity:0;filter:drop-shadow(0 0 6px #7de0ff)}
.scene.live .cable.l{filter:drop-shadow(0 0 16px rgba(185,198,255,.95))}
.scene.live .cable.r{filter:drop-shadow(0 0 16px rgba(125,224,255,.95))}
.scene.live .pulse{animation-duration:.9s}
`;

export default function NotFound() {
  const router = useRouter();
  const sceneRef = useRef<SVGSVGElement>(null);
  const plugRef = useRef<SVGGElement>(null);
  const sockRef = useRef<SVGGElement>(null);
  const sparksRef = useRef<SVGGElement>(null);
  const arcRef = useRef<SVGPathElement>(null);
  const stateRef = useRef<'idle' | 'near' | 'on'>('idle');

  useEffect(() => {
    const plug = plugRef.current, sock = sockRef.current, sparks = sparksRef.current, arc = arcRef.current;
    if (!plug || !sock || !sparks || !arc) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HALF = 99;
    let p = reduce ? 0.18 : 0, lastZap = 0, raf = 0;
    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    const idle = (t: number) => {
      const s = Math.max(0, Math.sin(t * 1.1));
      return 0.16 + 0.5 * s * s;
    };
    const zap = (x1: number, x2: number) => {
      let d = '';
      [104, 136].forEach((y) => {
        d += `M${x1.toFixed(1)} ${y}`;
        for (let i = 1; i <= 4; i++) {
          const x = x1 + ((x2 - x1) * i) / 4;
          const yy = i === 4 ? y : y + (Math.random() * 14 - 7);
          d += ` L${x.toFixed(1)} ${yy.toFixed(1)}`;
        }
      });
      return d;
    };
    const draw = (now: number) => {
      const t = now / 1000;
      const st = stateRef.current;
      const target = st === 'on' ? 1 : st === 'near' ? 0.78 : idle(t);
      p += (target - p) * (st === 'on' ? 0.1 : 0.07);
      plug.setAttribute('transform', `translate(${(p * HALF).toFixed(2)} 0)`);
      sock.setAttribute('transform', `translate(${(-p * HALF).toFixed(2)} 0)`);
      sparks.style.opacity = st === 'on' ? '0' : String(clamp((p - 0.35) * 2.2, 0, 1) * (0.65 + 0.35 * Math.random()));
      if (!reduce && st !== 'on' && p > 0.5 && p < 0.97) {
        if (now - lastZap > 70) {
          lastZap = now;
          arc.setAttribute('d', zap(540 + HALF * p, 700 - HALF * p));
          arc.style.opacity = String(0.55 + Math.random() * 0.45);
        }
      } else {
        arc.style.opacity = '0';
      }
    };
    if (reduce) draw(0);
    else {
      const loop = (n: number) => {
        draw(n);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <SiteShell>
      <style dangerouslySetInnerHTML={{ __html: NF_CSS }} />
      <div className="bg404" aria-hidden="true" />
      <main className="nf">
        <div className="copy">
          <p className="code">
            <i />
            Error 404
          </p>
          <h1>
            This page got <em>unplugged</em>
          </h1>
          <p className="lead">
            The link may be broken, or the page may have moved.
            <br /> Let’s get you reconnected to PROBE.
          </p>
          <div className="cta">
            <Link
              className="btn"
              href="/"
              data-mag=""
              onMouseEnter={() => {
                if (stateRef.current !== 'on') stateRef.current = 'near';
              }}
              onMouseLeave={() => {
                if (stateRef.current !== 'on') stateRef.current = 'idle';
              }}
              onClick={(e) => {
                e.preventDefault();
                stateRef.current = 'on';
                sceneRef.current?.classList.add('live');
                setTimeout(() => router.push('/'), 950);
              }}
            >
              Back to home
            </Link>
            <Link className="btn ghost" href="/#allevents" data-mag="">
              Explore events
            </Link>
          </div>
        </div>

        <svg
          ref={sceneRef}
          className="scene"
          id="scene"
          viewBox="0 0 1200 240"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="A plug and a socket, just out of reach of each other"
        >
          <path className="cable l" d="M-10 70 H238 A22 22 0 0 1 260 92 V98 A22 22 0 0 0 282 120 H330" />
          <path className="pulse l" pathLength={100} d="M-10 70 H238 A22 22 0 0 1 260 92 V98 A22 22 0 0 0 282 120 H330" />
          <path className="cable r" d="M1210 70 H962 A22 22 0 0 0 940 92 V98 A22 22 0 0 1 918 120 H870" />
          <path className="pulse r" pathLength={100} d="M1210 70 H962 A22 22 0 0 0 940 92 V98 A22 22 0 0 1 918 120 H870" />
          <g transform="translate(700 120)">
            <g ref={sockRef} id="sock">
              <rect x="124" y="-12" width="96" height="24" fill="#7de0ff" />
              <rect x="94" y="-26" width="30" height="52" rx="3" fill="#0b6f96" />
              <rect x="14" y="-34" width="40" height="34" fill="#38c4f2" />
              <rect x="54" y="-34" width="40" height="34" fill="#1fa0d2" />
              <rect x="14" y="0" width="40" height="34" fill="#7de0ff" />
              <rect x="54" y="0" width="40" height="34" fill="#0d86b3" />
              <rect x="0" y="-40" width="14" height="80" fill="#c9f2ff" />
              <rect x="0" y="-22" width="44" height="12" fill="#04163f" />
              <rect x="0" y="10" width="44" height="12" fill="#04163f" />
            </g>
          </g>
          <g transform="translate(374 120)">
            <g ref={plugRef} id="plug">
              <rect x="-96" y="-12" width="98" height="24" fill="#b9c6ff" />
              <rect x="0" y="-26" width="30" height="52" rx="3" fill="#17399f" />
              <rect x="30" y="-34" width="40" height="34" fill="#2547c4" />
              <rect x="70" y="-34" width="40" height="34" fill="#4a6cf0" />
              <rect x="30" y="0" width="40" height="34" fill="#6f8bff" />
              <rect x="70" y="0" width="40" height="34" fill="#1c3fb4" />
              <rect x="110" y="-40" width="14" height="80" fill="#b9c6ff" />
              <rect x="124" y="-22" width="42" height="12" rx="2" fill="#17399f" />
              <rect x="124" y="10" width="42" height="12" rx="2" fill="#17399f" />
            </g>
          </g>
          <g ref={sparksRef} className="sparks" id="sparks">
            <path d="M588 48 a18 18 0 0 1 18 18 h-18z" fill="#7de0ff" />
            <path d="M652 48 a18 18 0 0 0 -18 18 h18z" fill="#b9c6ff" transform="translate(6 0)" />
            <path d="M588 192 a18 18 0 0 0 18 -18 h-18z" fill="#b9c6ff" />
            <path d="M652 192 a18 18 0 0 1 -18 -18 h18z" fill="#7de0ff" transform="translate(6 0)" />
          </g>
          <path ref={arcRef} className="arc" id="arc" />
        </svg>
      </main>
    </SiteShell>
  );
}
