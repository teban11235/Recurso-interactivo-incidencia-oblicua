import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Layers,
  Move,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ControlSlider } from '../ControlSlider';
import { MathTex } from '../MathTex';
import { C_0, ETA_0, degToRad } from '../../utils/physics';
import { drawMathCanvasText } from '../../utils/canvasMath';
import { getSciPalette } from '../../utils/theme';
import {
  Camera3D,
  Vec3,
  drawArrow3D,
  drawLabel3D,
  drawLine3D,
  drawPolygon3D,
  projectPoint,
} from '../../utils/projection3d';

type ViewMode = '2d' | '3d';

const DEFAULT_THETA = 40;
const DEFAULT_ER = 1.0;
const DEFAULT_MR = 1.0;
const DEFAULT_FREQ_MHZ = 240;
const DEFAULT_YAW = -0.52;
const DEFAULT_PITCH = 0.30;

export function PlaneWaveLab() {
  const [viewMode, setViewMode] = useState<ViewMode>('2d');
  const [thetaDeg, setThetaDeg] = useState(DEFAULT_THETA);
  const [er, setEr] = useState(DEFAULT_ER);
  const [mr, setMr] = useState(DEFAULT_MR);
  const [freqMHz, setFreqMHz] = useState(DEFAULT_FREQ_MHZ);
  const [showPhasePlanes, setShowPhasePlanes] = useState(true);
  const [showWaveRibbon, setShowWaveRibbon] = useState(true);
  const [showComponents, setShowComponents] = useState(true);
  const [showIncidencePlane, setShowIncidencePlane] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);

  // 3D interactive orbit camera
  const [camYaw, setCamYaw] = useState(DEFAULT_YAW);
  const [camPitch, setCamPitch] = useState(DEFAULT_PITCH);
  const dragRef = useRef<{ active: boolean; x: number; y: number; yaw: number; pitch: number }>({
    active: false,
    x: 0,
    y: 0,
    yaw: DEFAULT_YAW,
    pitch: DEFAULT_PITCH,
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(0);

  // Physics quantities in lossless Medium 1 (z < 0)
  const thetaRad = degToRad(thetaDeg);
  const n1 = Math.sqrt(er * mr);
  const eta1 = ETA_0 * Math.sqrt(mr / er);
  const u1 = C_0 / n1;
  const u1OverC = 1 / n1;
  const freqHz = freqMHz * 1e6;
  const omega = 2 * Math.PI * freqHz;
  const k1 = omega / u1; // rad/m
  const lambda1 = u1 / freqHz; // m
  const kix = k1 * Math.sin(thetaRad);
  const kiz = k1 * Math.cos(thetaRad);

  const paramsRef = useRef({
    viewMode,
    thetaDeg,
    thetaRad,
    er,
    mr,
    n1,
    eta1,
    u1OverC,
    freqMHz,
    k1,
    lambda1,
    kix,
    kiz,
    showPhasePlanes,
    showWaveRibbon,
    showComponents,
    showIncidencePlane,
    isPlaying,
    camYaw,
    camPitch,
  });
  paramsRef.current = {
    viewMode,
    thetaDeg,
    thetaRad,
    er,
    mr,
    n1,
    eta1,
    u1OverC,
    freqMHz,
    k1,
    lambda1,
    kix,
    kiz,
    showPhasePlanes,
    showWaveRibbon,
    showComponents,
    showIncidencePlane,
    isPlaying,
    camYaw,
    camPitch,
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTime = performance.now();

    const drawHaloText = (
      ctx: CanvasRenderingContext2D,
      text: string,
      x: number,
      y: number,
      color: string,
      font: string,
      align: CanvasTextAlign = 'left',
      haloColor = 'rgba(255, 255, 255, 0.92)'
    ) => {
      drawMathCanvasText(ctx, text, x, y, {
        color,
        font,
        align,
        haloColor,
      });
    };

    const drawArrow2D = (
      ctx: CanvasRenderingContext2D,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      width = 2.8,
      headLen = 10,
      headAtMid = false
    ) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 2) return;
      const angle = Math.atan2(dy, dx);

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(
        headAtMid ? x2 : x2 - Math.cos(angle) * (headLen * 0.55),
        headAtMid ? y2 : y2 - Math.sin(angle) * (headLen * 0.55)
      );
      ctx.stroke();

      const hx = headAtMid ? x1 + dx * 0.58 : x2;
      const hy = headAtMid ? y1 + dy * 0.58 : y2;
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
    };

    const drawDotOrCross2D = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      mode: 'dot' | 'cross',
      color: string,
      radius = 8.5,
      bgColor = '#FFFFFF'
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = bgColor;
      ctx.fill();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = color;
      ctx.stroke();

      if (mode === 'dot') {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2.6, radius * 0.34), 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      } else {
        const d = radius * 0.52;
        ctx.beginPath();
        ctx.moveTo(cx - d, cy - d);
        ctx.lineTo(cx + d, cy + d);
        ctx.moveTo(cx + d, cy - d);
        ctx.lineTo(cx - d, cy + d);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.restore();
    };

    const draw2D = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const p = paramsRef.current;
      const pal = getSciPalette(document.documentElement.classList.contains('dark'));
      const ti = p.thetaRad;
      const isNormal = p.thetaDeg < 1.5;

      // Layout: Medium 1 (z < 0) occupies left ~72%, Boundary at z = 0, Medium 2 (z > 0) on right
      const boundX = Math.round(w * 0.72);
      const originY = Math.round(h * 0.44);
      const pad = 12;

      // Clean outer frame
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // Medium 1 (z < 0) subtle warm amber tint reflecting permittivity er1
      ctx.fillStyle = pal.medium1Tint(p.er);
      ctx.fillRect(0, 0, boundX, h);

      // Medium 2 (z > 0) subtle sky-blue tint
      ctx.fillStyle = pal.medium2Tint(1.0);
      ctx.fillRect(boundX, 0, w - boundX, h);

      // Subtle coordinate grid aligned to (boundX, originY)
      const gridStep = 34;
      ctx.save();
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      for (let gx = boundX % gridStep; gx < w; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, pad);
        ctx.lineTo(gx, h - 30);
        ctx.stroke();
      }
      for (let gy = originY % gridStep; gy < h - 28; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(pad, gy);
        ctx.lineTo(w - pad, gy);
        ctx.stroke();
      }
      ctx.restore();

      // Dashed frame representing Plane of Incidence (x-z)
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = pal.frame;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad - 30);
      ctx.restore();

      // Unit propagation vector of incident wave in canvas coords (+z right, +x up)
      const kiUx = Math.cos(ti);
      const kiUy = -Math.sin(ti);
      // Transverse E_i unit vector in xz plane (cos(ti) a_x - sin(ti) a_z) -> canvas (-sin(ti), -cos(ti))
      const eUx = -Math.sin(ti);
      const eUy = -Math.cos(ti);

      // Physical spatial wavelength on canvas scaled by BOTH frequency f and refractive index n1
      const fRatio = p.freqMHz / DEFAULT_FREQ_MHZ;
      const lambdaPx = Math.max(22, Math.min(172, 82 / (fRatio * p.n1)));
      const phaseFrac = ((phaseRef.current / (Math.PI * 2)) % 1 + 1) % 1;

      // 1. Moving constant-phase wavefronts (k_i · r = cte), strictly clipped to Medium 1 (z < 0)
      if (p.showPhasePlanes) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(pad, pad, boundX - pad, h - pad - 30);
        ctx.clip();

        ctx.strokeStyle = pal.navySoft;
        ctx.lineWidth = 1.5;
        const maxSpan = Math.hypot(boundX, h) + lambdaPx * 2;
        const count = Math.ceil(maxSpan / lambdaPx) + 2;
        for (let idx = -count; idx <= count; idx++) {
          const dist = (idx + phaseFrac) * lambdaPx;
          const cx = boundX + kiUx * dist;
          const cy = originY + kiUy * dist;
          ctx.beginPath();
          ctx.moveTo(cx - eUx * 620, cy - eUy * 620);
          ctx.lineTo(cx + eUx * 620, cy + eUy * 620);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2. Horizontal z-axis (normal line)
      ctx.save();
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pad + 6, originY);
      ctx.lineTo(w - pad - 10, originY);
      ctx.stroke();
      // +z arrowhead
      ctx.fillStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(w - pad - 4, originY);
      ctx.lineTo(w - pad - 13, originY - 4);
      ctx.lineTo(w - pad - 13, originY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. Vertical Boundary z = 0 (also +x axis) in UTPL amber-gold
      ctx.save();
      ctx.strokeStyle = pal.gold;
      ctx.fillStyle = pal.gold;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(boundX, h - 32);
      ctx.lineTo(boundX, pad + 12);
      ctx.stroke();
      // +x arrowhead at top of boundary
      ctx.beginPath();
      ctx.moveTo(boundX, pad + 6);
      ctx.lineTo(boundX - 4.5, pad + 16);
      ctx.lineTo(boundX + 4.5, pad + 16);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 4. Normal vector a_n pointing into Medium 2 (+z)
      drawArrow2D(ctx, boundX, originY, boundX + 60, originY, pal.sky, 3.0, 10);
      drawHaloText(
        ctx,
        'aₙ (normal)',
        boundX + 10,
        originY + 20,
        pal.skyText,
        '700 12px "IBM Plex Mono", monospace',
        'left',
        pal.halo
      );

      // Compute ray length inside Medium 1 so it scales cleanly across all screen sizes
      const maxLenX = kiUx > 0.05 ? (boundX - pad - 54) / kiUx : 9999;
      const maxLenY = Math.abs(kiUy) > 0.05 ? (h - 68 - originY) / Math.abs(kiUy) : 9999;
      const rayLen = Math.max(130, Math.min(Math.min(w * 0.56, h * 0.62), maxLenX, maxLenY));

      const incStartX = boundX - kiUx * rayLen;
      const incStartY = originY - kiUy * rayLen;

      // 5. Vector decomposition k_ix and k_iz (shown cleanly when theta >= 1.5 deg)
      if (p.showComponents && !isNormal) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = pal.gold;
        ctx.lineWidth = 1.8;
        // Horizontal leg k_iz (from incStart to boundary at y = incStartY)
        ctx.beginPath();
        ctx.moveTo(incStartX, incStartY);
        ctx.lineTo(boundX, incStartY);
        ctx.stroke();
        // Vertical leg k_ix along z = 0 (offset 2px left of boundary so it stays visible)
        ctx.beginPath();
        ctx.moveTo(boundX - 2, incStartY);
        ctx.lineTo(boundX - 2, originY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Right-angle corner square at (boundX, incStartY)
        const sq = 11;
        ctx.strokeStyle = pal.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(boundX - sq - 2, incStartY - sq, sq, sq);
        ctx.restore();

        // Component labels
        const kzMidX = (incStartX + boundX) * 0.52;
        drawHaloText(
          ctx,
          `k_{iz} = ${p.kiz.toFixed(2)} rad/m`,
          kzMidX,
          incStartY + 18,
          pal.goldText,
          '600 11.5px "IBM Plex Mono", monospace',
          'center',
          pal.halo
        );

        const kxMidY = (incStartY + originY) * 0.5 + 4;
        drawHaloText(
          ctx,
          `k_{ix} = ${p.kix.toFixed(2)} rad/m`,
          boundX + 10,
          kxMidY,
          pal.goldText,
          '600 11.5px "IBM Plex Mono", monospace',
          'left',
          pal.halo
        );
      }

      // 6. Animated sinusoidal E_i wave ribbon along the incident ray in Medium 1 (z < 0)
      if (p.showWaveRibbon) {
        const waveAmp = 30;
        const samples = 130;

        ctx.save();
        // Clip strictly to Medium 1 (z <= 0)
        ctx.beginPath();
        ctx.rect(pad, pad, boundX - pad, h - pad - 30);
        ctx.clip();

        // Translucent fill under sinusoid
        ctx.beginPath();
        ctx.moveTo(incStartX, incStartY);
        for (let i = 0; i <= samples; i++) {
          const s = (i / samples) * rayLen;
          const psi = ((s - rayLen) / lambdaPx) * Math.PI * 2 - phaseRef.current;
          const amp = Math.cos(psi) * waveAmp;
          const px = incStartX + kiUx * s + eUx * amp;
          const py = incStartY + kiUy * s + eUy * amp;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(boundX, originY);
        ctx.closePath();
        ctx.fillStyle = pal.emeraldFill;
        ctx.fill();

        // Perpendicular field comb lines (sample E_i vectors along the ray)
        ctx.strokeStyle = pal.emeraldComb;
        ctx.lineWidth = 1.25;
        const combCount = Math.max(12, Math.min(28, Math.round(rayLen / 11)));
        for (let i = 1; i < combCount; i++) {
          const s = (i / combCount) * rayLen;
          const psi = ((s - rayLen) / lambdaPx) * Math.PI * 2 - phaseRef.current;
          const amp = Math.cos(psi) * waveAmp;
          const bx = incStartX + kiUx * s;
          const by = incStartY + kiUy * s;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + eUx * amp, by + eUy * amp);
          ctx.stroke();
        }

        // Sinusoid envelope curve
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const s = (i / samples) * rayLen;
          const psi = ((s - rayLen) / lambdaPx) * Math.PI * 2 - phaseRef.current;
          const amp = Math.cos(psi) * waveAmp;
          const px = incStartX + kiUx * s + eUx * amp;
          const py = incStartY + kiUy * s + eUy * amp;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = pal.emerald;
        ctx.lineWidth = 2.1;
        ctx.stroke();

        ctx.restore();
      }

      // 7. Incident propagation ray k_i (arriving from Medium 1 onto z = 0)
      drawArrow2D(ctx, incStartX, incStartY, boundX, originY, pal.navy, 3.2, 11);

      // Incidence point dot at origin (0, 0)
      ctx.save();
      ctx.beginPath();
      ctx.arc(boundX, originY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.navy;
      ctx.fill();
      ctx.restore();

      // 8. Reference triad E_i and H_i (strictly obeying E_i × H_i || k_i: E_i up-left, H_i out-of-page ⊙ +a_y)
      const triadFrac = 0.56;
      const triadX = incStartX + kiUx * (rayLen * triadFrac);
      const triadY = incStartY + kiUy * (rayLen * triadFrac);
      const eArrowLen = 54;
      const eTipX = triadX + eUx * eArrowLen;
      const eTipY = triadY + eUy * eArrowLen;

      drawArrow2D(ctx, triadX, triadY, eTipX, eTipY, pal.emerald, 2.8, 10);
      drawHaloText(
        ctx,
        'Eᵢ',
        eTipX - (isNormal ? 0 : 12),
        eTipY - 8,
        pal.emeraldText,
        '700 13.5px "Outfit", sans-serif',
        isNormal ? 'center' : 'right',
        pal.halo
      );

      // H_i glyph at triad anchor; radius gently reflects relative H/E ratio = sqrt(er/mr)
      const hRel = Math.max(0.65, Math.min(1.55, Math.sqrt(p.er / p.mr)));
      const hRadius = 6.5 + hRel * 2.2;
      drawDotOrCross2D(ctx, triadX, triadY, 'dot', pal.crimson, hRadius, pal.glyphBg);
      drawHaloText(
        ctx,
        'Hᵢ (⊙ +aᵧ)',
        triadX + (isNormal ? 0 : 14),
        triadY + (isNormal ? 26 : 20),
        pal.crimsonText,
        '700 12px "IBM Plex Mono", monospace',
        isNormal ? 'center' : 'left',
        pal.halo
      );

      // Label for k_i placed cleanly near the start of the ray
      drawHaloText(
        ctx,
        'kᵢ (onda incidente)',
        incStartX + (isNormal ? 4 : -6),
        incStartY + (isNormal ? -42 : 20),
        pal.navy,
        '700 12.5px "Outfit", sans-serif',
        'left',
        pal.halo
      );

      // 9. Incidence angle arc theta_i OR clean non-overlapping normal-incidence indicator
      if (!isNormal) {
        const arcR = 46;
        ctx.save();
        ctx.strokeStyle = pal.navy;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(boundX, originY, arcR, Math.PI - ti, Math.PI, false);
        ctx.stroke();
        ctx.restore();

        const midAng = Math.PI - ti * 0.5;
        drawHaloText(
          ctx,
          `θᵢ = ${p.thetaDeg.toFixed(1)}°`,
          boundX + Math.cos(midAng) * (arcR + 34),
          originY + Math.sin(midAng) * (arcR + 22) + 4,
          pal.navy,
          '700 12px "IBM Plex Mono", monospace',
          'center',
          pal.halo
        );
      } else {
        // Placed safely above the ray and far from E_i so it NEVER overlaps
        drawHaloText(
          ctx,
          'Incidencia normal (θ_i = 0° · k_{ix} = 0)',
          boundX - 16,
          originY - 68,
          pal.navy,
          '600 12px "IBM Plex Mono", monospace',
          'right',
          pal.halo
        );
      }

      // 10. Region & axis headers
      drawHaloText(
        ctx,
        'Plano de incidencia (x-z)',
        pad + 12,
        pad + 20,
        pal.navy,
        '700 12.5px "IBM Plex Mono", monospace',
        'left',
        pal.halo
      );
      drawHaloText(
        ctx,
        `Medio 1 · incidencia (εᵣ₁ = ${p.er.toFixed(2)}, μᵣ₁ = ${p.mr.toFixed(2)}, n₁ = ${p.n1.toFixed(2)})`,
        pad + 12,
        pad + 38,
        pal.axisLabel,
        '600 11.5px "IBM Plex Mono", monospace',
        'left',
        pal.halo
      );

      drawHaloText(
        ctx,
        'Frontera (z = 0)',
        boundX - 10,
        pad + 20,
        pal.goldText,
        '700 12px "IBM Plex Mono", monospace',
        'right',
        pal.halo
      );
      drawHaloText(
        ctx,
        'Medio 2 (z > 0)',
        boundX + 10,
        pad + 20,
        pal.skyText,
        '700 12px "IBM Plex Mono", monospace',
        'left',
        pal.halo
      );
      drawHaloText(
        ctx,
        '+x',
        boundX + 10,
        pad + 38,
        pal.axisLabel,
        '700 11.5px "IBM Plex Mono", monospace',
        'left',
        pal.halo
      );
      drawHaloText(
        ctx,
        '+z',
        w - pad - 12,
        originY - 10,
        pal.axisLabel,
        '700 11.5px "IBM Plex Mono", monospace',
        'right',
        pal.halo
      );

      // 11. Physical wavelength caliper bar (dynamically responds to f and er1/mr1)
      const barX1 = pad + 14;
      const barY = h - 46;
      const barW = Math.min(lambdaPx, boundX - 190);
      if (barW > 18) {
        ctx.save();
        ctx.strokeStyle = pal.navy;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(barX1, barY);
        ctx.lineTo(barX1 + barW, barY);
        ctx.moveTo(barX1, barY - 5);
        ctx.lineTo(barX1, barY + 5);
        ctx.moveTo(barX1 + barW, barY - 5);
        ctx.lineTo(barX1 + barW, barY + 5);
        ctx.stroke();
        ctx.restore();

        drawHaloText(
          ctx,
          `λ₁ = ${p.lambda1.toFixed(2)} m · u₁ = ${p.u1OverC.toFixed(2)} c`,
          barX1 + barW + 10,
          barY + 4,
          pal.navy,
          '600 11.5px "IBM Plex Mono", monospace',
          'left',
          pal.halo
        );
      }

      // 12. Bottom status caption
      ctx.fillStyle = pal.textMuted;
      ctx.font = '500 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'Medio 1 (z < 0): onda incidente kᵢ   ·   Frontera z = 0 (ámbar)   ·   Normal aₙ hacia Medio 2 (z > 0)',
        pad + 4,
        h - 10
      );
    };

    const draw3D = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const p = paramsRef.current;
      const pal = getSciPalette(document.documentElement.classList.contains('dark'));
      const ti = p.thetaRad;
      const isNormal = p.thetaDeg < 1.5;

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // Shift world coordinates slightly right so Medium 1 (z < 0) + boundary (z = 0) are centered
      const zOffset = 0.65;
      const shift = (v: Vec3): Vec3 => ({ x: v.x, y: v.y, z: v.z + zOffset });

      const cam: Camera3D = {
        yaw: p.camYaw,
        pitch: p.camPitch,
        fov: 5.5,
        distance: 6.9,
        centerX: w * 0.52,
        centerY: h * 0.50,
        scale: Math.min(w, h) * 0.255,
      };

      const rayLen = 2.35;
      const kiDir: Vec3 = { x: Math.sin(ti), y: 0, z: Math.cos(ti) };
      // E_i unit vector in plane of incidence (xz): cos(ti) a_x - sin(ti) a_z
      const eDir: Vec3 = { x: Math.cos(ti), y: 0, z: -Math.sin(ti) };
      // H_i unit vector perpendicular to plane of incidence: +a_y (strictly E_i × H_i = k_i)
      const hDir: Vec3 = { x: 0, y: 1, z: 0 };

      // Physical 3D spatial wavelength & H/E visual scale
      const fRatio = p.freqMHz / DEFAULT_FREQ_MHZ;
      const lam3D = Math.max(0.28, Math.min(1.45, 0.84 / (fRatio * p.n1)));
      const phaseFrac = ((phaseRef.current / (Math.PI * 2)) % 1 + 1) % 1;
      const eAmp3D = 0.42;
      const hAmp3D = Math.max(0.22, Math.min(0.68, 0.38 * Math.sqrt(p.er / p.mr)));

      // 1. Optional Plane of Incidence (x-z plane, y = 0)
      if (p.showIncidencePlane) {
        drawPolygon3D(
          ctx,
          [
            shift({ x: -1.9, y: 0, z: -2.45 }),
            shift({ x: 1.5, y: 0, z: -2.45 }),
            shift({ x: 1.5, y: 0, z: 1.05 }),
            shift({ x: -1.9, y: 0, z: 1.05 }),
          ],
          cam,
          pal.isDark ? 'rgba(96, 165, 250, 0.06)' : 'rgba(0, 63, 110, 0.045)',
          pal.navySoft,
          1.2,
          true
        );
        drawLabel3D(
          ctx,
          shift({ x: 1.4, y: 0, z: -2.3 }),
          cam,
          'Plano de incidencia (x-z)',
          pal.navy,
          '600 12px "Outfit", sans-serif'
        );
      }

      // 2. Vertical Boundary Interface Plane (z = 0, x-y plane)
      drawPolygon3D(
        ctx,
        [
          shift({ x: -1.75, y: -1.15, z: 0 }),
          shift({ x: 1.45, y: -1.15, z: 0 }),
          shift({ x: 1.45, y: 1.15, z: 0 }),
          shift({ x: -1.75, y: 1.15, z: 0 }),
        ],
        cam,
        pal.goldPlaneFill,
        pal.gold,
        2.0
      );
      drawLabel3D(
        ctx,
        shift({ x: 1.48, y: -1.05, z: 0 }),
        cam,
        'Frontera (z = 0)',
        pal.goldText,
        '700 12px "Outfit", sans-serif',
        4,
        -4
      );

      // 3. Coordinate axes at origin (0, 0, 0) on the boundary
      drawLine3D(ctx, shift({ x: 0, y: 0, z: -2.5 }), shift({ x: 0, y: 0, z: 1.15 }), cam, pal.axis, 1.3, true);
      drawLine3D(ctx, shift({ x: -1.7, y: 0, z: 0 }), shift({ x: 1.55, y: 0, z: 0 }), cam, pal.axis, 1.3, true);
      drawLine3D(ctx, shift({ x: 0, y: -1.1, z: 0 }), shift({ x: 0, y: 1.25, z: 0 }), cam, pal.axis, 1.2, true);

      drawLabel3D(ctx, shift({ x: 1.58, y: 0, z: 0 }), cam, '+x', pal.textMuted, '600 11.5px "IBM Plex Mono", monospace');
      drawLabel3D(ctx, shift({ x: 0, y: 1.28, z: 0 }), cam, '+y', pal.textMuted, '600 11.5px "IBM Plex Mono", monospace');
      drawLabel3D(ctx, shift({ x: 0, y: 0, z: 1.18 }), cam, '+z', pal.textMuted, '600 11.5px "IBM Plex Mono", monospace');

      // Normal vector a_n pointing into Medium 2 (+z)
      drawArrow3D(ctx, shift({ x: 0, y: 0, z: 0 }), shift({ x: 0, y: 0, z: 0.78 }), cam, pal.sky, 2.8, 9);
      drawLabel3D(ctx, shift({ x: 0, y: 0, z: 0.8 }), cam, 'aₙ (+z)', pal.skyText, '700 12px "IBM Plex Mono", monospace', 4, 14);

      // 4. Moving 3D Constant-Phase Sheets (k_i · r = cte) strictly in Medium 1 (z <= 0)
      if (p.showPhasePlanes) {
        const count = Math.min(9, Math.ceil(rayLen / lam3D) + 1);
        for (let i = 0; i < count; i++) {
          const distFromOrigin = -(i + (1 - phaseFrac)) * lam3D;
          if (distFromOrigin < -rayLen || distFromOrigin > -0.06) continue;
          const c: Vec3 = { x: kiDir.x * distFromOrigin, y: 0, z: kiDir.z * distFromOrigin };
          const wE = 0.44;
          const wH = 0.62;
          drawPolygon3D(
            ctx,
            [
              shift({ x: c.x + eDir.x * wE, y: wH, z: Math.min(0, c.z + eDir.z * wE) }),
              shift({ x: c.x - eDir.x * wE, y: wH, z: Math.min(0, c.z - eDir.z * wE) }),
              shift({ x: c.x - eDir.x * wE, y: -wH, z: Math.min(0, c.z - eDir.z * wE) }),
              shift({ x: c.x + eDir.x * wE, y: -wH, z: Math.min(0, c.z + eDir.z * wE) }),
            ],
            cam,
            pal.navyFill,
            pal.navySoft,
            1.1
          );
        }
      }

      // 5. Incident ray start in Medium 1 (z < 0) arriving at origin (0, 0, 0)
      const incStart: Vec3 = { x: -kiDir.x * rayLen, y: 0, z: -kiDir.z * rayLen };

      // 6. Optional 3D component decomposition k_ix & k_iz inside Medium 1
      if (p.showComponents && !isNormal) {
        const corner: Vec3 = { x: incStart.x, y: 0, z: 0 };
        drawLine3D(ctx, shift(incStart), shift(corner), cam, pal.gold, 1.7, true);
        drawLine3D(ctx, shift(corner), shift({ x: 0, y: 0, z: 0 }), cam, pal.gold, 1.7, true);
        drawLabel3D(
          ctx,
          shift({ x: incStart.x - 0.14, y: 0, z: incStart.z * 0.5 }),
          cam,
          `k_{iz}=${p.kiz.toFixed(1)}`,
          pal.goldText,
          '600 11px "IBM Plex Mono", monospace'
        );
        drawLabel3D(
          ctx,
          shift({ x: incStart.x * 0.5, y: 0, z: 0.06 }),
          cam,
          `k_{ix}=${p.kix.toFixed(1)}`,
          pal.goldText,
          '600 11px "IBM Plex Mono", monospace'
        );
      }

      // 7. Orthogonal 3D E_i (green, in x-z plane) and H_i (red, along +y) sinusoidal waves
      if (p.showWaveRibbon) {
        const samples = 96;
        const ePts: { sx: number; sy: number }[] = [];
        const hPts: { sx: number; sy: number }[] = [];

        for (let i = 0; i <= samples; i++) {
          const s = (i / samples) * rayLen;
          const psi = ((s - rayLen) / lam3D) * Math.PI * 2 - phaseRef.current;
          const val = Math.cos(psi);
          const bx = incStart.x + kiDir.x * s;
          const bz = incStart.z + kiDir.z * s;

          const eWorld: Vec3 = {
            x: bx + eDir.x * val * eAmp3D,
            y: 0,
            z: Math.min(0, bz + eDir.z * val * eAmp3D),
          };
          const hWorld: Vec3 = {
            x: bx,
            y: hDir.y * val * hAmp3D,
            z: bz,
          };
          ePts.push(projectPoint(shift(eWorld), cam));
          hPts.push(projectPoint(shift(hWorld), cam));

          // Comb ribs every 6 samples
          if (i % 6 === 0 && i > 0 && i < samples) {
            const baseProj = projectPoint(shift({ x: bx, y: 0, z: bz }), cam);
            ctx.save();
            ctx.strokeStyle = pal.emeraldComb;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(baseProj.sx, baseProj.sy);
            ctx.lineTo(ePts[i].sx, ePts[i].sy);
            ctx.stroke();

            ctx.strokeStyle = pal.crimsonComb;
            ctx.beginPath();
            ctx.moveTo(baseProj.sx, baseProj.sy);
            ctx.lineTo(hPts[i].sx, hPts[i].sy);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Draw E_i 3D envelope curve
        ctx.save();
        ctx.beginPath();
        ePts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.sx, pt.sy) : ctx.lineTo(pt.sx, pt.sy)));
        ctx.strokeStyle = pal.emerald;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Draw H_i 3D envelope curve
        ctx.beginPath();
        hPts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.sx, pt.sy) : ctx.lineTo(pt.sx, pt.sy)));
        ctx.strokeStyle = pal.crimson;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      }

      // 8. Incident propagation vector k_i (navy) arriving at (0,0,0)
      drawArrow3D(ctx, shift(incStart), shift({ x: 0, y: 0, z: 0 }), cam, pal.navy, 3.1, 11, false);
      drawLabel3D(
        ctx,
        shift(incStart),
        cam,
        isNormal ? 'kᵢ (θᵢ=0°)' : `kᵢ (θᵢ=${p.thetaDeg.toFixed(1)}°)`,
        pal.navy,
        '700 12px "IBM Plex Mono", monospace',
        -24,
        16
      );

      // 9. Reference orthogonal triad arrows at 56% along ray
      const midS = rayLen * 0.56;
      const anchor: Vec3 = { x: incStart.x + kiDir.x * midS, y: 0, z: incStart.z + kiDir.z * midS };
      const eEnd: Vec3 = {
        x: anchor.x + eDir.x * (eAmp3D + 0.14),
        y: 0,
        z: anchor.z + eDir.z * (eAmp3D + 0.14),
      };
      const hEnd: Vec3 = {
        x: anchor.x,
        y: hDir.y * (hAmp3D + 0.14),
        z: anchor.z,
      };
      drawArrow3D(ctx, shift(anchor), shift(eEnd), cam, pal.emerald, 2.7, 9);
      drawLabel3D(ctx, shift(eEnd), cam, 'Eᵢ', pal.emeraldText, '700 13px "Outfit", sans-serif', 4, -4);

      drawArrow3D(ctx, shift(anchor), shift(hEnd), cam, pal.crimson, 2.7, 9);
      drawLabel3D(ctx, shift(hEnd), cam, 'Hᵢ (+aᵧ)', pal.crimsonText, '700 12px "IBM Plex Mono", monospace', 6, 4);

      // Medium region captions
      drawLabel3D(
        ctx,
        shift({ x: -1.68, y: 0, z: -2.0 }),
        cam,
        `Medio 1 · incidencia (εᵣ₁=${p.er.toFixed(2)}, n₁=${p.n1.toFixed(2)})`,
        pal.axisLabel,
        '600 12px "Outfit", sans-serif'
      );
      drawLabel3D(
        ctx,
        shift({ x: -1.68, y: 0, z: 0.45 }),
        cam,
        'Medio 2 (z > 0)',
        pal.skyText,
        '600 12px "Outfit", sans-serif'
      );

      // Bottom hint
      ctx.fillStyle = pal.textMuted;
      ctx.font = '500 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'Arrastra para rotar 3D   ·   Eᵢ (verde, plano x-z) ⊥ Hᵢ (rojo, ±aᵧ) ⊥ kᵢ (azul) incidiendo en z = 0',
        16,
        h - 10
      );
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const p = paramsRef.current;

      if (p.isPlaying && !prefersReduced) {
        const temporalSpeed = 2 * Math.PI * 0.72 * (p.freqMHz / DEFAULT_FREQ_MHZ);
        phaseRef.current = (phaseRef.current + dt * temporalSpeed) % (Math.PI * 2000);
      }

      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(320, Math.floor(rect.height));
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);

      if (p.viewMode === '3d') {
        draw3D(ctx, w, h);
      } else {
        draw2D(ctx, w, h);
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (viewMode !== '3d') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      yaw: camYaw,
      pitch: camPitch,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || viewMode !== '3d') return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setCamYaw(dragRef.current.yaw + dx * 0.008);
    setCamPitch(Math.max(-1.1, Math.min(1.1, dragRef.current.pitch + dy * 0.008)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left Stage */}
      <div className="lg:col-span-8 xl:col-span-9 space-y-4">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('2d')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === '2d'
                      ? 'bg-white text-[#003F6E] shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Vista 2D
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === '3d'
                      ? 'bg-white text-[#003F6E] shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  Vista 3D
                </button>
              </div>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-xs sm:text-sm font-medium text-slate-600">
                Tríada incidente <MathTex math="\mathbf{E}_i \times \mathbf{H}_i \parallel \mathbf{k}_i" />
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {isPlaying ? 'Pausar' : 'Reanudar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setThetaDeg(DEFAULT_THETA);
                  setEr(DEFAULT_ER);
                  setMr(DEFAULT_MR);
                  setFreqMHz(DEFAULT_FREQ_MHZ);
                  setCamYaw(DEFAULT_YAW);
                  setCamPitch(DEFAULT_PITCH);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar
              </button>
            </div>
          </div>

          <div className="relative h-[360px] sm:h-[440px] lg:h-[500px] xl:h-[58vh] min-h-[380px] max-h-[680px] w-full">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`h-full w-full block ${viewMode === '3d' ? 'cursor-grab active:cursor-grabbing touch-none' : ''}`}
            />
            {viewMode === '3d' && (
              <div className="pointer-events-none absolute top-3 right-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Move className="h-3.5 w-3.5" />
                <span>Arrastra para rotar</span>
              </div>
            )}
          </div>
        </div>

        {/* Equations strip */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 rounded-xl border border-slate-200 bg-white p-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              Onda plana incidente en el Medio 1 (z &lt; 0)
            </p>
            <MathTex
              block
              math="\mathbf{E}_i(\mathbf{r}) = \mathbf{E}_0 e^{-j\mathbf{k}_i\cdot\mathbf{r}}, \qquad \mathbf{k}_i = k_1\sin\theta_i\,\mathbf{a}_x + k_1\cos\theta_i\,\mathbf{a}_z"
            />
            <p className="font-mono text-xs font-medium tabular-nums text-[#003F6E]">
              kᵢ = ({kix.toFixed(2)}, 0, {kiz.toFixed(2)}) rad/m · |kᵢ| = {k1.toFixed(2)} rad/m
            </p>
          </div>
          <div className="md:border-l md:border-slate-200 md:pl-4 space-y-1">
            <p className="text-xs font-medium text-slate-500">
              Ecuaciones de Maxwell sin fuentes y relación de dispersión
            </p>
            <MathTex
              block
              math="k_1^2 = k_{ix}^2 + k_{iz}^2 = \omega^2\mu_1\varepsilon_1, \qquad \mathbf{H}_i = \frac{1}{\eta_1}\,\mathbf{a}_{k_i} \times \mathbf{E}_i"
            />
            <p className="font-mono text-xs font-medium tabular-nums text-slate-600">
              η₁ = {eta1.toFixed(1)} Ω · λ₁ = {lambda1.toFixed(2)} m · u₁ = {u1OverC.toFixed(2)} c
            </p>
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="lg:col-span-4 xl:col-span-3 space-y-5 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h3 className="text-base font-semibold text-[#003F6E]">
            Parámetros de la onda incidente
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Modifica el ángulo de incidencia, la frecuencia o las propiedades del Medio 1 (z &lt; 0) para observar cambios en λ₁, u₁, kᵢ y η₁.
          </p>
        </div>

        <div className="space-y-4">
          <ControlSlider
            id="pw-theta"
            label="Ángulo de incidencia (θᵢ)"
            value={thetaDeg}
            min={0}
            max={80}
            step={0.5}
            unit="°"
            decimals={1}
            onChange={setThetaDeg}
          />
          <ControlSlider
            id="pw-er"
            label="Permitividad Medio 1 (εᵣ₁)"
            value={er}
            min={1.0}
            max={9.0}
            step={0.1}
            decimals={2}
            onChange={setEr}
            hint="Al aumentar εᵣ₁ disminuye λ₁ y u₁, y crece la amplitud relativa de Hᵢ respecto a Eᵢ."
          />
          <ControlSlider
            id="pw-mr"
            label="Permeabilidad Medio 1 (μᵣ₁)"
            value={mr}
            min={1.0}
            max={4.0}
            step={0.1}
            decimals={2}
            onChange={setMr}
          />
          <ControlSlider
            id="pw-freq"
            label="Frecuencia de la onda (f)"
            value={freqMHz}
            min={100}
            max={600}
            step={10}
            unit="MHz"
            decimals={0}
            onChange={setFreqMHz}
            hint="Al aumentar f se comprimen los frentes de fase y aumenta la rapidez de oscilación."
          />
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-2.5">
          <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700">
            <span>Frentes de fase (kᵢ·r = cte)</span>
            <input
              type="checkbox"
              checked={showPhasePlanes}
              onChange={(e) => setShowPhasePlanes(e.target.checked)}
              className="h-4 w-4 accent-[#003F6E]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700">
            <span>Onda sinusoidal Eᵢ y Hᵢ</span>
            <input
              type="checkbox"
              checked={showWaveRibbon}
              onChange={(e) => setShowWaveRibbon(e.target.checked)}
              className="h-4 w-4 accent-[#003F6E]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700">
            <span>
              Descomposición <MathTex math="k_{ix}" /> y <MathTex math="k_{iz}" />
            </span>
            <input
              type="checkbox"
              checked={showComponents}
              onChange={(e) => setShowComponents(e.target.checked)}
              className="h-4 w-4 accent-[#003F6E]"
            />
          </label>
          {viewMode === '3d' && (
            <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700">
              <span>Plano de incidencia (x-z)</span>
              <input
                type="checkbox"
                checked={showIncidencePlane}
                onChange={(e) => setShowIncidencePlane(e.target.checked)}
                className="h-4 w-4 accent-[#003F6E]"
              />
            </label>
          )}
        </div>

        <div className="border-t border-slate-200 pt-4">
          <p className="mb-2.5 text-xs font-medium text-slate-500">Propiedades calculadas en Medio 1</p>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Índice de refracción n₁</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {n1.toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Impedancia intrínseca η₁</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {eta1.toFixed(1)} Ω
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Velocidad de fase u₁</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {(u1 / 1e8).toFixed(3)}×10⁸ m/s
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Longitud de onda λ₁</dt>
              <dd className="font-mono font-semibold tabular-nums text-[#003F6E]">
                {lambda1 >= 1 ? `${lambda1.toFixed(2)} m` : `${(lambda1 * 100).toFixed(1)} cm`}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">
                Tangencial <MathTex math="k_{ix}" />
              </dt>
              <dd className="font-mono font-semibold tabular-nums text-[#9A6E00]">
                {kix.toFixed(2)} rad/m
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">
                Normal <MathTex math="k_{iz}" />
              </dt>
              <dd className="font-mono font-semibold tabular-nums text-[#0369A1]">
                {kiz.toFixed(2)} rad/m
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
