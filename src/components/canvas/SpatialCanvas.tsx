import React, { useEffect, useRef, useState } from 'react';
import { SlideData, PresentationState } from '../../types/presentation';
import { SlideRenderer } from '../SlideRenderer';
import {
  CameraState,
  Viewport,
  fitCamera,
  focusCamera,
  sampleFlight,
  screenToWorld,
  worldTransform,
  zoomAroundScreenPoint,
} from '../../utils/spatialCamera';
import { Maximize2, MousePointerClick } from 'lucide-react';

const DEFAULT_NODE_W = 1200;
const DEFAULT_NODE_H = 760;
const ZOOM_LIMITS = { min: 0.05, max: 3 };
const WHEEL_ZOOM_SENSITIVITY = 0.0016;
const DRAG_THRESHOLD_PX = 4;
const FLIGHT_DURATION_MS = 750;
const REDUCED_MOTION_DURATION_MS = 150;

interface NodeLayout {
  slide: SlideData;
  x: number;
  y: number;
  w: number;
  h: number;
}

function layoutNodes(slides: SlideData[]): NodeLayout[] {
  return slides.map((slide, i) => {
    const pos = slide.canvasPosition || { x: i * 1400, y: 0, zoom: 1 };
    return {
      slide,
      x: pos.x,
      y: pos.y,
      w: pos.w || DEFAULT_NODE_W,
      h: pos.h || DEFAULT_NODE_H,
    };
  });
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

interface SpatialCanvasProps {
  slides: SlideData[];
  currentSlideIndex: number;
  canvasSize: { width: number; height: number };
  state: PresentationState;
  courseLabel: string;
  onJumpToSlide: (index: number) => void;
}

// Prezi-style pan/zoom stage: every slide is a fixed-size card positioned once on a
// shared "world" canvas; a single transform on the world container moves/scales the
// camera. Cards never move individually and never animate left/top/width/height —
// only the one shared `transform` changes, which is what keeps this smooth even
// with a couple dozen fully-rendered cards on screen during the overview.
export const SpatialCanvas: React.FC<SpatialCanvasProps> = ({
  slides,
  currentSlideIndex,
  canvasSize,
  state,
  courseLabel,
  onJumpToSlide,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<CameraState>({ x: canvasSize.width / 2, y: canvasSize.height / 2, zoom: 0.3 });
  const flightHandle = useRef<number | null>(null);
  const [viewport, setViewport] = useState<Viewport>({ width: 0, height: 0 });
  const [overview, setOverview] = useState(false);
  const hasMounted = useRef(false);

  const nodes = layoutNodes(slides);

  const applyCamera = (next: CameraState) => {
    cameraRef.current = next;
    if (worldRef.current) worldRef.current.style.transform = worldTransform(next, viewport);
    if (gridRef.current) {
      const size = 96 * next.zoom;
      gridRef.current.style.backgroundSize = `${size}px ${size}px`;
      gridRef.current.style.backgroundPosition = `${viewport.width / 2 - next.x * next.zoom}px ${
        viewport.height / 2 - next.y * next.zoom
      }px`;
    }
  };

  const cancelFlight = () => {
    if (flightHandle.current !== null) {
      cancelAnimationFrame(flightHandle.current);
      flightHandle.current = null;
    }
  };

  const flyTo = (target: CameraState, instant = false) => {
    cancelFlight();
    const from = cameraRef.current;
    const duration = instant ? 0 : prefersReducedMotion() ? REDUCED_MOTION_DURATION_MS : FLIGHT_DURATION_MS;
    if (duration <= 0) {
      applyCamera(target);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      applyCamera(sampleFlight(from, target, t));
      if (t < 1) {
        flightHandle.current = requestAnimationFrame(step);
      } else {
        flightHandle.current = null;
      }
    };
    flightHandle.current = requestAnimationFrame(step);
  };

  // Track viewport size.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setViewport({ width, height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Fly the camera to the current slide whenever it changes (from arrow keys, the
  // slide grid, Q&A, etc. — anything that moves votingEngine's currentSlideIndex).
  // Skipped while the presenter is free-panning the overview.
  useEffect(() => {
    if (viewport.width === 0 || overview) return;
    const node = nodes[currentSlideIndex];
    if (!node) return;
    flyTo(focusCamera(node, viewport), !hasMounted.current);
    hasMounted.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlideIndex, viewport.width, viewport.height, overview]);

  const toggleOverview = () => {
    setOverview((was) => {
      const next = !was;
      if (next) {
        flyTo(fitCamera(canvasSize, viewport));
      } else {
        const node = nodes[currentSlideIndex];
        if (node) flyTo(focusCamera(node, viewport));
      }
      return next;
    });
  };

  // Local keyboard: overview toggle only ('O'/Escape) — slide-to-slide navigation
  // (arrows/space) stays owned by PresentationLayout's existing global handler so
  // canvas and linear decks behave identically for that part.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'o' || e.key === 'O' || e.key === 'Escape') {
        toggleOverview();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overview, currentSlideIndex, viewport.width, viewport.height]);

  // Wheel = free zoom around the cursor; drag = free pan. Both cancel any in-flight
  // animation and leave `overview` as whatever it already was (panning around while
  // "in overview" is exactly how you explore the canvas before picking a card).
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelFlight();
      const rect = el.getBoundingClientRect();
      applyCamera(
        zoomAroundScreenPoint(
          cameraRef.current,
          -e.deltaY * WHEEL_ZOOM_SENSITIVITY,
          { x: e.clientX - rect.left, y: e.clientY - rect.top },
          viewport,
          ZOOM_LIMITS
        )
      );
    };

    let dragging = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragging = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.buttons !== 1) return;
      if (!dragging) {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) < DRAG_THRESHOLD_PX) return;
        dragging = true;
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        cancelFlight();
      }
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      const cam = cameraRef.current;
      applyCamera({ ...cam, x: cam.x - dx / cam.zoom, y: cam.y - dy / cam.zoom });
    };
    const onPointerUp = () => {
      dragging = false;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewport]);

  // Apply the current camera immediately when the viewport first gets a real size
  // (the slide-follow effect above only fires camera *flights*, not this initial paint).
  useEffect(() => {
    if (viewport.width === 0) return;
    applyCamera(cameraRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewport]);

  return (
    <div ref={viewportRef} className="relative w-full h-full overflow-hidden cursor-grab active:cursor-grabbing">
      {/* Subtle world-locked mesh, echoing the spatial-canvas identity without a new palette. */}
      <div
        ref={gridRef}
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, oklch(60% 0.02 60 / 0.08) 1px, transparent 1px), linear-gradient(to bottom, oklch(60% 0.02 60 / 0.08) 1px, transparent 1px)',
        }}
      />

      <div ref={worldRef} className="absolute top-0 left-0" style={{ transformOrigin: '0 0' }}>
        {/* Path lines connecting consecutive blocks, reinforcing "this is one journey". */}
        <svg
          className="absolute top-0 left-0 pointer-events-none overflow-visible"
          width={canvasSize.width}
          height={canvasSize.height}
        >
          <polyline
            points={nodes.map((n) => `${n.x},${n.y}`).join(' ')}
            fill="none"
            stroke="oklch(56% 0.18 142 / 0.25)"
            strokeWidth={4}
            strokeDasharray="2 14"
            strokeLinecap="round"
          />
        </svg>

        {nodes.map((node, i) => (
          <div
            key={node.slide.id}
            className={`absolute rounded-3xl overflow-hidden transition-shadow ${
              i === currentSlideIndex && !overview
                ? 'ring-2 ring-accent-primary shadow-2xl'
                : overview
                  ? 'ring-1 ring-border-subtle hover:ring-accent-primary cursor-pointer'
                  : 'ring-1 ring-border-subtle opacity-70'
            }`}
            style={{
              left: node.x - node.w / 2,
              top: node.y - node.h / 2,
              width: node.w,
              height: node.h,
              background: 'var(--color-bg-base)',
            }}
            onClick={() => {
              if (!overview) return;
              setOverview(false);
              onJumpToSlide(i);
            }}
          >
            <SlideRenderer slide={node.slide} state={state} courseLabel={courseLabel} />
          </div>
        ))}
      </div>

      <button
        onClick={toggleOverview}
        className="absolute bottom-4 right-4 z-20 flex items-center gap-1.5 bg-bg-surface/90 backdrop-blur-md border border-border-subtle text-text-secondary hover:text-text-primary text-xs font-display font-bold px-3 py-2 rounded-xl shadow-lg cursor-pointer"
        title="Visão geral do canvas ('O')"
      >
        <Maximize2 className="w-3.5 h-3.5" />
        {overview ? 'Voltar ao bloco atual' : 'Visão geral'}
      </button>

      {overview && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-bg-surface/90 backdrop-blur-md border border-border-subtle text-text-secondary text-xs font-display font-bold px-3 py-2 rounded-xl shadow-lg">
          <MousePointerClick className="w-3.5 h-3.5 text-accent-primary" />
          Clique num bloco para ir até ele
        </div>
      )}
    </div>
  );
};
