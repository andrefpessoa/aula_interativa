// Pure camera math for the spatial (Prezi-style) canvas — no DOM, no React, so it's
// easy to reason about independently of SpatialCanvas.tsx's rendering/input concerns.

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

export interface Viewport {
  width: number;
  height: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function sampleFlight(from: CameraState, to: CameraState, t: number): CameraState {
  const eased = easeInOutCubic(clamp(t, 0, 1));
  return {
    x: lerp(from.x, to.x, eased),
    y: lerp(from.y, to.y, eased),
    zoom: lerp(from.zoom, to.zoom, eased),
  };
}

// Single shared transform for the world container: centers the viewport on
// (camera.x, camera.y) at the given zoom. Only `transform` is ever animated —
// never left/top/width/height — so the browser can composite it on the GPU.
export function worldTransform(camera: CameraState, viewport: Viewport): string {
  const cx = viewport.width / 2;
  const cy = viewport.height / 2;
  return `translate(${cx}px, ${cy}px) scale(${camera.zoom}) translate(${-camera.x}px, ${-camera.y}px)`;
}

export interface ScreenPoint {
  x: number;
  y: number;
}

export function screenToWorld(screen: ScreenPoint, camera: CameraState, viewport: Viewport): ScreenPoint {
  const cx = viewport.width / 2;
  const cy = viewport.height / 2;
  return {
    x: camera.x + (screen.x - cx) / camera.zoom,
    y: camera.y + (screen.y - cy) / camera.zoom,
  };
}

export interface ZoomLimits {
  min: number;
  max: number;
}

// Zooms by `deltaZoom` while keeping the world point under `screenPoint` fixed on
// screen — the standard "zoom to cursor" / pinch-to-zoom feel.
export function zoomAroundScreenPoint(
  camera: CameraState,
  deltaZoom: number,
  screenPoint: ScreenPoint,
  viewport: Viewport,
  limits: ZoomLimits
): CameraState {
  const worldPoint = screenToWorld(screenPoint, camera, viewport);
  const newZoom = clamp(camera.zoom + deltaZoom, limits.min, limits.max);
  const cx = viewport.width / 2;
  const cy = viewport.height / 2;
  return {
    zoom: newZoom,
    x: worldPoint.x - (screenPoint.x - cx) / newZoom,
    y: worldPoint.y - (screenPoint.y - cy) / newZoom,
  };
}

// Camera framing that fits the whole canvas (with a little padding) inside the
// viewport — used for the overview ('O' key / minimap click-away).
export function fitCamera(canvasSize: { width: number; height: number }, viewport: Viewport, padding = 0.92): CameraState {
  const width = viewport.width || 1280;
  const height = viewport.height || 720;
  const zoom = clamp(Math.min(width / canvasSize.width, height / canvasSize.height) * padding, 0.02, 4);
  return { x: canvasSize.width / 2, y: canvasSize.height / 2, zoom };
}

// Camera framing that centers a single node of size (w,h) and fills a target
// fraction of the shorter viewport side — used when flying to a specific slide.
export function focusCamera(
  node: { x: number; y: number; w: number; h: number },
  viewport: Viewport,
  fillRatio = 0.82
): CameraState {
  const width = viewport.width || 1280;
  const height = viewport.height || 720;
  const zoom = clamp(Math.min(width / node.w, height / node.h) * fillRatio, 0.05, 4);
  return { x: node.x, y: node.y, zoom };
}
