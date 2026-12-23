"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import {
  EVENTS_DATA,
  COMBOS,
  UPDATES,
  SPONSORS,
  LAB_FACTS,
  CLOSED_CHIPS,
  bestWorkshopPrice,
  itemsClash,
  priceOf,
  sumOf,
} from "@/lib/probe-data";
import { startPayment } from "@/lib/pay-client";
import { DeflectText } from "./DeflectText";

const TOPICS = [
  "Embedded systems",
  "VLSI",
  "Machine Learning",
  "Signal processing",
  "IoT",
  "Wireless",
];

export function HomeClient() {
  const { data: session } = useSession();
  const globeRef = useRef<HTMLCanvasElement>(null);
  const rainRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const tickRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dlgRef = useRef<HTMLDialogElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const loadedAtRef = useRef(Date.now());

  const [tickPaused, setTickPaused] = useState(false);
  const [countdown, setCountdown] = useState({
    d: "00",
    h: "00",
    m: "00",
    s: "00",
  });
  const [labFact, setLabFact] = useState({
    tag: "Electronics",
    fact: "The first transistor was demonstrated at Bell Labs in December 1947.",
  });
  const [popupOpen, setPopupOpen] = useState(false);

  // Registration state
  const [counts, setCounts] = useState<Record<
    string,
    { n: number; cap: number }
  > | null>(null);
  const [liveOn, setLiveOn] = useState(false);
  const [liveText, setLiveText] = useState("Seat counts loading…");
  const [selectedEv, setSelectedEv] = useState<string[]>([]);
  const [selectedWs, setSelectedWs] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    fn: "",
    ln: "",
    c: "",
    roll: "",
    y: "",
    e: "",
    p: "",
    dept: "",
    agree: false,
    w: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const [payState, setPayState] = useState<{
    id: string;
    amount: number;
    msg: string;
    showBtn: boolean;
  } | null>(null);
  const [paying, setPaying] = useState(false);

  // Globe animation (exact port from home.js)
  useEffect(() => {
    const cv = globeRef.current;
    const hero = heroRef.current;
    if (!cv || !hero) return;
    const x = cv.getContext("2d");
    if (!x) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const TAU = Math.PI * 2;
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const TILT = 0.5;
    const cT = Math.cos(TILT);
    const sT = Math.sin(TILT);

    let W = 0,
      H = 0,
      cx = 0,
      cy = 0,
      R = 0;
    let land: number[][] = [];
    let hubs: number[][] = [];
    let links: [number[], number[]][] = [];
    let arcs: { a: number[]; b: number[]; h: number; t: number; v: number }[] =
      [];
    let stars: { x: number; y: number; s: number; p: number; f: number }[] = [];
    let t0 = performance.now();
    const pm = { x: 0, tx: 0 };
    let raf = 0;

    const V = (la: number, lo: number) => [
      Math.cos(la) * Math.sin(lo),
      Math.sin(la),
      Math.cos(la) * Math.cos(lo),
    ];
    const P = (v: number[], a: number, k = 1): [number, number, number] => {
      const c = Math.cos(a),
        s = Math.sin(a);
      const X = v[0] * c + v[2] * s;
      const Z = v[2] * c - v[0] * s;
      const Y = v[1] * cT - Z * sT;
      const Z2 = v[1] * sT + Z * cT;
      return [cx + X * R * k, cy - Y * R * k, Z2];
    };
    const vis = (p: [number, number, number]) =>
      p[2] > 0 || Math.hypot(p[0] - cx, p[1] - cy) > R;
    const drawDot = (px: number, py: number, rad: number, a: number) => {
      const g = x.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, `rgba(235,248,255,${a})`);
      g.addColorStop(0.25, `rgba(110,180,255,${a * 0.55})`);
      g.addColorStop(1, "rgba(40,110,255,0)");
      x.fillStyle = g;
      x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    };
    const slerp = (a: number[], b: number[], t: number) => {
      const d = Math.max(
        -1,
        Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]),
      );
      const w = Math.acos(d);
      const s = Math.sin(w) || 1;
      const p = Math.sin((1 - t) * w) / s;
      const q = Math.sin(t * w) / s;
      return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
    };
    const newArc = () => {
      const a = hubs[Math.floor(Math.random() * hubs.length)];
      let b = a,
        d = 0,
        n = 0;
      do {
        b = hubs[Math.floor(Math.random() * hubs.length)];
        d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      } while ((d > 0.92 || d < 0.1) && ++n < 30);
      return {
        a,
        b,
        h: rand(0.1, 0.28),
        t: -rand(0, 1.2),
        v: rand(0.14, 0.28),
      };
    };

    const build = () => {
      W = hero.clientWidth;
      H = hero.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = W > 800;
      R = wide ? Math.min(W * 0.5, H * 1.0) : W * 0.95;
      cx = W * 0.5;
      cy = H * (wide ? 0.74 : 0.82) + R;
      land = [];
      const n = wide ? 2600 : 1800;
      for (let i = 0; i < n; i++) {
        const la = Math.asin(1 - (2 * (i + 0.5)) / n);
        const lo = i * 2.39996;
        const f =
          Math.sin(lo * 1.7 + 1.3) * Math.cos(la * 2.6) +
          Math.sin(lo * 3.1 - la * 3) * 0.55 +
          Math.cos(lo * 0.9 + la * 4) * 0.4;
        if (f > 0.25) land.push(V(la, lo));
      }
      hubs = Array.from(
        { length: wide ? 40 : 28 },
        () => land[Math.floor(Math.random() * land.length)],
      );
      const seen = new Set<number>();
      links = [];
      hubs.forEach((h, i) => {
        hubs
          .map(
            (o, j) =>
              [j, i === j ? -2 : h[0] * o[0] + h[1] * o[1] + h[2] * o[2]] as [
                number,
                number,
              ],
          )
          .sort((p, q) => q[1] - p[1])
          .slice(0, 3)
          .forEach(([j]) => {
            const key = Math.min(i, j) * 100 + Math.max(i, j);
            if (!seen.has(key)) {
              seen.add(key);
              links.push([h, hubs[j]]);
            }
          });
      });
      arcs = Array.from({ length: wide ? 9 : 6 }, newArc);
      stars = Array.from({ length: wide ? 110 : 70 }, () => ({
        x: rand(0, W),
        y: rand(0, H * 0.8),
        s: rand(0.5, 1.6),
        p: rand(0, TAU),
        f: rand(0.5, 2),
      }));
    };

    const frame = (now: number) => {
      const T = (now - t0) / 1000;
      const e = 0.5 * (1 - Math.pow(1 - Math.min(1, T / 1.6), 3));
      pm.x += (pm.tx - pm.x) * 0.05;
      const sp = 0.6 + T * 0.05 + pm.x * 0.18;

      x.globalCompositeOperation = "source-over";
      x.fillStyle = "#020615";
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = "lighter";
      x.lineCap = "round";
      x.lineJoin = "round";

      let g = x.createRadialGradient(cx, cy - R, 0, cx, cy - R, R * 1.1);
      g.addColorStop(0, `rgba(35,85,235,${0.5 * e})`);
      g.addColorStop(0.5, `rgba(20,50,170,${0.2 * e})`);
      g.addColorStop(1, "rgba(10,30,120,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);

      for (const s of stars) {
        const a =
          (0.25 + 0.75 * Math.max(0, Math.sin(T * s.f + s.p))) * e * 0.8;
        x.fillStyle = `rgba(185,210,255,${a})`;
        x.beginPath();
        x.arc(s.x, s.y, s.s, 0, TAU);
        x.fill();
      }

      g = x.createRadialGradient(
        cx,
        cy - R * 0.6,
        0,
        cx,
        cy - R * 0.6,
        R * 1.2,
      );
      g.addColorStop(0, `rgba(45,105,255,${0.26 * e})`);
      g.addColorStop(1, `rgba(10,30,120,${0.04 * e})`);
      x.fillStyle = g;
      x.beginPath();
      x.arc(cx, cy, R, 0, TAU);
      x.fill();

      g = x.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.14);
      g.addColorStop(0, "rgba(70,140,255,0)");
      g.addColorStop(0.35, `rgba(100,170,255,${0.5 * e})`);
      g.addColorStop(1, "rgba(60,120,255,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);

      x.strokeStyle = `rgba(170,210,255,${0.14 * e})`;
      x.lineWidth = 8;
      x.beginPath();
      x.arc(cx, cy, R, 0, TAU);
      x.stroke();
      x.strokeStyle = `rgba(200,225,255,${0.55 * e})`;
      x.lineWidth = 1.4;
      x.beginPath();
      x.arc(cx, cy, R, 0, TAU);
      x.stroke();

      for (const v of land) {
        const p = P(v, sp);
        if (p[2] <= 0) continue;
        x.fillStyle = `rgba(150,200,255,${(0.12 + 0.55 * Math.pow(p[2], 0.6)) * e})`;
        x.fillRect(p[0], p[1], 1.5, 1.5);
      }

      x.lineWidth = 0.8;
      for (const l of links) {
        const a = P(l[0], sp),
          b = P(l[1], sp);
        if (a[2] <= 0.05 || b[2] <= 0.05) continue;
        x.strokeStyle = `rgba(120,180,255,${0.3 * Math.min(a[2], b[2]) * e})`;
        x.beginPath();
        x.moveTo(a[0], a[1]);
        x.lineTo(b[0], b[1]);
        x.stroke();
      }

      hubs.forEach((h, i) => {
        const p = P(h, sp);
        if (p[2] <= 0.05) return;
        drawDot(p[0], p[1], 10, (0.5 + 0.5 * Math.sin(T * 1.4 + i)) * p[2] * e);
      });

      for (const A of arcs) {
        if (!still) A.t += A.v / 60;
        if (A.t > 1.35) {
          Object.assign(A, newArc());
          continue;
        }
        if (A.t <= 0) continue;
        const up = Math.min(1, A.t);
        const fade = A.t > 1 ? Math.max(0, (1.35 - A.t) / 0.35) : 1;
        const N = 44;
        x.strokeStyle = `rgba(150,205,255,${0.55 * fade * e})`;
        x.lineWidth = 1.1;
        x.beginPath();
        let pen = false;
        for (let i = 0; i <= N * up; i++) {
          const u = i / N;
          const p = P(slerp(A.a, A.b, u), sp, 1 + A.h * Math.sin(Math.PI * u));
          if (!vis(p)) {
            pen = false;
            continue;
          }
          if (pen) x.lineTo(p[0], p[1]);
          else x.moveTo(p[0], p[1]);
          pen = true;
        }
        x.stroke();
        const hp = P(slerp(A.a, A.b, up), sp, 1 + A.h * Math.sin(Math.PI * up));
        if (vis(hp)) drawDot(hp[0], hp[1], 12, fade * e);
      }
      x.globalCompositeOperation = "source-over";
    };

    const onMove = (e: PointerEvent) => {
      pm.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    };
    const onLeave = () => {
      pm.tx = 0;
    };

    build();
    window.addEventListener("resize", build);
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);

    if (still) {
      t0 = performance.now() - 5000;
      frame(performance.now());
    } else {
      const loop = (n: number) => {
        frame(n);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", build);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Falling bits matrix rain canvas (exact port from home.js)
  useEffect(() => {
    const cv = rainRef.current;
    const hero = heroRef.current;
    if (
      !cv ||
      !hero ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const x = cv.getContext("2d");
    if (!x) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const S = 18;
    const CH = "01<>{}/;=#&ABCDEF".split("");
    let W = 0,
      H = 0,
      cols = 0,
      drops: number[] = [],
      last = 0,
      raf = 0;

    const size = () => {
      W = hero.clientWidth;
      H = hero.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / S);
      drops = Array.from({ length: cols }, () => -Math.random() * 80);
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (t - last < 55) return;
      last = t;
      x.globalCompositeOperation = "destination-out";
      x.fillStyle = "rgba(0,0,0,.09)";
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = "source-over";
      x.font = `${S}px Rajdhani,monospace`;
      for (let i = 0; i < cols; i++) {
        const y = drops[i] * S;
        if (y > 0) {
          x.fillStyle =
            Math.random() < 0.04
              ? "rgba(205,218,255,.85)"
              : "rgba(111,139,255,.55)";
          x.fillText(CH[(Math.random() * CH.length) | 0], i * S, y);
        }
        if (y > H && Math.random() > 0.975) drops[i] = 0;
        else drops[i]++;
      }
    };

    size();
    window.addEventListener("resize", size);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);

  // Updates ticker seamless duplication
  useEffect(() => {
    const bar = tickRef.current;
    const track = trackRef.current;
    if (!bar || !track) return;
    const layout = () => {
      const first = track.firstElementChild as HTMLElement | null;
      const w1 = first?.offsetWidth || 600;
      bar.style.setProperty("--tt", `${Math.max(14, w1 / 55)}s`);
    };
    layout();
    window.addEventListener("resize", layout);
    if (document.fonts) document.fonts.ready.then(layout);
    return () => window.removeEventListener("resize", layout);
  }, []);

  // Countdown timer
  useEffect(() => {
    const target = new Date("2027-02-04T14:30:00+05:30").getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now()) / 1000;
      setCountdown({
        d: String(Math.floor(diff / 86400)).padStart(2, "0"),
        h: String(Math.floor((diff % 86400) / 3600)).padStart(2, "0"),
        m: String(Math.floor((diff % 3600) / 60)).padStart(2, "0"),
        s: String(Math.floor(diff % 60)).padStart(2, "0"),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Daily PROBE Lab fact
  useEffect(() => {
    const d = new Date();
    const day = Math.floor(
      Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5,
    );
    const i = ((day % LAB_FACTS.length) + LAB_FACTS.length) % LAB_FACTS.length;
    setLabFact({ tag: LAB_FACTS[i][0], fact: LAB_FACTS[i][1] });
  }, []);

  // Animated stat counters
  useEffect(() => {
    const container = statsRef.current;
    if (!container) return;
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          const b = e.target.querySelector("[data-n]") as HTMLElement | null;
          if (!b) return;
          const n = Number(b.dataset.n || 0);
          const t0 = performance.now();
          const step = (t: number) => {
            const u = Math.min(1, (t - t0) / 1500);
            b.textContent =
              Math.round(n * (1 - Math.pow(1 - u, 4))).toLocaleString("en-IN") +
              (u === 1 && n >= 1000 ? "+" : "");
            if (u < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.2 },
    );
    container.querySelectorAll(":scope > div").forEach((d) => io.observe(d));
    return () => io.disconnect();
  }, []);

  // Once-per-session under-construction popup
  useEffect(() => {
    try {
      if (sessionStorage.getItem("probeNotice")) return;
    } catch {
      return;
    }
    const t = setTimeout(() => {
      setPopupOpen(true);
      const d = dlgRef.current;
      if (d && !d.open) {
        d.showModal();
        requestAnimationFrame(() => d.classList.add("on"));
      }
    }, 700);
    return () => clearTimeout(t);
  }, []);

  const closePopup = () => {
    try {
      sessionStorage.setItem("probeNotice", "1");
    } catch {
      // ignore
    }
    const d = dlgRef.current;
    if (d) {
      d.classList.remove("on");
      setTimeout(() => {
        d.close();
        setPopupOpen(false);
      }, 250);
    } else {
      setPopupOpen(false);
    }
  };

  // Prefill registration form from MongoDB profile when signed in
  useEffect(() => {
    if (!session?.user?.email) return;
    const email = session.user.email;
    const nm = String(session.user.name || "")
      .trim()
      .split(/\s+/);
    setFormData((f) => ({
      ...f,
      e: email,
      fn: f.fn || nm[0] || "",
      ln: f.ln || nm.slice(1).join(" ") || "",
    }));

    fetch("/api/profile")
      .then((r) => r.json())
      .then((j) => {
        if (j?.ok && j.profile) {
          const parts = String(j.profile.name || "")
            .trim()
            .split(/\s+/);
          setFormData((f) => ({
            ...f,
            e: email,
            fn: f.fn || parts[0] || "",
            ln: f.ln || parts.slice(1).join(" ") || "",
            c: f.c || j.profile.college || "",
            roll: f.roll || j.profile.roll || "",
            y: f.y || j.profile.year || "",
            dept: f.dept || j.profile.dept || "",
            p: f.p || j.profile.phone || "",
          }));
        }
      })
      .catch(() => {});
  }, [session?.user?.email, session?.user?.name]);

  // Preselect event or combo from URL query params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const evParam = params.get("event");
    const comboParam = params.get("combo");
    if (evParam) {
      const found = EVENTS_DATA.find((e) => e[1] === evParam);
      if (found && !CLOSED_CHIPS[evParam]) {
        if (found[0] === "work") setSelectedWs([evParam]);
        else setSelectedEv([evParam]);
      }
    } else if (comboParam) {
      const combo = COMBOS.find((c) => c.name === comboParam);
      if (combo) setSelectedWs([...combo.pick]);
    }
    if (window.location.hash === "#register") {
      setTimeout(
        () => document.getElementById("register")?.scrollIntoView(),
        80,
      );
    }
  }, []);

  // Poll live seat counts from MongoDB API
  const pullCounts = async () => {
    try {
      const res = await fetch("/api/counts", { cache: "no-store" });
      const j = await res.json();
      if (j.ok && j.counts) {
        setCounts(j.counts);
        setLiveOn(true);
        setLiveText(
          "Live seat counts · updated " +
            new Date().toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            }),
        );
      } else {
        throw new Error();
      }
    } catch {
      setLiveOn(false);
      setLiveText(
        counts
          ? "Seat counts may be out of date"
          : "Seat counts unavailable, seats are still checked when you register",
      );
    }
  };

  useEffect(() => {
    pullCounts();
    const id = setInterval(() => {
      if (!document.hidden) pullCounts();
    }, 30000);
    const onVis = () => {
      if (!document.hidden) pullCounts();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const allPicked = [...selectedEv, ...selectedWs];
  const evItems = EVENTS_DATA.filter((e) => e[0] === "event");
  const wsItems = EVENTS_DATA.filter((e) => e[0] === "work");

  const isFull = (name: string) =>
    Boolean(counts?.[name] && counts[name].n >= counts[name].cap);
  const clashWith = (name: string) => {
    if (allPicked.includes(name)) return null;
    return allPicked.find((other) => itemsClash(name, other)) || null;
  };

  const toggleItem = (kind: "event" | "work", name: string) => {
    if (CLOSED_CHIPS[name]) return;
    if (kind === "event") {
      setSelectedEv((prev) =>
        prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
      );
    } else {
      setSelectedWs((prev) =>
        prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
      );
    }
  };

  const toggleCombo = (pick: string[]) => {
    const allOn = pick.every((x) => selectedWs.includes(x));
    if (allOn) {
      setSelectedWs((prev) => prev.filter((x) => !pick.includes(x)));
    } else {
      setSelectedWs((prev) => [...new Set([...prev, ...pick])]);
    }
  };

  const totalPrice = bestWorkshopPrice(selectedWs);
  const fullPrice = sumOf(selectedWs);
  const summaryParts = [
    selectedEv.length
      ? `${selectedEv.length} ${selectedEv.length > 1 ? "events" : "event"}`
      : "",
    selectedWs.length
      ? `${selectedWs.length} ${selectedWs.length > 1 ? "workshops" : "workshop"}`
      : "",
  ].filter(Boolean);

  const runPay = async (id: string) => {
    setPaying(true);
    try {
      await startPayment("reg", id);
      setPayState((p) =>
        p
          ? {
              ...p,
              msg: "Payment received. Your admit card is now ready on your account page.",
              showBtn: false,
            }
          : null,
      );
      setOkMsg("You’re all set!");
    } catch (e: unknown) {
      const err = e as Error & { cancelled?: boolean };
      setPayState((p) =>
        p
          ? {
              ...p,
              msg: err.cancelled
                ? "Payment not completed. Your seat is held for now. Press “Pay” when you are ready."
                : err.message || "Payment failed. Please try again.",
            }
          : null,
      );
    }
    setPaying(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr("");
    setOkMsg("");

    if (!session?.user) {
      setFormErr("Please sign in to register.");
      return;
    }
    if (formData.w) return;
    if (Date.now() - loadedAtRef.current < 2000) {
      setFormErr("Please double-check your details and submit again.");
      return;
    }
    if (!selectedEv.length && !selectedWs.length) {
      setFormErr("Please select at least one event or workshop.");
      document
        .getElementById("evList")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const cleanPhone = formData.p.replace(/[\s-]/g, "");
    if (!/^\+?[0-9]{10,14}$/.test(cleanPhone)) {
      setFormErr("Please enter a valid phone number.");
      return;
    }

    const fullName = `${formData.fn} ${formData.ln}`
      .replace(/\s+/g, " ")
      .trim();
    if (
      !fullName ||
      !formData.c ||
      !formData.roll ||
      !formData.y ||
      !formData.dept
    ) {
      setFormErr("Please fill all fields.");
      return;
    }

    setSubmitting(true);
    setOkMsg("Submitting your registration...");
    setPayState(null);

    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          n: fullName,
          c: formData.c.trim(),
          roll: formData.roll.trim(),
          y: formData.y,
          dept: formData.dept.trim(),
          p: cleanPhone,
          ev: selectedEv,
          ws: selectedWs,
        }),
      });
      const j = await res.json();
      if (!j.ok) {
        setFormErr(j.error || "Registration failed. Please try again.");
        setOkMsg("");
      } else {
        const amt = typeof j.amount === "number" ? j.amount : totalPrice;
        setOkMsg(`You’re registered, ${fullName.split(" ")[0]}!`);
        setSelectedEv([]);
        setSelectedWs([]);
        if (amt > 0) {
          setPayState({
            id: j.id,
            amount: amt,
            msg: `Complete your payment of ₹${amt} to confirm your seat. Your admit card appears immediately once confirmed.`,
            showBtn: true,
          });
          runPay(j.id);
        } else {
          setPayState({
            id: j.id,
            amount: 0,
            msg: "No payment is needed for free events. Your admit card is now available on your account page.",
            showBtn: false,
          });
        }
        pullCounts();
      }
    } catch {
      setFormErr("Network error. Please try again.");
      setOkMsg("");
    } finally {
      setSubmitting(false);
    }
  };

  const renderChip = (e: (typeof EVENTS_DATA)[number]) => {
    const kind = e[0];
    const name = e[1];
    const date = e[2];
    const checked =
      kind === "event" ? selectedEv.includes(name) : selectedWs.includes(name);
    const closed = Boolean(CLOSED_CHIPS[name]);
    const c = counts?.[name];
    const full = !closed && isFull(name);
    const left = c ? Math.max(0, c.cap - c.n) : 0;
    const low =
      !closed &&
      !full &&
      Boolean(c && left <= Math.max(5, Math.ceil(c.cap * 0.1)));
    const hit = !closed && !checked ? clashWith(name) : null;
    const disabled = closed || (!checked && (full || Boolean(hit)));

    return (
      <label
        key={name}
        className={`chip${closed ? " gold off" : ""}${full ? " full" : ""}${low ? " low" : ""}${hit && !full ? " clash" : ""}${!closed && !checked && (full || hit) ? " off" : ""}`}
        data-n={name}
        data-live={!closed && c ? "" : undefined}
        style={
          c && !closed
            ? ({ "--p": Math.min(1, c.n / c.cap) } as React.CSSProperties)
            : undefined
        }
        title={
          closed
            ? "Hackathon registration opens soon"
            : hit
              ? `Clashes with ${hit} in the schedule`
              : ""
        }
      >
        <input
          type="checkbox"
          data-k={kind === "work" ? "ws" : "ev"}
          value={name}
          checked={checked}
          disabled={disabled}
          onChange={() => toggleItem(kind, name)}
        />
        <span className="cb">
          <span className="tx">
            <span className="nm">{name}</span>
            <span className="sd">
              {date}
              <span className="ct">
                {!closed && c
                  ? full
                    ? "No seats left"
                    : `${left} seats left`
                  : ""}
              </span>
            </span>
            <span className="bar">
              <i />
            </span>
          </span>
          <b className="st">
            {closed
              ? CLOSED_CHIPS[name]
              : full
                ? "Full"
                : hit
                  ? "Clash"
                  : low
                    ? `${left} left`
                    : kind === "work"
                      ? `₹${priceOf(name)}`
                      : "Free"}
          </b>
        </span>
      </label>
    );
  };

  return (
    <>
      <header className="hero hx" id="top" ref={heroRef}>
        <canvas id="c" ref={globeRef} aria-hidden="true" />
        <canvas id="rain" ref={rainRef} aria-hidden="true" />

        

        <div className="hx-stage">
          <div className="spons">
            
            <img
              src="/images/Qualcomm-Logo.png"
              width={900}
              height={210}
              alt="Qualcomm"
            />

            <small className=" p-1  "></small>
          </div>
          <h2 className="hx-title" aria-label=" PROBE 2027">
            <span className="hx-l md:text-8xl ">
              <i>
                <DeflectText text="PROBE" />
              </i>
            </span>
            <span className="hx-l md:text-8xl">
              <i>
                <DeflectText text="27" />
              </i>
            </span>
          </h2>
        </div>


        <div className="Theme ">
          <div className="spons">

          </div>
          <h2 className="hx-title" aria-label="SILICON-VERSE">
            <span className="hx-l  ">
              <i>
                <DeflectText text="SILICON-VERSE" />
              </i>
            </span>
            <span className="hx-l">
              {/* <i>VALLEY</i> */}
            </span>
          </h2>
        </div>

        <p className="lead pt-5">
          Compete, build and learn alongside the next generation of engineers,
          with hands-on workshops, national-level contests and talks from
          industry leaders.
        </p>
        
        
      </header>

      <div className="marq" aria-hidden="true">
        <div id="mq">
          {[...TOPICS, ...TOPICS].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      <section className="st-sec " id="stats">
        <div className="wrap">
          <div className="st-head rv">
            <h2>PROBE 2026 at a Glance</h2>

            
            <p>
              The numbers from our previous edition, and what we are building on
              for 2027.
            </p>
          </div>

          <div className="stats rv " ref={statsRef}>
            {[
              { n: "14", label: "Events and workshops", img: "/images/n5.png" },
              { n: "2100", label: "Participants", img: "/images/n1.png" },
              { n: "47", label: "Colleges", img: "/images/n2.png" },
              { n: "5", label: "Lakh prize pool (₹)", img: "/images/n3.png" },
            ].map((item) => (
              <div
                key={item.label}
                className="group h-[200px] sm:h-[220px] min-h-0 p-0 border-0 bg-transparent rounded-[34px] [perspective:1200px]"
              >
                <div className="relative w-full h-full transition-transform duration-700 ease-out [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
                  <div className="absolute inset-0 flex flex-col justify-center gap-3.5 px-7 py-6 rounded-[34px] border border-[rgba(111,139,255,0.22)] bg-[linear-gradient(160deg,rgba(24,36,110,0.55),rgba(10,16,52,0.7))] [backface-visibility:hidden]">
                    <b data-n={item.n}>0</b>
                    <span>{item.label}</span>
                  </div>
                  <div className="absolute inset-0 rounded-[34px] overflow-hidden border border-[rgba(111,139,255,0.45)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <img
                      src={item.img}
                      alt={item.label}
                      className="w-full h-full object-cover block"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="w-full flex justify-center items-center mt-12">
            <div
              className="count w-full max-w-[1060px] h-auto min-h-[210px] sm:min-h-[260px] px-4 sm:px-10 py-10 sm:py-14 mt-0"
              id="count"
              aria-label="Time until the symposium starts"
            >
              {[
                ["Days", countdown.d],
                ["Hours", countdown.h],
                ["Minutes", countdown.m],
                ["Seconds", countdown.s],
              ].map(([label, val]) => (
                <div key={label} className="px-2 sm:px-5">
                  <b
                    data-g={"8".repeat(val.length)}
                    className="text-[clamp(32px,6vw,78px)] leading-none"
                  >
                    {val}
                  </b>
                  <small className="text-[12px] sm:text-[16px] mt-3 sm:mt-4">
                    {label}
                  </small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="allevents" className="of-sec">
        <div className="wrap">
          <h2 className="rv">Explore our Offerings</h2>
          <p className="sub rv">
            Everything for PROBE 2027 is one tap away. Pick a track and jump
            straight in.
          </p>
          <div className="grid" id="cards">
            <Link
              className="card rv"
              style={{ "--d": ".08s" } as React.CSSProperties}
              href="/workshops"
            >
              <i className="of-i">
                <svg viewBox="0 0 24 24">
                  <rect x="4" y="4" width="16" height="16" rx="2" />
                  <rect x="9" y="9" width="6" height="6" />
                  <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
                </svg>
              </i>
              <div className="of-b">
                <h3>Workshops</h3>
                <p>
                  6 hands-on sessions with Qualcomm, Synopsys and Cadence.
                  Rewards for active participants.
                </p>
                <p className="meta">View workshops →</p>
              </div>
            </Link>
            <Link
              className="card rv"
              style={{ "--d": ".16s" } as React.CSSProperties}
              href="/events"
            >
              <i className="of-i">
                <svg viewBox="0 0 24 24">
                  <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
                </svg>
              </i>
              <div className="of-b">
                <h3>Events</h3>
                <p>
                  6 competitions with cash prizes worth 50K+, rewards worth
                  2.5L+ and gift hampers.
                </p>
                <p className="meta">View events →</p>
              </div>
            </Link>
            <Link
              className="card rv"
              style={{ "--d": ".24s" } as React.CSSProperties}
              href="/gl"
            >
              <i className="of-i">
                <svg viewBox="0 0 24 24">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
                </svg>
              </i>
              <div className="of-b">
                <h3>Guest Lectures</h3>
                <p>
                  4 talks from Qualcomm, Infineon Technologies and IIT Madras.
                </p>
                <p className="meta">Meet the speakers →</p>
              </div>
            </Link>
          </div>
          <div className="cta-row rv">
            <Link className="btn ghost" href="/about" data-mag="">
              35 years of PROBE
            </Link>
            <Link className="btn ghost" href="/team" data-mag="">
              Meet the team
            </Link>
          </div>
        </div>
      </section>

      <section className="lab-sec" id="lab">
        <div className="wrap">
          <div className="lab-head rv">
            <h2>The PROBE Lab</h2>
            <p>
              A new electronics fact every day, from transistors to tin
              droplets.
            </p>
          </div>
          <div className="lab-card rv">
            <i className="of-i">
              <svg viewBox="0 0 24 24">
                <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3" />
                <path d="M7.5 15h9" />
              </svg>
            </i>
            <div className="lab-body">
              <div className="lab-meta">
                <span className="lab-tag" id="labTag">
                  {labFact.tag}
                </span>
                <span className="lab-date" id="labDate" />
              </div>
              <p className="lab-fact" id="labFact">
                {labFact.fact}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="register" className="reg">
        <div className="wrap">
          <h2 className="rv">Event Registration</h2>
          <p className="sub rv">
            Events are free. Workshop prices are shown on each card, and combos
            save more. Workshop fees include the kit and a certificate. Your
            admit card is available once your payment is verified.
          </p>

          {!session?.user ? (
            <div id="regGate" className="reg-gate rv">
              <div>
                <h3>Sign in to register</h3>
                <p>
                  Create a free account or sign in with Google. It takes a
                  minute, and your registrations, admit cards and orders will
                  all be in one place.
                </p>
              </div>
              <Link
                className="btn"
                id="regLogin"
                href="/login?next=%2F%23register"
              >
                Sign in to continue
              </Link>
            </div>
          ) : (
            <form
              id="f"
              className="rv"
              autoComplete="on"
              onSubmit={handleSubmit}
            >
              <p className="signed" id="signedAs">
                Registering as <b>{session.user.email}</b> ·{" "}
                <button
                  type="button"
                  className="linkb"
                  onClick={() => signOut({ callbackUrl: "/" })}
                >
                  Sign out
                </button>
              </p>
              <p className={`live${liveOn ? "" : " off"}`} id="live">
                <i />
                <span id="liveT">{liveText}</span>
              </p>

              <fieldset className="fs">
                <legend>
                  <i className="of-i">
                    <svg viewBox="0 0 24 24">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </i>
                  <span>Your details</span>
                </legend>
                <div className="fgrid">
                  <label className="fld">
                    First name
                    <input
                      name="fn"
                      required
                      maxLength={40}
                      autoComplete="given-name"
                      placeholder="As on your college ID"
                      value={formData.fn}
                      onChange={(e) =>
                        setFormData({ ...formData, fn: e.target.value })
                      }
                    />
                  </label>
                  <label className="fld">
                    Last name
                    <input
                      name="ln"
                      required
                      maxLength={40}
                      autoComplete="family-name"
                      placeholder="Surname"
                      value={formData.ln}
                      onChange={(e) =>
                        setFormData({ ...formData, ln: e.target.value })
                      }
                    />
                  </label>
                  <label className="fld">
                    College/University
                    <input
                      name="c"
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete="organization"
                      placeholder="Your institution"
                      value={formData.c}
                      onChange={(e) =>
                        setFormData({ ...formData, c: e.target.value })
                      }
                    />
                  </label>
                  <label className="fld">
                    Roll number
                    <input
                      name="roll"
                      required
                      maxLength={30}
                      autoComplete="off"
                      placeholder="e.g. 108122024"
                      value={formData.roll}
                      onChange={(e) =>
                        setFormData({ ...formData, roll: e.target.value })
                      }
                    />
                  </label>
                  <label className="fld">
                    Year of study
                    <select
                      name="y"
                      required
                      value={formData.y}
                      onChange={(e) =>
                        setFormData({ ...formData, y: e.target.value })
                      }
                    >
                      <option value="">Select</option>
                      <option>1</option>
                      <option>2</option>
                      <option>3</option>
                      <option>4</option>
                      <option>Other</option>
                    </select>
                  </label>
                  <label className="fld">
                    Email
                    <input
                      name="e"
                      type="email"
                      required
                      readOnly
                      maxLength={100}
                      value={formData.e}
                      title="Registrations are linked to your account email"
                    />
                  </label>
                  <label className="fld">
                    Phone
                    <input
                      name="p"
                      type="tel"
                      required
                      maxLength={15}
                      inputMode="tel"
                      pattern="[0-9+ ]{10,15}"
                      autoComplete="tel"
                      placeholder="+91 xxxxx xxxxx"
                      value={formData.p}
                      onChange={(e) =>
                        setFormData({ ...formData, p: e.target.value })
                      }
                    />
                  </label>
                  <label className="fld">
                    Department
                    <input
                      name="dept"
                      required
                      maxLength={60}
                      list="deptList"
                      autoComplete="off"
                      placeholder="e.g. ECE"
                      value={formData.dept}
                      onChange={(e) =>
                        setFormData({ ...formData, dept: e.target.value })
                      }
                    />
                    <datalist id="deptList">
                      <option value="ECE" />
                      <option value="EEE" />
                      <option value="CSE" />
                      <option value="IT" />
                      <option value="Mechanical" />
                      <option value="Civil" />
                      <option value="Chemical" />
                      <option value="Instrumentation" />
                      <option value="Production" />
                      <option value="Metallurgy" />
                    </datalist>
                  </label>
                </div>
              </fieldset>

              <fieldset className="fs">
                <legend>
                  <i className="of-i">
                    <svg viewBox="0 0 24 24">
                      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
                    </svg>
                  </i>
                  <span>Pick your events</span>
                  <em className="pt free">Free</em>
                </legend>
                <div id="evList" className="chips">
                  {evItems.map(renderChip)}
                </div>
              </fieldset>

              <fieldset className="fs">
                <legend>
                  <i className="of-i">
                    <svg viewBox="0 0 24 24">
                      <rect x="4" y="4" width="16" height="16" rx="2" />
                      <rect x="9" y="9" width="6" height="6" />
                      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
                    </svg>
                  </i>
                  <span>Pick your workshops</span>
                  <em className="pt">Paid</em>
                </legend>
                <div id="wsList" className="chips">
                  {wsItems.map(renderChip)}
                </div>
                <div id="combos" className="combos">
                  {COMBOS.map((c) => {
                    const full = sumOf(c.pick);
                    const on = c.pick.every((x) => selectedWs.includes(x));
                    const dead =
                      !on &&
                      c.pick.some((x) => isFull(x) || Boolean(clashWith(x)));
                    return (
                      <button
                        key={c.name}
                        type="button"
                        className={`combo${on ? " on" : ""}`}
                        aria-pressed={on}
                        disabled={dead}
                        onClick={() => toggleCombo(c.pick)}
                      >
                        <strong>{c.name}</strong>
                        <small>{c.pick.join(" + ")}</small>
                        <span className="pr">
                          ₹{c.price} <s>₹{full}</s>{" "}
                          <em>Save ₹{full - c.price}</em>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="sum" aria-live="polite">
                <div>
                  <span className="sum-k">Your selection</span>
                  <span id="sumTxt">
                    {summaryParts.join(" + ") || "Nothing selected yet"}
                  </span>
                  <small id="sumSave">
                    {fullPrice > totalPrice
                      ? `Combo applied: you save ₹${fullPrice - totalPrice}`
                      : ""}
                  </small>
                </div>
                <div className="sum-r">
                  <span className="sum-k">Total</span>
                  <strong id="sumAmt">
                    {selectedWs.length
                      ? `₹${totalPrice.toLocaleString("en-IN")}`
                      : selectedEv.length
                        ? "Free"
                        : "₹0"}
                  </strong>
                </div>
              </div>

              <label className="chk">
                <input
                  type="checkbox"
                  name="agree"
                  required
                  checked={formData.agree}
                  onChange={(e) =>
                    setFormData({ ...formData, agree: e.target.checked })
                  }
                />{" "}
                I confirm these details are correct and I agree to receive
                emails about my registration.
              </label>

              <div className="hp" aria-hidden="true">
                <label>
                  Website
                  <input
                    name="w"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.w}
                    onChange={(e) =>
                      setFormData({ ...formData, w: e.target.value })
                    }
                  />
                </label>
              </div>
              <button className="btn" type="submit" disabled={submitting}>
                {submitting ? "Registering..." : "Register"}
              </button>
              <p id="formErr" className="err" role="alert">
                {formErr}
              </p>
              <p id="ok" role="status">
                {okMsg}
              </p>
              {payState && (
                <div id="pay" className="pay">
                  <strong>
                    Registration ID: <span id="payId">{payState.id}</span>
                  </strong>
                  <p id="payTxt">{payState.msg}</p>
                  {payState.showBtn && (
                    <button
                      className="btn"
                      type="button"
                      id="payNow"
                      disabled={paying}
                      onClick={() => runPay(payState.id)}
                    >
                      {paying ? "Processing..." : `Pay ₹${payState.amount} now`}
                    </button>
                  )}
                </div>
              )}
            </form>
          )}

          <div className="stay-cta-card rv">
            <i className="of-i">
              <svg viewBox="0 0 24 24">
                <path d="M2 19V6M2 15h20v4M22 15v-2a3 3 0 0 0-3-3h-8v5" />
                <circle cx="6.5" cy="11.5" r="1.8" />
              </svg>
            </i>
            <div className="stay-cta-t">
              <h3>Need accommodation?</h3>
              <p>
                Coming from out of town? Request a place to stay for the days of
                PROBE 2027.
              </p>
            </div>
            <Link className="btn" href="/stay#apply" data-mag="">
              Register for accommodation
            </Link>
          </div>
        </div>
      </section>

      <div className="spm" role="region" aria-label="Our sponsors and partners">
        <p className="spm-l">SPONSORED BY</p>
        <div className="spm-v">
          <div className="spm-t" id="spmTrack">
            {[0, 1, 2, 3].map((k) =>
              SPONSORS.map((s) => (
                <Link key={`${k}-${s.name}`} href="/sponsors" tabIndex={-1}>
                  <span className="spm-i">
                    <img
                      src={`/images/${s.img}`}
                      alt={s.name}
                      height={40}
                      loading="lazy"
                    />
                  </span>
                  <span className="spm-r">{s.role}</span>
                </Link>
              )),
            )}
          </div>
        </div>
      </div>

      {popupOpen && (
        <dialog
          ref={dlgRef}
          className="wel"
          aria-labelledby="welT"
          aria-describedby="welD"
          onClick={(e) => {
            if (e.target === dlgRef.current) closePopup();
          }}
          onCancel={(e) => {
            e.preventDefault();
            closePopup();
          }}
        >
          <button
            className="wel-x"
            type="button"
            aria-label="Close message"
            onClick={closePopup}
          >
            &times;
          </button>
          <span className="wel-badge">Testing in progress</span>
          <h2 id="welT">Site under construction</h2>
          <p id="welD">
            We are testing PROBE 2027 right now. Registration will open shortly,
            so please check back in a little while.
            <br /> Thank you for your patience.
          </p>
          <div className="wel-cta">
            <button className="btn" type="button" onClick={closePopup}>
              Got it
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
