import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Layers,
  Move,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ControlSlider } from '../ControlSlider';
import { MathTex } from '../MathTex';
import { MEDIUM_PRESETS, computeObliqueIncidence, degToRad } from '../../utils/physics';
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

export function SnellLab() {
  const [viewMode, setViewMode] = useState<ViewMode>('2d');
  const [thetaIDeg, setThetaIDeg] = useState(53.13);
  const [er1, setEr1] = useState(1.0);
  const [er2, setEr2] = useState(2.5);
  const [freqMHz, setFreqMHz] = useState(240);
  const [showWavefronts, setShowWavefronts] = useState(true);
  const [showWaves, setShowWaves] = useState(true);
  const [showPhaseMatch, setShowPhaseMatch] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);

  // 3D interactive orbit camera
  const [camYaw, setCamYaw] = useState(-0.54);
  const [camPitch, setCamPitch] = useState(0.32);
  const dragRef = useRef<{ active: boolean; x: number; y: number; yaw: number; pitch: number }>({
    active: false,
    x: 0,
    y: 0,
    yaw: -0.54,
    pitch: 0.32,
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(0);

  const res = computeObliqueIncidence({
    thetaIDeg,
    er1,
    mr1: 1.0,
    er2,
    mr2: 1.0,
  });

  const paramsRef = useRef({
    viewMode,
    thetaIDeg,
    er1,
    er2,
    freqMHz,
    res,
    showWavefronts,
    showWaves,
    showPhaseMatch,
    isPlaying,
    camYaw,
    camPitch,
  });
  paramsRef.current = {
    viewMode,
    thetaIDeg,
    er1,
    er2,
    freqMHz,
    res,
    showWavefronts,
    showWaves,
    showPhaseMatch,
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

    const drawArrow2D = (
      ctx: CanvasRenderingContext2D,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      width = 3,
      headLen = 11
    ) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const angle = Math.atan2(dy, dx);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const mx = x1 + dx * 0.58;
      const my = y1 + dy * 0.58;
      ctx.beginPath();
      ctx.moveTo(mx + Math.cos(angle) * (headLen * 0.5), my + Math.sin(angle) * (headLen * 0.5));
      ctx.lineTo(
        mx - headLen * Math.cos(angle - Math.PI / 6),
        my - headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        mx - headLen * Math.cos(angle + Math.PI / 6),
        my - headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const draw2D = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const p = paramsRef.current;
      const r = p.res;
      const pal = getSciPalette(document.documentElement.classList.contains('dark'));
      const midX = w * 0.5;
      const midY = h * 0.52;

      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // Medium backgrounds whose saturation gently reflects permittivity
      ctx.fillStyle = pal.medium1Tint(p.er1);
      ctx.fillRect(0, 0, midX, h);
      ctx.fillStyle = pal.medium2Tint(p.er2);
      ctx.fillRect(midX, 0, w - midX, h);

      const rayLen = Math.min(w * 0.41, h * 0.44);
      const ti = degToRad(p.thetaIDeg);
      const tr = ti;

      // Incident ray comes from bottom-left to origin (midX, midY)
      const kiUx = Math.cos(ti);
      const kiUy = -Math.sin(ti);
      const incStartX = midX - kiUx * rayLen;
      const incStartY = midY - kiUy * rayLen;

      // Reflected ray goes from origin to top-left
      const krUx = -Math.cos(tr);
      const krUy = -Math.sin(tr);
      const refEndX = midX + krUx * rayLen;
      const refEndY = midY + krUy * rayLen;

      // Physical wavefront spacing scaled by BOTH frequency f and refractive indices n1, n2
      const fRatio = p.freqMHz / 240;
      const baseLambda = 76 / fRatio;
      const lambda1 = Math.max(16, Math.min(170, baseLambda / r.n1));
      const lambda2 = Math.max(16, Math.min(170, baseLambda / r.n2));
      const phaseFrac = ((phaseRef.current / (Math.PI * 2)) % 1 + 1) % 1;

      if (p.showWavefronts) {
        // Incident wavefronts in Medium 1
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, midX, h);
        ctx.clip();
        const piX = -kiUy;
        const piY = kiUx;
        ctx.strokeStyle = pal.navySoft;
        ctx.lineWidth = 1.6;
        const span1 = Math.ceil(Math.hypot(midX, h) / lambda1) + 2;
        for (let kIdx = -span1; kIdx <= span1; kIdx++) {
          const dist = (kIdx + phaseFrac) * lambda1;
          const cx = midX + kiUx * dist;
          const cy = midY + kiUy * dist;
          ctx.beginPath();
          ctx.moveTo(cx - piX * 500, cy - piY * 500);
          ctx.lineTo(cx + piX * 500, cy + piY * 500);
          ctx.stroke();
        }

        // Reflected wavefronts along k_r in Medium 1 (phase-matched at z = 0)
        const prX = -krUy;
        const prY = krUx;
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.34)';
        ctx.lineWidth = 1.6;
        const refCount = Math.ceil(rayLen / lambda1) + 1;
        for (let kIdx = 0; kIdx <= refCount; kIdx++) {
          const dist = (kIdx + phaseFrac) * lambda1;
          if (dist < 4 || dist > rayLen + 14) continue;
          const cx = midX + krUx * dist;
          const cy = midY + krUy * dist;
          const halfW = 54;
          ctx.beginPath();
          ctx.moveTo(cx - prX * halfW, cy - prY * halfW);
          ctx.lineTo(cx + prX * halfW, cy + prY * halfW);
          ctx.stroke();
        }
        ctx.restore();

        // Transmitted wavefronts in Medium 2 (phase-matched exactly at z = 0!)
        ctx.save();
        ctx.beginPath();
        ctx.rect(midX, 0, w - midX, h);
        ctx.clip();
        if (!r.isTIR && r.thetaTRad !== null) {
          const ktUx = Math.cos(r.thetaTRad);
          const ktUy = -Math.sin(r.thetaTRad);
          const ptX = -ktUy;
          const ptY = ktUx;
          ctx.strokeStyle = 'rgba(2, 132, 199, 0.34)';
          ctx.lineWidth = 1.6;
          const span2 = Math.ceil(Math.hypot(w - midX, h) / lambda2) + 2;
          for (let kIdx = -span2; kIdx <= span2; kIdx++) {
            const dist = (kIdx + phaseFrac) * lambda2;
            const cx = midX + ktUx * dist;
            const cy = midY + ktUy * dist;
            ctx.beginPath();
            ctx.moveTo(cx - ptX * 500, cy - ptY * 500);
            ctx.lineTo(cx + ptX * 500, cy + ptY * 500);
            ctx.stroke();
          }
        } else {
          for (let depth = 6; depth <= 56; depth += 11) {
            const alpha = Math.max(0.05, 0.42 - depth * 0.0065);
            ctx.strokeStyle = `rgba(220, 38, 38, ${alpha})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let y = 26; y < h - 26; y += 5) {
              const offset = Math.sin(y / (22 / fRatio) + phaseRef.current) * (5.5 * Math.exp(-depth / 26));
              if (y === 26) ctx.moveTo(midX + depth + offset, y);
              else ctx.lineTo(midX + depth + offset, y);
            }
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Sinusoidal E (green, in-plane x-z) & H (red, ⊙/⊗ perpendicular ±a_y) waves in 2D
      if (p.showWaves) {
        const drawDotOrCross2D = (
          cx: number,
          cy: number,
          mode: 'dot' | 'cross',
          radius = 5.5
        ) => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fillStyle = pal.glyphBg;
          ctx.fill();
          ctx.lineWidth = 1.7;
          ctx.strokeStyle = pal.crimson;
          ctx.stroke();

          if (mode === 'dot') {
            ctx.beginPath();
            ctx.arc(cx, cy, Math.max(2.0, radius * 0.36), 0, Math.PI * 2);
            ctx.fillStyle = pal.crimson;
            ctx.fill();
          } else {
            const d = radius * 0.5;
            ctx.beginPath();
            ctx.moveTo(cx - d, cy - d);
            ctx.lineTo(cx + d, cy + d);
            ctx.moveTo(cx + d, cy - d);
            ctx.lineTo(cx - d, cy + d);
            ctx.strokeStyle = pal.crimson;
            ctx.lineWidth = 1.6;
            ctx.lineCap = 'round';
            ctx.stroke();
          }
          ctx.restore();
        };

        const drawEMWave2D = (
          startX: number,
          startY: number,
          ux: number,
          uy: number,
          eUx: number,
          eUy: number,
          length: number,
          lambda: number,
          eAmp: number,
          hDirSign: 1 | -1,
          hRadius: number,
          phaseAtStart: number,
          clipLeft: boolean
        ) => {
          if (eAmp < 1) return;
          const samples = 110;
          ctx.save();
          ctx.beginPath();
          if (clipLeft) ctx.rect(0, 0, midX, h);
          else ctx.rect(midX, 0, w - midX, h);
          ctx.clip();

          // Translucent green E envelope fill
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          for (let i = 0; i <= samples; i++) {
            const s = (i / samples) * length;
            const psi = phaseAtStart + (s / lambda) * Math.PI * 2 - phaseRef.current;
            const a = Math.cos(psi) * eAmp;
            ctx.lineTo(startX + ux * s + eUx * a, startY + uy * s + eUy * a);
          }
          ctx.lineTo(startX + ux * length, startY + uy * length);
          ctx.closePath();
          ctx.fillStyle = 'rgba(5, 150, 105, 0.11)';
          ctx.fill();

          // Emerald comb lines representing E vectors
          ctx.strokeStyle = 'rgba(5, 150, 105, 0.38)';
          ctx.lineWidth = 1.1;
          const combCount = Math.max(10, Math.min(24, Math.round(length / 11)));
          for (let i = 1; i < combCount; i++) {
            const s = (i / combCount) * length;
            const psi = phaseAtStart + (s / lambda) * Math.PI * 2 - phaseRef.current;
            const a = Math.cos(psi) * eAmp;
            const bx = startX + ux * s;
            const by = startY + uy * s;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + eUx * a, by + eUy * a);
            ctx.stroke();
          }

          // Crisp green E sinusoid curve
          ctx.beginPath();
          for (let i = 0; i <= samples; i++) {
            const s = (i / samples) * length;
            const psi = phaseAtStart + (s / lambda) * Math.PI * 2 - phaseRef.current;
            const a = Math.cos(psi) * eAmp;
            const x = startX + ux * s + eUx * a;
            const y = startY + uy * s + eUy * a;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = '#059669';
          ctx.lineWidth = 2.0;
          ctx.stroke();

          // Traveling red H glyphs (⊙ out / ⊗ in) at wave crests & troughs (psi = m * π)
          const minM = Math.floor((phaseAtStart - phaseRef.current) / Math.PI) - 1;
          const maxM = Math.ceil((phaseAtStart + (length / lambda) * Math.PI * 2 - phaseRef.current) / Math.PI) + 1;
          for (let m = minM; m <= maxM; m++) {
            const s = ((m * Math.PI + phaseRef.current - phaseAtStart) / (Math.PI * 2)) * lambda;
            if (s < 12 || s > length - 12) continue;
            const crestSign = m % 2 === 0 ? 1 : -1;
            const hSign = crestSign * hDirSign;
            drawDotOrCross2D(startX + ux * s, startY + uy * s, hSign > 0 ? 'dot' : 'cross', hRadius);
          }

          ctx.restore();
        };

        const ampInc = 20;
        const hasContrast = Math.abs(p.er1 - p.er2) > 0.005;
        const refFactor = r.isTIR
          ? 1.0
          : hasContrast
            ? Math.max(0.55, Math.hypot(r.gammaPar, r.gammaPerp) / Math.SQRT2)
            : 0;
        const trFactor = Math.max(0.58, Math.min(1.05, Math.hypot(r.tauPar, r.tauPerp) / Math.SQRT2));
        const hRad1 = Math.max(4.6, Math.min(7.2, 4.4 + Math.sqrt(p.er1) * 1.15));
        const hRad2 = Math.max(4.6, Math.min(7.2, 4.4 + Math.sqrt(p.er2) * 1.15));

        // Incident E_i (cos ti a_x - sin ti a_z -> canvas (-sin ti, -cos ti)) & H_i (⊙ +a_y at crest)
        drawEMWave2D(
          incStartX,
          incStartY,
          kiUx,
          kiUy,
          -Math.sin(ti),
          -Math.cos(ti),
          rayLen,
          lambda1,
          ampInc,
          1,
          hRad1,
          -(rayLen / lambda1) * Math.PI * 2,
          true
        );

        // Reflected E_r (cos tr a_x + sin tr a_z -> canvas (+sin tr, -cos tr)) & H_r (⊗ -a_y at crest)
        drawEMWave2D(
          midX,
          midY,
          krUx,
          krUy,
          Math.sin(tr),
          -Math.cos(tr),
          rayLen,
          lambda1,
          ampInc * refFactor,
          -1,
          Math.max(4.2, hRad1 * Math.max(0.75, refFactor)),
          0,
          true
        );

        // Transmitted E_t (cos tt a_x - sin tt a_z -> canvas (-sin tt, -cos tt)) & H_t (⊙ +a_y at crest)
        if (!r.isTIR && r.thetaTRad !== null) {
          const ktUx = Math.cos(r.thetaTRad);
          const ktUy = -Math.sin(r.thetaTRad);
          drawEMWave2D(
            midX,
            midY,
            ktUx,
            ktUy,
            -Math.sin(r.thetaTRad),
            -Math.cos(r.thetaTRad),
            rayLen,
            lambda2,
            ampInc * trFactor,
            1,
            hRad2,
            0,
            false
          );
        }
      }

      // Boundary interface z = 0
      ctx.strokeStyle = pal.boundaryLine;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(midX, 14);
      ctx.lineTo(midX, h - 14);
      ctx.stroke();

      // Horizontal z axis (normal)
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(20, midY);
      ctx.lineTo(w - 22, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Normal vector a_n
      ctx.save();
      ctx.strokeStyle = pal.emerald;
      ctx.fillStyle = pal.emerald;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(midX, midY);
      ctx.lineTo(midX + 54, midY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(midX + 60, midY);
      ctx.lineTo(midX + 49, midY - 5);
      ctx.lineTo(midX + 49, midY + 5);
      ctx.closePath();
      ctx.fill();
      ctx.font = '700 13px "IBM Plex Mono", monospace';
      ctx.fillText('aₙ', midX + 36, midY + 20);
      ctx.restore();

      // Phase-matching tangential k_x indicators along z = 0
      if (p.showPhaseMatch) {
        const kxBar = Math.sin(ti) * 90;
        ctx.save();
        ctx.strokeStyle = pal.gold;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(midX - 5, midY);
        ctx.lineTo(midX - 5, midY - kxBar);
        ctx.stroke();
        if (!r.isTIR) {
          ctx.strokeStyle = pal.sky;
          ctx.beginPath();
          ctx.moveTo(midX + 5, midY);
          ctx.lineTo(midX + 5, midY - kxBar);
          ctx.stroke();
        }
        drawMathCanvasText(
          ctx,
          'k_{ix} = k_{rx} = k_{tx}',
          midX + 12,
          midY - Math.max(24, kxBar) - 6,
          {
            color: pal.goldText,
            font: '600 11.5px "IBM Plex Mono", monospace',
            haloColor: pal.halo,
          }
        );
        ctx.restore();
      }

      // Incident ray k_i
      drawArrow2D(ctx, incStartX, incStartY, midX, midY, pal.navy, 3.2, 12);
      ctx.fillStyle = pal.navy;
      ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'kᵢ',
        incStartX + (midX - incStartX) * 0.35 + 8,
        incStartY + (midY - incStartY) * 0.35 + 22
      );

      // Reflected ray k_r
      drawArrow2D(ctx, midX, midY, refEndX, refEndY, pal.amber, 3.2, 12);
      ctx.fillStyle = pal.amberText;
      ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'kᵣ',
        midX + (refEndX - midX) * 0.62 + 8,
        midY + (refEndY - midY) * 0.62 - 12
      );

      // Transmitted ray k_t
      if (!r.isTIR && r.thetaTRad !== null) {
        const ktUx = Math.cos(r.thetaTRad);
        const ktUy = -Math.sin(r.thetaTRad);
        const trEndX = midX + ktUx * rayLen;
        const trEndY = midY + ktUy * rayLen;
        drawArrow2D(ctx, midX, midY, trEndX, trEndY, pal.sky, 3.2, 12);
        ctx.fillStyle = pal.skyText;
        ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          'kₜ',
          midX + (trEndX - midX) * 0.65 + 12,
          midY + (trEndY - midY) * 0.65 + 18
        );

        if (r.thetaTDeg !== null && r.thetaTDeg > 1) {
          ctx.save();
          ctx.strokeStyle = pal.sky;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(midX, midY, 46, -r.thetaTRad, 0, false);
          ctx.stroke();
          const ma = -r.thetaTRad / 2;
          ctx.fillStyle = pal.skyText;
          ctx.font = '600 12px "IBM Plex Mono", monospace';
          ctx.fillText(
            `θₜ=${r.thetaTDeg.toFixed(1)}°`,
            midX + Math.cos(ma) * 58,
            midY + Math.sin(ma) * 58 + 4
          );
          ctx.restore();
        }
      } else {
        ctx.fillStyle = pal.crimson;
        ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Reflexión interna total (onda evanescente)', midX + 20, midY - 64);
      }

      // Angle arcs theta_i and theta_r
      if (p.thetaIDeg > 1) {
        ctx.save();
        ctx.strokeStyle = pal.navy;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(midX, midY, 44, Math.PI - ti, Math.PI, false);
        ctx.stroke();
        const mi = Math.PI - ti / 2;
        ctx.fillStyle = pal.navy;
        ctx.font = '600 12px "IBM Plex Mono", monospace';
        ctx.fillText(
          `θᵢ=${p.thetaIDeg.toFixed(1)}°`,
          midX + Math.cos(mi) * 78 - 18,
          midY + Math.sin(mi) * 62 + 8
        );

        ctx.strokeStyle = pal.amber;
        ctx.beginPath();
        ctx.arc(midX, midY, 54, Math.PI, Math.PI + tr, false);
        ctx.stroke();
        const mr = Math.PI + tr / 2;
        ctx.fillStyle = pal.amberText;
        ctx.fillText(
          `θᵣ=${p.thetaIDeg.toFixed(1)}°`,
          midX + Math.cos(mr) * 84 - 16,
          midY + Math.sin(mr) * 64 - 4
        );
        ctx.restore();
      }

      // Medium headers
      ctx.fillStyle = pal.text;
      ctx.font = '600 13.5px "Outfit", sans-serif';
      ctx.fillText(`Medio 1 (εᵣ₁=${p.er1.toFixed(2)}, n₁=${r.n1.toFixed(2)}, u₁=${r.u1OverC.toFixed(2)}c)`, 16, 28);
      ctx.fillText(`Medio 2 (εᵣ₂=${p.er2.toFixed(2)}, n₂=${r.n2.toFixed(2)}, u₂=${r.u2OverC.toFixed(2)}c)`, midX + 16, 28);

      // Axis labels
      ctx.fillStyle = pal.axisLabel;
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillText('Frontera z = 0', midX - 48, h - 12);
      ctx.fillText('+z', w - 24, midY - 8);

      if (p.showWaves) {
        ctx.fillStyle = pal.emeraldText;
        ctx.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Verde: E (plano x-z)', 16, h - 12);
        ctx.fillStyle = pal.crimsonText;
        ctx.fillText('Rojo: H (⊙ +aᵧ / ⊗ −aᵧ)', 142, h - 12);
      }
    };

    const draw3D = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      const p = paramsRef.current;
      const r = p.res;
      const pal = getSciPalette(document.documentElement.classList.contains('dark'));
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const cam: Camera3D = {
        yaw: p.camYaw,
        pitch: p.camPitch,
        fov: 5.4,
        distance: 6.8,
        centerX: w * 0.5,
        centerY: h * 0.52,
        scale: Math.min(w, h) * 0.25,
      };

      const ti = degToRad(p.thetaIDeg);
      const rayLen = 2.15;

      // 1. Plane of Incidence (x-z plane, y = 0) containing k_i, k_r, k_t, a_n
      drawPolygon3D(
        ctx,
        [
          { x: -1.85, y: 0, z: -2.2 },
          { x: 1.95, y: 0, z: -2.2 },
          { x: 1.95, y: 0, z: 2.2 },
          { x: -1.85, y: 0, z: 2.2 },
        ],
        cam,
        pal.isDark ? 'rgba(96, 165, 250, 0.06)' : 'rgba(0, 63, 110, 0.05)',
        pal.navySoft,
        1.3,
        true
      );
      drawLabel3D(
        ctx,
        { x: 1.85, y: 0, z: 0.7 },
        cam,
        'Plano de incidencia (x-z)',
        pal.navy,
        '600 12px "Outfit", sans-serif'
      );

      // 2. Vertical Boundary Interface Plane (z = 0, x-y plane)
      drawPolygon3D(
        ctx,
        [
          { x: -1.75, y: -1.15, z: 0 },
          { x: 1.85, y: -1.15, z: 0 },
          { x: 1.85, y: 1.15, z: 0 },
          { x: -1.75, y: 1.15, z: 0 },
        ],
        cam,
        pal.goldPlaneFill,
        pal.gold,
        2.0
      );
      drawLabel3D(
        ctx,
        { x: 1.8, y: -1.08, z: 0 },
        cam,
        'Plano frontera (z = 0)',
        pal.goldText,
        '700 12px "Outfit", sans-serif',
        6,
        -4
      );

      // Normal axis z and normal vector a_n
      drawLine3D(ctx, { x: 0, y: 0, z: -2.2 }, { x: 0, y: 0, z: 2.3 }, cam, pal.axis, 1.3, true);
      drawArrow3D(ctx, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0.78 }, cam, pal.emerald, 2.8, 9);
      drawLabel3D(ctx, { x: 0, y: 0, z: 0.8 }, cam, 'aₙ (+z)', pal.emeraldText, '700 12px "IBM Plex Mono", monospace', 2, 14);

      // 3. Moving 3D Wavefront sheets (incident, reflected, and transmitted)
      const fRatio = p.freqMHz / 240;
      const lam1 = Math.max(0.26, Math.min(1.4, 0.78 / (fRatio * r.n1)));
      const lam2 = Math.max(0.26, Math.min(1.4, 0.78 / (fRatio * r.n2)));
      const phaseFrac = ((phaseRef.current / (Math.PI * 2)) % 1 + 1) % 1;

      const kiDir: Vec3 = { x: Math.sin(ti), y: 0, z: Math.cos(ti) };
      const kiPerp: Vec3 = { x: Math.cos(ti), y: 0, z: -Math.sin(ti) };
      const krDir: Vec3 = { x: Math.sin(ti), y: 0, z: -Math.cos(ti) };
      const krPerp: Vec3 = { x: Math.cos(ti), y: 0, z: Math.sin(ti) };

      if (p.showWavefronts) {
        // Incident wavefront sheets in z < 0 (moving toward z = 0)
        const count1 = Math.min(8, Math.ceil(rayLen / lam1) + 1);
        for (let i = 0; i < count1; i++) {
          const distFromOrigin = -(i + (1 - phaseFrac)) * lam1;
          if (distFromOrigin < -rayLen || distFromOrigin > -0.05) continue;
          const c: Vec3 = { x: kiDir.x * distFromOrigin, y: 0, z: kiDir.z * distFromOrigin };
          const wP = 0.36;
          const wY = 0.56;
          drawPolygon3D(
            ctx,
            [
              { x: c.x + kiPerp.x * wP, y: wY, z: Math.min(0, c.z + kiPerp.z * wP) },
              { x: c.x - kiPerp.x * wP, y: wY, z: Math.min(0, c.z - kiPerp.z * wP) },
              { x: c.x - kiPerp.x * wP, y: -wY, z: Math.min(0, c.z - kiPerp.z * wP) },
              { x: c.x + kiPerp.x * wP, y: -wY, z: Math.min(0, c.z + kiPerp.z * wP) },
            ],
            cam,
            'rgba(0, 63, 110, 0.09)',
            'rgba(0, 63, 110, 0.35)',
            1.1
          );
        }

        // Reflected wavefront sheets in z < 0 (moving away from z = 0 along k_r)
        for (let i = 0; i < count1; i++) {
          const dist = (i + phaseFrac) * lam1;
          if (dist < 0.05 || dist > rayLen) continue;
          const c: Vec3 = { x: krDir.x * dist, y: 0, z: krDir.z * dist };
          const wP = 0.36;
          const wY = 0.56;
          drawPolygon3D(
            ctx,
            [
              { x: c.x + krPerp.x * wP, y: wY, z: Math.min(0, c.z + krPerp.z * wP) },
              { x: c.x - krPerp.x * wP, y: wY, z: Math.min(0, c.z - krPerp.z * wP) },
              { x: c.x - krPerp.x * wP, y: -wY, z: Math.min(0, c.z - krPerp.z * wP) },
              { x: c.x + krPerp.x * wP, y: -wY, z: Math.min(0, c.z + krPerp.z * wP) },
            ],
            cam,
            'rgba(217, 119, 6, 0.11)',
            'rgba(217, 119, 6, 0.46)',
            1.15
          );
        }

        // Transmitted wavefront sheets in z > 0
        if (!r.isTIR && r.thetaTRad !== null) {
          const ktDir: Vec3 = { x: Math.sin(r.thetaTRad), y: 0, z: Math.cos(r.thetaTRad) };
          const ktPerp: Vec3 = { x: Math.cos(r.thetaTRad), y: 0, z: -Math.sin(r.thetaTRad) };
          const count2 = Math.min(10, Math.ceil(rayLen / lam2) + 1);
          for (let i = 0; i < count2; i++) {
            const dist = (i + phaseFrac) * lam2;
            if (dist < 0.05 || dist > rayLen) continue;
            const c: Vec3 = { x: ktDir.x * dist, y: 0, z: ktDir.z * dist };
            const wP = 0.36;
            const wY = 0.56;
            drawPolygon3D(
              ctx,
              [
                { x: c.x + ktPerp.x * wP, y: wY, z: Math.max(0, c.z + ktPerp.z * wP) },
                { x: c.x - ktPerp.x * wP, y: wY, z: Math.max(0, c.z - ktPerp.z * wP) },
                { x: c.x - ktPerp.x * wP, y: -wY, z: Math.max(0, c.z - ktPerp.z * wP) },
                { x: c.x + ktPerp.x * wP, y: -wY, z: Math.max(0, c.z + ktPerp.z * wP) },
              ],
              cam,
              'rgba(2, 132, 199, 0.11)',
              'rgba(2, 132, 199, 0.42)',
              1.1
            );
          }
        }
      }

      // 3b. Moving 3D Orthogonal E (green, in x-z plane) and H (red, along ±a_y) Sinusoidal Waves
      // Matches PlaneWaveLab representation and right-hand rule E × H || k for k_i, k_r, and k_t
      if (p.showWaves) {
        const drawEMWave3D = (
          start: Vec3,
          dir: Vec3,
          eDir: Vec3,
          hSign: 1 | -1,
          length: number,
          lam: number,
          eAmp: number,
          hAmp: number,
          phaseAtStart: number,
          zClamp: 'left' | 'right'
        ) => {
          if (eAmp < 0.01 && hAmp < 0.01) return;
          const samples = 92;
          const ePts: { sx: number; sy: number }[] = [];
          const hPts: { sx: number; sy: number }[] = [];

          for (let i = 0; i <= samples; i++) {
            const s = (i / samples) * length;
            const psi = phaseAtStart + (s / lam) * Math.PI * 2 - phaseRef.current;
            const val = Math.cos(psi);
            const bx = start.x + dir.x * s;
            const bz = start.z + dir.z * s;

            const rawEz = bz + eDir.z * val * eAmp;
            const eWorld: Vec3 = {
              x: bx + eDir.x * val * eAmp,
              y: 0,
              z: zClamp === 'left' ? Math.min(0, rawEz) : Math.max(0, rawEz),
            };
            const hWorld: Vec3 = {
              x: bx,
              y: hSign * val * hAmp,
              z: bz,
            };

            const eProj = projectPoint(eWorld, cam);
            const hProj = projectPoint(hWorld, cam);
            ePts.push(eProj);
            hPts.push(hProj);

            if (i % 6 === 0 && i > 0 && i < samples) {
              const baseProj = projectPoint({ x: bx, y: 0, z: bz }, cam);
              ctx.save();
              ctx.strokeStyle = 'rgba(5, 150, 105, 0.44)';
              ctx.lineWidth = 1.15;
              ctx.beginPath();
              ctx.moveTo(baseProj.sx, baseProj.sy);
              ctx.lineTo(eProj.sx, eProj.sy);
              ctx.stroke();

              ctx.strokeStyle = 'rgba(220, 38, 38, 0.44)';
              ctx.beginPath();
              ctx.moveTo(baseProj.sx, baseProj.sy);
              ctx.lineTo(hProj.sx, hProj.sy);
              ctx.stroke();
              ctx.restore();
            }
          }

          // Crisp green E envelope curve (in x-z plane)
          ctx.save();
          ctx.beginPath();
          ePts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.sx, pt.sy) : ctx.lineTo(pt.sx, pt.sy)));
          ctx.strokeStyle = '#059669';
          ctx.lineWidth = 2.1;
          ctx.stroke();

          // Crisp red H envelope curve (along ±a_y)
          ctx.beginPath();
          hPts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.sx, pt.sy) : ctx.lineTo(pt.sx, pt.sy)));
          ctx.strokeStyle = '#DC2626';
          ctx.lineWidth = 2.1;
          ctx.stroke();
          ctx.restore();
        };

        const eBase = 0.36;
        const hRel1 = Math.max(0.7, Math.min(1.45, Math.sqrt(p.er1)));
        const hRel2 = Math.max(0.7, Math.min(1.45, Math.sqrt(p.er2)));
        const hasContrast = Math.abs(p.er1 - p.er2) > 0.005;
        const refFactor = r.isTIR
          ? 1.0
          : hasContrast
            ? Math.max(0.55, Math.hypot(r.gammaPar, r.gammaPerp) / Math.SQRT2)
            : 0;
        const trFactor = Math.max(0.58, Math.min(1.05, Math.hypot(r.tauPar, r.tauPerp) / Math.SQRT2));

        const incOrigin: Vec3 = { x: -kiDir.x * rayLen, y: 0, z: -kiDir.z * rayLen };

        // Incident E_i (green, kiPerp) & H_i (red, +a_y): E_i × H_i || k_i
        drawEMWave3D(
          incOrigin,
          kiDir,
          kiPerp,
          1,
          rayLen,
          lam1,
          eBase,
          0.30 * hRel1,
          -(rayLen / lam1) * Math.PI * 2,
          'left'
        );

        // Reflected E_r (green, krPerp) & H_r (red, -a_y): E_r × H_r || k_r
        drawEMWave3D(
          { x: 0, y: 0, z: 0 },
          krDir,
          krPerp,
          -1,
          rayLen,
          lam1,
          eBase * refFactor,
          0.30 * hRel1 * refFactor,
          0,
          'left'
        );

        // Transmitted E_t (green, ktPerp) & H_t (red, +a_y): E_t × H_t || k_t, or evanescent decay in TIR
        if (!r.isTIR && r.thetaTRad !== null) {
          const ktDir: Vec3 = { x: Math.sin(r.thetaTRad), y: 0, z: Math.cos(r.thetaTRad) };
          const ktPerp: Vec3 = { x: Math.cos(r.thetaTRad), y: 0, z: -Math.sin(r.thetaTRad) };
          drawEMWave3D(
            { x: 0, y: 0, z: 0 },
            ktDir,
            ktPerp,
            1,
            rayLen,
            lam2,
            eBase * trFactor,
            0.30 * hRel2 * trFactor,
            0,
            'right'
          );
        } else {
          // Evanescent E (green) and H (red) decaying exponentially into Medium 2 along +z
          const evSamples = 48;
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 2.0;

          ctx.beginPath();
          for (let i = 0; i <= evSamples; i++) {
            const zDepth = (i / evSamples) * 1.1;
            const decay = Math.exp(-zDepth * 3.1);
            const eVal = Math.cos(phaseRef.current) * eBase * 0.85 * decay;
            const pt = projectPoint({ x: eVal, y: 0, z: zDepth }, cam);
            if (i === 0) ctx.moveTo(pt.sx, pt.sy);
            else ctx.lineTo(pt.sx, pt.sy);
          }
          ctx.strokeStyle = 'rgba(5, 150, 105, 0.72)';
          ctx.stroke();

          ctx.beginPath();
          for (let i = 0; i <= evSamples; i++) {
            const zDepth = (i / evSamples) * 1.1;
            const decay = Math.exp(-zDepth * 3.1);
            const hVal = Math.cos(phaseRef.current) * 0.30 * hRel2 * 0.85 * decay;
            const pt = projectPoint({ x: 0, y: hVal, z: zDepth }, cam);
            if (i === 0) ctx.moveTo(pt.sx, pt.sy);
            else ctx.lineTo(pt.sx, pt.sy);
          }
          ctx.strokeStyle = 'rgba(220, 38, 38, 0.72)';
          ctx.stroke();
          ctx.restore();
        }
      }

      // 4. Rays k_i, k_r, k_t in the Plane of Incidence (x-z)
      const incStart: Vec3 = { x: -Math.sin(ti) * rayLen, y: 0, z: -Math.cos(ti) * rayLen };
      const refEnd: Vec3 = { x: Math.sin(ti) * rayLen, y: 0, z: -Math.cos(ti) * rayLen };

      drawArrow3D(ctx, incStart, { x: 0, y: 0, z: 0 }, cam, pal.navy, 3.0, 11, true);
      drawLabel3D(ctx, incStart, cam, `kᵢ (θᵢ=${p.thetaIDeg.toFixed(1)}°)`, pal.navy, '700 12px "IBM Plex Mono", monospace', -20, 14);

      drawArrow3D(ctx, { x: 0, y: 0, z: 0 }, refEnd, cam, pal.amber, 3.0, 11, true);
      drawLabel3D(ctx, refEnd, cam, `kᵣ (θᵣ=${p.thetaIDeg.toFixed(1)}°)`, pal.amberText, '700 12px "IBM Plex Mono", monospace', -20, -8);

      if (!r.isTIR && r.thetaTRad !== null && r.thetaTDeg !== null) {
        const trEnd: Vec3 = {
          x: Math.sin(r.thetaTRad) * rayLen,
          y: 0,
          z: Math.cos(r.thetaTRad) * rayLen,
        };
        drawArrow3D(ctx, { x: 0, y: 0, z: 0 }, trEnd, cam, pal.sky, 3.0, 11, true);
        drawLabel3D(ctx, trEnd, cam, `kₜ (θₜ=${r.thetaTDeg.toFixed(1)}°)`, pal.skyText, '700 12px "IBM Plex Mono", monospace', 6, -4);
      } else {
        drawLabel3D(ctx, { x: 0.7, y: 0, z: 0.8 }, cam, 'Reflexión interna total', pal.crimson, '700 13px "Outfit", sans-serif');
      }

      // Reference E & H labels on incident beam when sinusoidal waves are active
      if (p.showWaves) {
        const midS = rayLen * 0.56;
        const anchor: Vec3 = {
          x: incStart.x + kiDir.x * midS,
          y: 0,
          z: incStart.z + kiDir.z * midS,
        };
        const eTip: Vec3 = {
          x: anchor.x + kiPerp.x * 0.52,
          y: 0,
          z: Math.min(0, anchor.z + kiPerp.z * 0.52),
        };
        const hTip: Vec3 = {
          x: anchor.x,
          y: 0.48,
          z: anchor.z,
        };
        drawArrow3D(ctx, anchor, eTip, cam, pal.emerald, 2.4, 8);
        drawLabel3D(ctx, eTip, cam, 'Eᵢ', pal.emeraldText, '700 12.5px "Outfit", sans-serif', 4, -4);
        drawArrow3D(ctx, anchor, hTip, cam, pal.crimson, 2.4, 8);
        drawLabel3D(ctx, hTip, cam, 'Hᵢ (+aᵧ)', pal.crimsonText, '700 11.5px "IBM Plex Mono", monospace', 5, 4);
      }

      // Medium captions (placed clear of k_i start)
      drawLabel3D(ctx, { x: -1.72, y: 0, z: -2.18 }, cam, `Medio 1 (εᵣ₁=${p.er1.toFixed(2)})`, pal.axisLabel, '600 12px "Outfit", sans-serif', -10, -14);
      drawLabel3D(ctx, { x: -1.72, y: 0, z: 0.75 }, cam, `Medio 2 (εᵣ₂=${p.er2.toFixed(2)})`, pal.navy, '600 12px "Outfit", sans-serif', 0, -6);

      ctx.fillStyle = pal.textMuted;
      ctx.font = '500 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'Arrastra para rotar 3D   ·   Verde: campo E (plano x-z)   ·   Rojo: campo H (±aᵧ)   ·   kᵢ (azul), kᵣ (ámbar), kₜ (celeste)',
        16,
        h - 12
      );
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const p = paramsRef.current;

      if (p.isPlaying && !prefersReduced) {
        const temporalSpeed = 2 * Math.PI * 0.75 * (p.freqMHz / 240);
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

  const applyPreset = (presetId: string) => {
    const p = MEDIUM_PRESETS.find((m) => m.id === presetId);
    if (!p) return;
    setEr1(p.er1);
    setEr2(p.er2);
    setThetaIDeg(p.defaultThetaI);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left Stage */}
      <div className="lg:col-span-8 xl:col-span-9 space-y-4">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
            <div className="flex flex-wrap items-center gap-3 text-sm">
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
              {res.isTIR ? (
                <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-red-700">
                  <AlertTriangle className="h-4 w-4" />
                  Reflexión interna total
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Transmisión refractada
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {isPlaying ? 'Pausar' : 'Reanudar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEr1(1.0);
                  setEr2(2.5);
                  setThetaIDeg(53.13);
                  setFreqMHz(240);
                  setCamYaw(-0.54);
                  setCamPitch(0.32);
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Emparejamiento de fase</p>
            <MathTex block math="k_i \sin\theta_i = k_r \sin\theta_r = k_t \sin\theta_t" />
            <p className="text-xs text-slate-600">
              Impone <MathTex math="\omega_i = \omega_r = \omega_t" /> y continuidad tangencial en <MathTex math="z=0" />.
            </p>
          </div>
          <div className="md:border-l md:border-slate-200 md:pl-4">
            <p className="text-xs font-medium text-slate-500">Ley de reflexión</p>
            <MathTex block math="\theta_r = \theta_i" />
            <p className="font-mono text-xs font-medium tabular-nums text-[#003F6E]">
              θᵣ = {res.thetaRDeg.toFixed(2)}°
            </p>
          </div>
          <div className="md:border-l md:border-slate-200 md:pl-4">
            <p className="text-xs font-medium text-slate-500">Ley de Snell</p>
            <MathTex block math="n_1 \sin\theta_i = n_2 \sin\theta_t" />
            <p className="font-mono text-xs font-medium tabular-nums text-[#003F6E]">
              {res.isTIR
                ? `sen θₜ = ${res.sinThetaT.toFixed(3)} > 1 (RIT)`
                : `θₜ = ${res.thetaTDeg?.toFixed(2)}°`}
            </p>
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="lg:col-span-4 xl:col-span-3 space-y-5 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h3 className="text-base font-semibold text-[#003F6E]">Configuración de medios</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Cambia los medios o la frecuencia para ver el cambio de velocidad y longitud de onda en cada lado.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {MEDIUM_PRESETS.slice(0, 4).map((preset) => {
            const active = Math.abs(er1 - preset.er1) < 0.01 && Math.abs(er2 - preset.er2) < 0.01;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#003F6E] bg-[#EBF3F9] text-[#003F6E]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {preset.shortName}
              </button>
            );
          })}
        </div>

        <div className="space-y-4 pt-1">
          <ControlSlider
            id="snell-ti"
            label="Ángulo de incidencia (θᵢ)"
            value={thetaIDeg}
            min={0}
            max={88}
            step={0.5}
            unit="°"
            decimals={2}
            onChange={setThetaIDeg}
            markerValue={res.criticalAngleDeg}
            markerLabel={res.criticalAngleDeg ? `θc ${res.criticalAngleDeg.toFixed(1)}°` : undefined}
          />
          <ControlSlider
            id="snell-er1"
            label="Permitividad Medio 1 (εᵣ₁)"
            value={er1}
            min={1.0}
            max={6.0}
            step={0.05}
            decimals={2}
            onChange={setEr1}
          />
          <ControlSlider
            id="snell-er2"
            label="Permitividad Medio 2 (εᵣ₂)"
            value={er2}
            min={1.0}
            max={6.0}
            step={0.05}
            decimals={2}
            onChange={setEr2}
          />
          <ControlSlider
            id="snell-freq"
            label="Frecuencia de la onda (f)"
            value={freqMHz}
            min={100}
            max={600}
            step={10}
            unit="MHz"
            decimals={0}
            onChange={setFreqMHz}
            hint="ω se mantiene igual en ambos medios; λ cambia en función de εᵣ₁ y εᵣ₂."
          />
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-2.5">
          <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700">
            <span>
              {viewMode === '3d'
                ? 'Mostrar frentes de onda (planos)'
                : 'Mostrar frentes de onda (líneas)'}
            </span>
            <input
              type="checkbox"
              checked={showWavefronts}
              onChange={(e) => setShowWavefronts(e.target.checked)}
              className="h-4 w-4 accent-[#003F6E]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700">
            <span>Mostrar ondas sinusoidales E y H</span>
            <input
              type="checkbox"
              checked={showWaves}
              onChange={(e) => setShowWaves(e.target.checked)}
              className="h-4 w-4 accent-[#003F6E]"
            />
          </label>
          {viewMode === '2d' && (
            <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700">
              <span>
                Resaltar emparejamiento <MathTex math="k_x" /> en <MathTex math="z = 0" />
              </span>
              <input
                type="checkbox"
                checked={showPhaseMatch}
                onChange={(e) => setShowPhaseMatch(e.target.checked)}
                className="h-4 w-4 accent-[#003F6E]"
              />
            </label>
          )}
        </div>

        <div className="border-t border-slate-200 pt-4">
          <p className="mb-2.5 text-xs font-medium text-slate-500">Resumen cuantitativo</p>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Índice n₁ / n₂</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {res.n1.toFixed(2)} / {res.n2.toFixed(2)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Razón u₂ / u₁</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {(res.u2OverC / res.u1OverC).toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Ángulo reflejado θᵣ</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {res.thetaRDeg.toFixed(2)}°
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Ángulo transmitido θₜ</dt>
              <dd className="font-mono font-semibold tabular-nums text-[#003F6E]">
                {res.isTIR ? 'No propagante' : `${res.thetaTDeg?.toFixed(2)}°`}
              </dd>
            </div>
            {res.criticalAngleDeg !== null && (
              <div className="col-span-2 pt-1 border-t border-slate-100">
                <dt className="text-xs text-slate-500">Ángulo crítico θc = arcsen(n₂/n₁)</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#9A6E00]">
                  {res.criticalAngleDeg.toFixed(2)}°
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}
