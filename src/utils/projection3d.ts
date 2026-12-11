import { drawMathCanvasText } from './canvasMath';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Camera3D {
  yaw: number; // radians around vertical axis (x in EM coords)
  pitch: number; // radians elevation
  fov: number;
  distance: number;
  centerX: number;
  centerY: number;
  scale: number;
}

export interface ProjectedPoint {
  sx: number;
  sy: number;
  depth: number;
}

/**
 * Projects EM 3D coordinates (x = vertical up, z = horizontal right/propagation normal, y = depth out-of-plane)
 * onto 2D canvas screen coordinates.
 */
export function projectPoint(p: Vec3, cam: Camera3D): ProjectedPoint {
  // Map EM coordinates (x: up, z: right, y: out-of-screen toward viewer)
  // to standard viewer space (vx: right, vy: up, vz: toward viewer)
  const vx0 = p.z;
  const vy0 = p.x;
  const vz0 = p.y;

  // Rotate around vertical axis (vy0) by yaw
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);
  const vx1 = vx0 * cy + vz0 * sy;
  const vz1 = -vx0 * sy + vz0 * cy;
  const vy1 = vy0;

  // Rotate around horizontal axis (vx1) by pitch
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const vy2 = vy1 * cp - vz1 * sp;
  const vz2 = vy1 * sp + vz1 * cp;
  const vx2 = vx1;

  const persp = cam.fov / Math.max(0.5, cam.distance - vz2);
  return {
    sx: cam.centerX + vx2 * persp * cam.scale,
    sy: cam.centerY - vy2 * persp * cam.scale,
    depth: vz2,
  };
}

export function drawPolygon3D(
  ctx: CanvasRenderingContext2D,
  pts: Vec3[],
  cam: Camera3D,
  fillStyle: string,
  strokeStyle?: string,
  lineWidth = 1.2,
  dashed = false
) {
  if (pts.length < 3) return;
  const projected = pts.map((p) => projectPoint(p, cam));
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(projected[0].sx, projected[0].sy);
  for (let i = 1; i < projected.length; i++) {
    ctx.lineTo(projected[i].sx, projected[i].sy);
  }
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  if (strokeStyle) {
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLine3D(
  ctx: CanvasRenderingContext2D,
  a: Vec3,
  b: Vec3,
  cam: Camera3D,
  color: string,
  lineWidth = 1.6,
  dashed = false
) {
  const pa = projectPoint(a, cam);
  const pb = projectPoint(b, cam);
  ctx.save();
  if (dashed) ctx.setLineDash([5, 4]);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pa.sx, pa.sy);
  ctx.lineTo(pb.sx, pb.sy);
  ctx.stroke();
  ctx.restore();
}

export function drawArrow3D(
  ctx: CanvasRenderingContext2D,
  a: Vec3,
  b: Vec3,
  cam: Camera3D,
  color: string,
  lineWidth = 2.6,
  headLen = 10,
  midHead = false
) {
  const pa = projectPoint(a, cam);
  const pb = projectPoint(b, cam);
  const dx = pb.sx - pa.sx;
  const dy = pb.sy - pa.sy;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pa.sx, pa.sy);
  ctx.lineTo(
    midHead ? pb.sx : pb.sx - Math.cos(angle) * (headLen * 0.6),
    midHead ? pb.sy : pb.sy - Math.sin(angle) * (headLen * 0.6)
  );
  ctx.stroke();

  const hx = midHead ? pa.sx + dx * 0.58 : pb.sx;
  const hy = midHead ? pa.sy + dy * 0.58 : pb.sy;
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(
    hx - headLen * Math.cos(angle - Math.PI / 6),
    hy - headLen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    hx - headLen * Math.cos(angle + Math.PI / 6),
    hy - headLen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawLabel3D(
  ctx: CanvasRenderingContext2D,
  p: Vec3,
  cam: Camera3D,
  text: string,
  color: string,
  font = '600 12px "Plus Jakarta Sans", sans-serif',
  offsetX = 6,
  offsetY = -6
) {
  const proj = projectPoint(p, cam);
  drawMathCanvasText(ctx, text, proj.sx + offsetX, proj.sy + offsetY, {
    color,
    font,
  });
}
