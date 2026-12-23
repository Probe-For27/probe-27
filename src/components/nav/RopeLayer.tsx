"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "../../lib/gsap";
import { blackProbeRope, redProbeRope } from "../../lib/nav/config";
import {
  applyImpulse,
  createRope,
  getMaxMovement,
  stepRope,
  type Rope,
  type Vec2,
} from "../../lib/nav/rope";

interface LeadStyle {
  casingAlpha: number;
  casingWidth: number;
  wireWidth: number;
  terminalRadius: number;
}

export default function RopeLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const style = getComputedStyle(document.documentElement);
        const colors = {
          red: style.getPropertyValue("--color-probe-red").trim() || "#c92a2a",
          black:
            style.getPropertyValue("--color-probe-black").trim() || "#0a0a0a",
          white:
            style.getPropertyValue("--color-probe-white").trim() || "#f4f6ff",
        };

        const navEl = document.querySelector<HTMLElement>("[data-navbar]");
        let viewWidth = 0;
        let viewHeight = 0;
        let isDesktop = window.innerWidth >= redProbeRope.desktopMinWidth;
        let blackRope: Rope;
        let redRope: Rope;
        let running = false;
        let disabled = false;
        let blackAccumulator = 0;
        let redAccumulator = 0;
        let quietFrames = 0;
        let slowFrames = 0;
        let lastScrollY = window.scrollY;
        let pointerKnown = false;
        const pointer: Vec2 = { x: 0, y: 0 };

        const clamp = (value: number, min: number, max: number) =>
          Math.max(min, Math.min(max, value));

        const getNavMetrics = () => {
          const rect = navEl?.getBoundingClientRect();
          const y = rect ? rect.top + rect.height / 2 : 48;
          return {
            y,
            left: rect ? rect.left : 16,
            right: rect ? rect.right : Math.max(16, viewWidth - 16),
          };
        };

        const getRedEndpoints = (): { start: Vec2; end: Vec2 } => {
          const nav = getNavMetrics();
          const start = { x: nav.right, y: nav.y };

          if (isDesktop) {
            const end = pointerKnown
              ? {
                  x: clamp(pointer.x, 0, viewWidth),
                  y: clamp(pointer.y, 0, viewHeight),
                }
              : { x: start.x, y: start.y + 1 };
            return { start, end };
          }

          return { start, end: { x: viewWidth, y: nav.y } };
        };

        const resizeCanvas = () => {
          const rect = canvas.getBoundingClientRect();
          viewWidth = rect.width || window.innerWidth;
          viewHeight = rect.height || window.innerHeight;
          const dpr = Math.min(
            window.devicePixelRatio || 1,
            redProbeRope.maxDpr,
          );
          canvas.width = Math.round(viewWidth * dpr);
          canvas.height = Math.round(viewHeight * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const rebuildBlackRope = () => {
          const nav = getNavMetrics();
          blackRope = createRope(
            { x: 0, y: nav.y },
            { x: nav.left, y: nav.y },
            blackProbeRope,
          );
          blackAccumulator = 0;
        };

        const rebuildRedRope = () => {
          const { start, end } = getRedEndpoints();
          redRope = createRope(start, end, redProbeRope);
          redAccumulator = 0;
        };

        const rebuildRopes = () => {
          rebuildBlackRope();
          rebuildRedRope();
          quietFrames = 0;
        };

        const isRedVisible = () => !isDesktop || pointerKnown;

        const updateRedRestLength = () => {
          const first = redRope.points[0];
          const last = redRope.points[redRope.points.length - 1];
          const distance = Math.max(
            Math.hypot(last.x - first.x, last.y - first.y),
            1,
          );
          redRope.restLength =
            (distance * redProbeRope.slack) / (redRope.points.length - 1);
        };

        const traceRope = (rope: Rope) => {
          ctx.beginPath();
          const [first, ...rest] = rope.points;
          ctx.moveTo(first.x, first.y);
          for (const point of rest) {
            ctx.lineTo(point.x, point.y);
          }
        };

        const drawLead = (rope: Rope, wireColor: string, lead: LeadStyle) => {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          traceRope(rope);
          ctx.globalAlpha = lead.casingAlpha;
          ctx.strokeStyle = colors.white;
          ctx.lineWidth = lead.casingWidth;
          ctx.stroke();

          traceRope(rope);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = wireColor;
          ctx.lineWidth = lead.wireWidth;
          ctx.stroke();
        };

        const drawProbe = (
          point: Vec2,
          adjacent: Vec2,
          color: string,
          lead: LeadStyle,
        ) => {
          const dx = point.x - adjacent.x;
          const dy = point.y - adjacent.y;
          const distance = Math.hypot(dx, dy);
          const ux =
            distance > 0.001
              ? dx / distance
              : point.x <= viewWidth / 2
                ? -1
                : 1;
          const uy = distance > 0.001 ? dy / distance : 0;
          const nx = -uy;
          const ny = ux;
          const scale = lead.terminalRadius;
          const tipLength = scale * 2.1;
          const handleRadius = scale * 0.95;
          const handleLength = scale * 3.5;
          const collarWidth = scale * 2.4;
          const collarLength = scale * 0.75;
          const outline = Math.max(1.5, scale * 0.5);
          const outlineAlpha = Math.min(1, lead.casingAlpha * 1.6);

          const shoulderX = point.x - ux * tipLength;
          const shoulderY = point.y - uy * tipLength;
          const frontCenterX = shoulderX - ux * handleRadius;
          const frontCenterY = shoulderY - uy * handleRadius;
          const backCenterX = frontCenterX - ux * handleLength;
          const backCenterY = frontCenterY - uy * handleLength;
          const collarFrontX = shoulderX - ux * handleRadius * 0.25;
          const collarFrontY = shoulderY - uy * handleRadius * 0.25;
          const collarBackX = collarFrontX - ux * collarLength;
          const collarBackY = collarFrontY - uy * collarLength;

          ctx.lineJoin = "round";

          ctx.globalAlpha = outlineAlpha;
          ctx.strokeStyle = colors.white;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(frontCenterX, frontCenterY);
          ctx.lineTo(backCenterX, backCenterY);
          ctx.lineWidth = handleRadius * 2 + outline * 2;
          ctx.stroke();

          ctx.lineCap = "butt";
          ctx.beginPath();
          ctx.moveTo(collarFrontX, collarFrontY);
          ctx.lineTo(collarBackX, collarBackY);
          ctx.lineWidth = collarWidth + outline * 2;
          ctx.stroke();

          ctx.globalAlpha = 1;
          ctx.strokeStyle = color;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(frontCenterX, frontCenterY);
          ctx.lineTo(backCenterX, backCenterY);
          ctx.lineWidth = handleRadius * 2;
          ctx.stroke();

          ctx.lineCap = "butt";
          ctx.beginPath();
          ctx.moveTo(collarFrontX, collarFrontY);
          ctx.lineTo(collarBackX, collarBackY);
          ctx.lineWidth = collarWidth;
          ctx.stroke();

          const highlightOffset = handleRadius * 0.4;
          const topX = uy * highlightOffset;
          const topY = -ux * highlightOffset;
          ctx.globalAlpha = 0.22;
          ctx.strokeStyle = colors.white;
          ctx.lineCap = "round";
          ctx.lineWidth = Math.max(1, scale * 0.28);
          ctx.beginPath();
          ctx.moveTo(
            collarBackX - ux * handleRadius * 0.4 + topX,
            collarBackY - uy * handleRadius * 0.4 + topY,
          );
          ctx.lineTo(
            backCenterX + ux * handleRadius * 0.4 + topX,
            backCenterY + uy * handleRadius * 0.4 + topY,
          );
          ctx.stroke();

          const tipHalf = Math.max(0.75, scale * 0.2);
          ctx.beginPath();
          ctx.moveTo(point.x, point.y);
          ctx.lineTo(shoulderX + nx * tipHalf, shoulderY + ny * tipHalf);
          ctx.lineTo(shoulderX - nx * tipHalf, shoulderY - ny * tipHalf);
          ctx.closePath();
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = colors.white;
          ctx.fill();
        };

        const render = () => {
          ctx.clearRect(0, 0, viewWidth, viewHeight);

          drawLead(blackRope, colors.black, blackProbeRope);
          drawProbe(
            blackRope.points[0],
            blackRope.points[1],
            colors.black,
            blackProbeRope,
          );

          if (isRedVisible()) {
            drawLead(redRope, colors.red, redProbeRope);
            const tipIndex = redRope.points.length - 1;
            drawProbe(
              redRope.points[tipIndex],
              redRope.points[tipIndex - 1],
              colors.red,
              redProbeRope,
            );
          }

          ctx.globalAlpha = 1;
        };

        const applyScrollJerk = (
          rope: Rope,
          scrollDelta: number,
          factor: number,
          maxJerk: number,
        ) => {
          const impulse = clamp(-scrollDelta * factor, -maxJerk, maxJerk);
          applyImpulse(rope, 0, impulse);
        };

        const step = (
          rope: Rope,
          accumulator: number,
          config: typeof blackProbeRope | typeof redProbeRope,
          frameSeconds: number,
        ) => {
          let nextAccumulator = accumulator + frameSeconds;
          let steps = 0;

          while (
            nextAccumulator >= config.fixedStep &&
            steps < config.maxSubSteps
          ) {
            stepRope(rope, {
              gravity: config.gravity,
              damping: config.damping,
              iterations: config.iterations,
              dt: config.fixedStep,
            });
            nextAccumulator -= config.fixedStep;
            steps += 1;
          }
          if (nextAccumulator > config.fixedStep) nextAccumulator = 0;
          return nextAccumulator;
        };

        const sleep = () => {
          if (!running) return;
          running = false;
          gsap.ticker.remove(tick);
        };

        const tick = (_time: number, deltaTimeMs: number) => {
          if (disabled) {
            sleep();
            return;
          }

          if (deltaTimeMs > redProbeRope.slowFrameMs) {
            slowFrames += 1;
            if (slowFrames >= redProbeRope.maxSlowFrames) {
              disabled = true;
              ctx.clearRect(0, 0, viewWidth, viewHeight);
              canvas.style.display = "none";
              sleep();
              return;
            }
          } else {
            slowFrames = 0;
          }

          const scrollY = window.scrollY;
          const scrollDelta = scrollY - lastScrollY;
          lastScrollY = scrollY;

          if (scrollDelta !== 0) {
            applyScrollJerk(
              blackRope,
              scrollDelta,
              blackProbeRope.scrollJerkFactor,
              blackProbeRope.maxScrollJerk,
            );
            if (!isDesktop) {
              applyScrollJerk(
                redRope,
                scrollDelta,
                redProbeRope.scrollJerkFactor,
                redProbeRope.maxScrollJerk,
              );
            }
          }

          if (isDesktop && pointerKnown) {
            const tip = redRope.points[redRope.points.length - 1];
            tip.x = clamp(pointer.x, 0, viewWidth);
            tip.y = clamp(pointer.y, 0, viewHeight);
          }

          const frameSeconds = Math.min(
            deltaTimeMs / 1000,
            redProbeRope.maxFrameDelta,
          );
          blackAccumulator = step(
            blackRope,
            blackAccumulator,
            blackProbeRope,
            frameSeconds,
          );

          const redVisible = isRedVisible();
          if (redVisible) {
            updateRedRestLength();
            redAccumulator = step(
              redRope,
              redAccumulator,
              redProbeRope,
              frameSeconds,
            );
          }

          render();

          const movement = redVisible
            ? Math.max(getMaxMovement(blackRope), getMaxMovement(redRope))
            : getMaxMovement(blackRope);
          if (scrollDelta === 0 && movement < redProbeRope.sleepMovement) {
            quietFrames += 1;
          } else {
            quietFrames = 0;
          }
          if (quietFrames >= redProbeRope.sleepFrames) sleep();
        };

        const wake = () => {
          quietFrames = 0;
          if (document.hidden || disabled || running) return;
          running = true;
          gsap.ticker.add(tick);
        };

        const onScroll = () => {
          wake();
        };

        const onPointer = (event: PointerEvent) => {
          if (!isDesktop) return;
          const nextX = event.clientX;
          const nextY = event.clientY;
          if (
            pointerKnown &&
            Math.abs(nextX - pointer.x) < 0.01 &&
            Math.abs(nextY - pointer.y) < 0.01
          ) {
            return;
          }

          const wasKnown = pointerKnown;
          pointer.x = nextX;
          pointer.y = nextY;
          pointerKnown = true;

          if (!wasKnown) {
            rebuildRedRope();
            render();
          }
          wake();
        };

        const onResize = () => {
          if (disabled) return;
          resizeCanvas();
          isDesktop = window.innerWidth >= redProbeRope.desktopMinWidth;
          rebuildRopes();
          render();
          wake();
        };

        const onVisibilityChange = () => {
          if (document.hidden) {
            sleep();
          } else {
            lastScrollY = window.scrollY;
            wake();
          }
        };

        resizeCanvas();
        rebuildRopes();
        render();
        wake();

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("pointermove", onPointer, { passive: true });
        window.addEventListener("pointerdown", onPointer, { passive: true });
        window.addEventListener("pointerover", onPointer, {
          passive: true,
          capture: true,
        });
        window.addEventListener("resize", onResize);
        document.addEventListener("visibilitychange", onVisibilityChange);

        return () => {
          sleep();
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("pointermove", onPointer);
          window.removeEventListener("pointerdown", onPointer);
          window.removeEventListener("pointerover", onPointer, true);
          window.removeEventListener("resize", onResize);
          document.removeEventListener("visibilitychange", onVisibilityChange);
          canvas.style.display = "";
          ctx.clearRect(0, 0, viewWidth, viewHeight);
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: canvasRef },
  );

  return (
    <canvas ref={canvasRef} aria-hidden="true" className="probe-rope-layer" />
  );
}
