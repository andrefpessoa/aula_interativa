import React, { useEffect, useRef } from 'react';

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Pulse {
  from: Node;
  to: Node;
  t: number; // 0..1 progress along the edge
  speed: number;
}

const NODE_AREA = 26000; // px² per node — lower = denser mesh
const MAX_NODES = 90;
const LINK_DISTANCE = 150;
const MOUSE_REPEL_RADIUS = 140;
const MOUSE_REPEL_STRENGTH = 18;
const DRIFT_SPEED = 0.06;
const PULSE_SPAWN_MS = 550;
const PULSE_SPEED_MIN = 0.006;
const PULSE_SPEED_MAX = 0.014;

// Dark-mode palette only — the mesh is a dark-theme signature and doesn't
// render at all in light mode (see the early return below), so there's no
// light variant to keep in sync here. Matches the app's dark-mode
// border-subtle / accent-glow / accent-primary tokens.
const LINE_COLOR = 'oklch(30% 0.02 30)';
const PULSE_COLOR = 'oklch(78% 0.17 195)';
const DOT_COLOR = 'oklch(56% 0.18 142)';

interface NetworkBackgroundProps {
  theme: 'dark' | 'light';
}

/**
 * Atmospheric node mesh behind live-presentation screens — a calm nod to
 * render.com's connected-network motif, reinterpreted with the app's accent
 * green. Deliberately subtle: thin low-opacity lines, occasional data pulses,
 * gentle mouse parallax. Static (no animation loop at all) when the visitor
 * has prefers-reduced-motion set. Doesn't render anything in light mode —
 * that theme exists for classroom visibility accessibility, so it favors
 * flat, distraction-free contrast over atmosphere.
 */
export const NetworkBackground: React.FC<NetworkBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (theme === 'light') {
      // Clear any leftover frame from a prior dark-mode render, then stop.
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lineColor = LINE_COLOR;
    const pulseColor = PULSE_COLOR;
    const dotColor = DOT_COLOR;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes: Node[] = [];
    let pulses: Pulse[] = [];
    let mouseX = -9999;
    let mouseY = -9999;
    let rafId = 0;
    let spawnTimer = 0;
    let lastFrame = performance.now();

    function buildNodes() {
      const count = Math.min(MAX_NODES, Math.max(18, Math.floor((width * height) / NODE_AREA)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * DRIFT_SPEED,
        vy: (Math.random() - 0.5) * DRIFT_SPEED,
      }));
      pulses = [];
    }

    function resize() {
      const parent = canvas!.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
    }

    function drawStatic() {
      ctx!.clearRect(0, 0, width, height);
      ctx!.strokeStyle = lineColor;
      ctx!.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < LINK_DISTANCE) {
            ctx!.globalAlpha = 0.12 * (1 - dist / LINK_DISTANCE) + 0.03;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.stroke();
          }
        }
      }
      ctx!.globalAlpha = 0.35;
      ctx!.fillStyle = dotColor;
      for (const n of nodes) {
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, 1.4, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
    }

    function step(now: number) {
      const dt = Math.min(now - lastFrame, 48);
      lastFrame = now;

      for (const n of nodes) {
        n.x += n.vx * (dt / 16);
        n.y += n.vy * (dt / 16);
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        n.x = Math.max(0, Math.min(width, n.x));
        n.y = Math.max(0, Math.min(height, n.y));

        const dx = n.x - mouseX;
        const dy = n.y - mouseY;
        const d = Math.hypot(dx, dy);
        if (d < MOUSE_REPEL_RADIUS && d > 0.001) {
          const force = ((MOUSE_REPEL_RADIUS - d) / MOUSE_REPEL_RADIUS) * MOUSE_REPEL_STRENGTH;
          n.x += (dx / d) * force * (dt / 1000);
          n.y += (dy / d) * force * (dt / 1000);
        }
      }

      ctx!.clearRect(0, 0, width, height);

      const edges: Array<[Node, Node]> = [];
      ctx!.strokeStyle = lineColor;
      ctx!.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < LINK_DISTANCE) {
            edges.push([a, b]);
            ctx!.globalAlpha = 0.12 * (1 - dist / LINK_DISTANCE) + 0.03;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.stroke();
          }
        }
      }

      ctx!.globalAlpha = 0.35;
      ctx!.fillStyle = dotColor;
      for (const n of nodes) {
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, 1.4, 0, Math.PI * 2);
        ctx!.fill();
      }

      spawnTimer += dt;
      if (spawnTimer > PULSE_SPAWN_MS && edges.length > 0) {
        spawnTimer = 0;
        if (Math.random() < 0.7) {
          const [from, to] = edges[Math.floor(Math.random() * edges.length)];
          pulses.push({
            from,
            to,
            t: 0,
            speed: PULSE_SPEED_MIN + Math.random() * (PULSE_SPEED_MAX - PULSE_SPEED_MIN),
          });
        }
      }

      ctx!.fillStyle = pulseColor;
      pulses = pulses.filter((p) => p.t < 1);
      for (const p of pulses) {
        p.t += p.speed * dt;
        const x = p.from.x + (p.to.x - p.from.x) * p.t;
        const y = p.from.y + (p.to.y - p.from.y) * p.t;
        const fade = p.t < 0.15 ? p.t / 0.15 : p.t > 0.85 ? (1 - p.t) / 0.15 : 1;
        ctx!.globalAlpha = Math.max(0, Math.min(1, fade)) * 0.9;
        ctx!.beginPath();
        ctx!.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;

      rafId = requestAnimationFrame(step);
    }

    resize();

    if (prefersReducedMotion) {
      drawStatic();
    } else {
      lastFrame = performance.now();
      rafId = requestAnimationFrame(step);
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas!.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    const handleMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };
    const handleResize = () => {
      resize();
      if (prefersReducedMotion) drawStatic();
    };
    const handleVisibility = () => {
      if (prefersReducedMotion) return;
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        lastFrame = performance.now();
        rafId = requestAnimationFrame(step);
      }
    };

    if (!prefersReducedMotion) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseleave', handleMouseLeave);
      document.addEventListener('visibilitychange', handleVisibility);
    }
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
