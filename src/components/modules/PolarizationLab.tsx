import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { ControlSlider } from '../ControlSlider';
import { MathTex } from '../MathTex';
import { classifyPolarization, computeMalusCascade, degToRad } from '../../utils/physics';
import { getSciPalette } from '../../utils/theme';

type PolSubTab = 'locus' | 'filters';

export function PolarizationLab() {
  const [subTab, setSubTab] = useState<PolSubTab>('locus');
  const [isPlaying, setIsPlaying] = useState(true);

  // Locus state
  const [exAmp, setExAmp] = useState(1.0);
  const [eyAmp, setEyAmp] = useState(1.0);
  const [deltaPhiDeg, setDeltaPhiDeg] = useState(90);

  // Optical polarizer slits state (1, 2, or 3 filters)
  const [slitCount, setSlitCount] = useState<1 | 2 | 3>(2);
  const [angle1, setAngle1] = useState(0);
  const [angle2, setAngle2] = useState(45);
  const [angle3, setAngle3] = useState(90);

  const locusCanvasRef = useRef<HTMLCanvasElement>(null);
  const filterCanvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(0);

  const classification = classifyPolarization(exAmp, eyAmp, deltaPhiDeg);
  const activeAngles =
    slitCount === 1 ? [angle1] : slitCount === 2 ? [angle1, angle2] : [angle1, angle2, angle3];
  const malusStages = computeMalusCascade(activeAngles, true);

  // Canvas 1: Electric field locus + 3D isometric wave projection
  useEffect(() => {
    if (subTab !== 'locus') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (isPlaying && !prefersReduced) {
        phaseRef.current = (phaseRef.current + dt * 2.4) % (Math.PI * 2);
      }

      const canvas = locusCanvasRef.current;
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

      const pal = getSciPalette(document.documentElement.classList.contains('dark'));
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const phiRad = degToRad(deltaPhiDeg);
      const omegaT = phaseRef.current;

      // Left half: Transverse xy plane locus
      const cx = w * 0.28;
      const cy = h * 0.52;
      const scale = Math.min(w * 0.17, h * 0.32);

      // Divider line between 2D locus and 3D propagation ribbon
      ctx.strokeStyle = pal.isDark ? '#24334D' : '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.54, 24);
      ctx.lineTo(w * 0.54, h - 24);
      ctx.stroke();

      // Titles inside canvas
      ctx.fillStyle = pal.text;
      ctx.font = '600 13px "Outfit", sans-serif';
      ctx.fillText('Plano transversal x-y (vista frontal de E)', 18, 26);
      ctx.fillText('Propagación espacial en +z', w * 0.57, 26);

      // XY axes
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - scale * 1.25, cy);
      ctx.lineTo(cx + scale * 1.25, cy);
      ctx.moveTo(cx, cy - scale * 1.25);
      ctx.lineTo(cx, cy + scale * 1.25);
      ctx.stroke();

      ctx.fillStyle = pal.textMuted;
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillText('+x', cx + scale * 1.15, cy + 16);
      ctx.fillText('+y', cx + 10, cy - scale * 1.12);

      // Full geometric locus curve
      ctx.strokeStyle = pal.navy;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const samples = 140;
      for (let i = 0; i <= samples; i++) {
        const t = (i / samples) * Math.PI * 2;
        const xVal = exAmp * Math.cos(t);
        const yVal = eyAmp * Math.cos(t + phiRad);
        const px = cx + xVal * scale;
        const py = cy - yVal * scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      // Instantaneous E(t) vector
      const curEx = exAmp * Math.cos(omegaT);
      const curEy = eyAmp * Math.cos(omegaT + phiRad);
      const tipX = cx + curEx * scale;
      const tipY = cy - curEy * scale;

      // Dashed projections onto x and y
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX, cy);
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(cx, tipY);
      ctx.stroke();
      ctx.restore();

      // Component ticks on axes
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tipX, cy);
      ctx.stroke();

      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, tipY);
      ctx.stroke();

      // Resultant E vector arrow
      const angle = Math.atan2(tipY - cy, tipX - cx);
      const len = Math.hypot(tipX - cx, tipY - cy);
      ctx.strokeStyle = pal.navy;
      ctx.fillStyle = pal.navy;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      if (len > 8) {
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX - 10 * Math.cos(angle - 0.45), tipY - 10 * Math.sin(angle - 0.45));
        ctx.lineTo(tipX - 10 * Math.cos(angle + 0.45), tipY - 10 * Math.sin(angle + 0.45));
        ctx.closePath();
        ctx.fill();
      }

      // Tip dot
      ctx.fillStyle = '#F5B800';
      ctx.strokeStyle = pal.navy;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.navy;
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('E(t)', tipX + 10, tipY - 8);

      // Right half: Isometric 3D propagation ribbon along +z
      const zStartX = w * 0.59;
      const zEndX = w * 0.94;
      const zStartY = h * 0.63;
      const zEndY = h * 0.44;
      const isoScale = Math.min(w * 0.11, h * 0.22);

      // Z axis
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(zStartX, zStartY);
      ctx.lineTo(zEndX, zEndY);
      ctx.stroke();
      ctx.fillStyle = pal.textMuted;
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillText('+z', zEndX + 6, zEndY + 4);

      const project3D = (zFrac: number, xVal: number, yVal: number) => {
        const bx = zStartX + (zEndX - zStartX) * zFrac;
        const by = zStartY + (zEndY - zStartY) * zFrac;
        // x projects obliquely down-right, y projects straight up
        return {
          px: bx + xVal * isoScale * 0.48,
          py: by + xVal * isoScale * 0.34 - yVal * isoScale,
        };
      };

      // Rib lines & helical envelope
      const nPts = 85;
      ctx.strokeStyle = pal.navySoft;
      ctx.lineWidth = 1.2;
      for (let i = 0; i <= nPts; i += 3) {
        const zf = i / nPts;
        const ph = omegaT - zf * Math.PI * 4.5;
        const xv = exAmp * Math.cos(ph);
        const yv = eyAmp * Math.cos(ph + phiRad);
        const base = project3D(zf, 0, 0);
        const tip = project3D(zf, xv, yv);
        ctx.beginPath();
        ctx.moveTo(base.px, base.py);
        ctx.lineTo(tip.px, tip.py);
        ctx.stroke();
      }

      ctx.strokeStyle = pal.navy;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= nPts; i++) {
        const zf = i / nPts;
        const ph = omegaT - zf * Math.PI * 4.5;
        const xv = exAmp * Math.cos(ph);
        const yv = eyAmp * Math.cos(ph + phiRad);
        const tip = project3D(zf, xv, yv);
        if (i === 0) ctx.moveTo(tip.px, tip.py);
        else ctx.lineTo(tip.px, tip.py);
      }
      ctx.stroke();

      // Legend bottom
      ctx.fillStyle = pal.textMuted;
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Verde: componente Eₓ   ·   Ámbar: componente Eᵧ   ·   Azul: vector resultante E', 18, h - 14);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [subTab, exAmp, eyAmp, deltaPhiDeg, isPlaying]);

  // Canvas 2: Optical bench with 1, 2, or 3 rotating polarizing filters
  useEffect(() => {
    if (subTab !== 'filters') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (isPlaying && !prefersReduced) {
        phaseRef.current = (phaseRef.current + dt * 3.0) % (Math.PI * 2);
      }

      const canvas = filterCanvasRef.current;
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

      const pal = getSciPalette(document.documentElement.classList.contains('dark'));
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      const startX = 40;
      const endX = w - 34;
      const midY = h * 0.54;
      const waveAmpMax = Math.min(72, h * 0.22);

      // Propagation axis
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(startX, midY);
      ctx.lineTo(endX, midY);
      ctx.stroke();

      // Determine X positions for filters
      const filterPositions =
        slitCount === 1
          ? [startX + (endX - startX) * 0.45]
          : slitCount === 2
          ? [startX + (endX - startX) * 0.3, startX + (endX - startX) * 0.68]
          : [
              startX + (endX - startX) * 0.24,
              startX + (endX - startX) * 0.52,
              startX + (endX - startX) * 0.78,
            ];

      // Helper to project a transverse vector at angle alphaDeg (0° = vertical, 90° = horizontal perspective)
      const projectPol = (amp: number, angleDeg: number) => {
        const rad = degToRad(angleDeg);
        // 0° -> straight up/down; 90° -> tilted isometric depth
        const dy = -Math.cos(rad) * amp;
        const dx = Math.sin(rad) * amp * 0.42;
        const dyDepth = Math.sin(rad) * amp * 0.28;
        return { dx, dy: dy + dyDepth };
      };

      // Segment 0: Unpolarized incoming wave (multiple oscillation planes)
      const seg0End = filterPositions[0];
      const incomingPlanes = [0, 45, 90, 135];
      incomingPlanes.forEach((planeAng, pIdx) => {
        ctx.strokeStyle = pIdx === 0 ? 'rgba(5, 150, 105, 0.65)' : 'rgba(5, 150, 105, 0.24)';
        ctx.lineWidth = pIdx === 0 ? 1.7 : 1.1;
        ctx.beginPath();
        for (let x = startX; x <= seg0End; x += 4) {
          const val = Math.sin(((x - startX) / 26) - phaseRef.current + pIdx * 0.8) * waveAmpMax * 0.82;
          const off = projectPol(val, planeAng);
          if (x === startX) ctx.moveTo(x + off.dx, midY + off.dy);
          else ctx.lineTo(x + off.dx, midY + off.dy);
        }
        ctx.stroke();
      });

      // Draw each polarized segment after each filter
      for (let i = 0; i < filterPositions.length; i++) {
        const segStart = filterPositions[i];
        const segEnd = i + 1 < filterPositions.length ? filterPositions[i + 1] : endX;
        const stage = malusStages[i];
        const ampPx = stage.amplitudeAfter * waveAmpMax * 1.12;

        // Vertical ribs showing electric field oscillation plane
        ctx.strokeStyle = 'rgba(5, 150, 105, 0.35)';
        ctx.lineWidth = 1.3;
        for (let x = segStart + 8; x <= segEnd - 6; x += 8) {
          const val = Math.sin(((x - startX) / 26) - phaseRef.current) * ampPx;
          const off = projectPol(val, stage.angleDeg);
          ctx.beginPath();
          ctx.moveTo(x, midY);
          ctx.lineTo(x + off.dx, midY + off.dy);
          ctx.stroke();
        }

        // Wave envelope
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let x = segStart; x <= segEnd; x += 3) {
          const val = Math.sin(((x - startX) / 26) - phaseRef.current) * ampPx;
          const off = projectPol(val, stage.angleDeg);
          if (x === segStart) ctx.moveTo(x + off.dx, midY + off.dy);
          else ctx.lineTo(x + off.dx, midY + off.dy);
        }
        ctx.stroke();
      }

      // Draw polarizer plates (tilted translucent discs with aligned slit lines)
      filterPositions.forEach((fx, idx) => {
        const ang = activeAngles[idx];
        const stage = malusStages[idx];
        const plateW = 40;
        const plateH = 148;

        ctx.save();
        ctx.translate(fx, midY);

        // Translucent UTPL navy-tinted glass plate in isometric parallelogram
        ctx.fillStyle = pal.navyFill;
        ctx.strokeStyle = pal.navy;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-plateW * 0.55, -plateH * 0.45);
        ctx.lineTo(plateW * 0.55, -plateH * 0.62);
        ctx.lineTo(plateW * 0.55, plateH * 0.45);
        ctx.lineTo(-plateW * 0.55, plateH * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Orientation axis arrow inside polarizer
        const axisOff = projectPol(50, ang);
        ctx.strokeStyle = pal.gold;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-axisOff.dx, -axisOff.dy);
        ctx.lineTo(axisOff.dx, axisOff.dy);
        ctx.stroke();

        // Labels above and below filter
        ctx.fillStyle = pal.navy;
        ctx.font = '700 12px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Polarizador ${idx + 1}`, 0, -plateH * 0.62 - 22);
        ctx.font = '600 12px "IBM Plex Mono", monospace';
        ctx.fillStyle = pal.goldText;
        ctx.fillText(`α${idx + 1} = ${ang.toFixed(0)}°`, 0, -plateH * 0.62 - 6);

        ctx.fillStyle = pal.axisLabel;
        ctx.fillText(`I = ${(stage.intensityAfter * 100).toFixed(1)}% I₀`, 0, plateH * 0.62 + 22);
        ctx.restore();
      });

      // Top title & incoming label
      ctx.fillStyle = pal.text;
      ctx.font = '600 13px "Outfit", sans-serif';
      ctx.fillText('Onda no polarizada (I₀)', 18, 26);

      const finalI = malusStages[malusStages.length - 1]?.intensityAfter ?? 0;
      ctx.fillStyle = finalI < 0.005 ? pal.crimson : pal.emeraldText;
      ctx.font = '600 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(
        finalI < 0.005
          ? 'Salida bloqueada (I = 0.0% I₀)'
          : `Intensidad transmitida: ${(finalI * 100).toFixed(1)}% I₀`,
        w - 18,
        26
      );
      ctx.textAlign = 'left';

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [subTab, slitCount, activeAngles, malusStages, isPlaying]);

  return (
    <div className="space-y-5">
      {/* Sub-mode segmented selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setSubTab('locus')}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'locus'
                ? 'bg-white text-[#003F6E] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Lugar geométrico de E (lineal, circular, elíptica)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('filters')}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'filters'
                ? 'bg-white text-[#003F6E] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Banco de filtros polarizadores (1–3 rendijas)
          </button>
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {isPlaying ? 'Pausar animación' : 'Reanudar animación'}
        </button>
      </div>

      {subTab === 'locus' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#003F6E]">
                    Estado: Polarización {classification.type}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-600">{classification.handedness}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setExAmp(1.0);
                    setEyAmp(1.0);
                    setDeltaPhiDeg(90);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reiniciar
                </button>
              </div>
              <div className="relative h-[360px] sm:h-[420px] lg:h-[480px] xl:h-[55vh] min-h-[380px] max-h-[640px] w-full">
                <canvas ref={locusCanvasRef} className="h-full w-full block" />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Ecuación del campo eléctrico transversal en z = 0</p>
              <MathTex
                block
                math={`\\mathbf{E}(0,t) = ${exAmp.toFixed(2)}\\cos(\\omega t)\\,\\mathbf{a}_x + ${eyAmp.toFixed(2)}\\cos(\\omega t ${
                  deltaPhiDeg >= 0 ? '+' : ''
                } ${deltaPhiDeg.toFixed(0)}^\\circ)\\,\\mathbf{a}_y`}
              />
              <p className="mt-1 text-sm text-slate-600">{classification.summary}</p>
            </div>
          </div>

          <div className="lg:col-span-4 xl:col-span-3 space-y-5 rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <h3 className="text-base font-semibold text-[#003F6E]">Estados típicos</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Demostraciones rápidas de las tres polarizaciones fundamentales.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setExAmp(1.0);
                  setEyAmp(0.6);
                  setDeltaPhiDeg(0);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-[#003F6E] hover:bg-[#EBF3F9] hover:text-[#003F6E]"
              >
                Lineal (Δφ = 0°)
              </button>
              <button
                type="button"
                onClick={() => {
                  setExAmp(1.0);
                  setEyAmp(1.0);
                  setDeltaPhiDeg(90);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-[#003F6E] hover:bg-[#EBF3F9] hover:text-[#003F6E]"
              >
                Circular (+90°)
              </button>
              <button
                type="button"
                onClick={() => {
                  setExAmp(1.0);
                  setEyAmp(1.0);
                  setDeltaPhiDeg(-90);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-[#003F6E] hover:bg-[#EBF3F9] hover:text-[#003F6E]"
              >
                Circular (−90°)
              </button>
              <button
                type="button"
                onClick={() => {
                  setExAmp(1.0);
                  setEyAmp(0.55);
                  setDeltaPhiDeg(55);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-[#003F6E] hover:bg-[#EBF3F9] hover:text-[#003F6E]"
              >
                Elíptica (general)
              </button>
            </div>

            <div className="space-y-4 border-t border-slate-200 pt-4">
              <ControlSlider
                id="pol-ex"
                label="Amplitud horizontal (Eₓ)"
                value={exAmp}
                min={0}
                max={1.2}
                step={0.05}
                unit="V/m"
                decimals={2}
                onChange={setExAmp}
              />
              <ControlSlider
                id="pol-ey"
                label="Amplitud vertical (Eᵧ)"
                value={eyAmp}
                min={0}
                max={1.2}
                step={0.05}
                unit="V/m"
                decimals={2}
                onChange={setEyAmp}
              />
              <ControlSlider
                id="pol-phi"
                label="Desfase entre componentes (Δφ)"
                value={deltaPhiDeg}
                min={-180}
                max={180}
                step={5}
                unit="°"
                decimals={0}
                onChange={setDeltaPhiDeg}
                hint="Δφ = 0° o ±180° produce polarización lineal; Δφ = ±90° con Eₓ = Eᵧ produce polarización circular."
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3 text-sm">
                <span className="font-medium text-slate-700">
                  Transmisión a través de polarizadores rotatorios (Ley de Malus)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSlitCount(3);
                    setAngle1(0);
                    setAngle2(45);
                    setAngle3(90);
                  }}
                  className="rounded-lg bg-[#003F6E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#002C4E] whitespace-nowrap shrink-0"
                >
                  Demo: Paradoja 0° → 45° → 90°
                </button>
              </div>
              <div className="relative h-[360px] sm:h-[420px] lg:h-[480px] xl:h-[55vh] min-h-[380px] max-h-[640px] w-full">
                <canvas ref={filterCanvasRef} className="h-full w-full block" />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-500">Ley de Malus para polarizadores en cascada</p>
              <MathTex
                block
                math="I_1 = \frac{1}{2}I_0 \qquad I_k = I_{k-1}\cos^2(\alpha_k - \alpha_{k-1})"
              />
              <p className="text-xs text-slate-600">
                Dos filtros cruzados a 0° y 90° anulan la onda por completo; al intercalar un tercer polarizador a 45°, la proyección del campo eléctrico se rota y vuelve a transmitirse el 12.5% de la intensidad inicial.
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 xl:col-span-3 space-y-5 rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <h3 className="text-base font-semibold text-[#003F6E]">Cantidad de polarizadores</h3>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
                {([1, 2, 3] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setSlitCount(cnt)}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                      slitCount === cnt
                        ? 'bg-white text-[#003F6E] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cnt} {cnt === 1 ? 'filtro' : 'filtros'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-slate-200 pt-4">
              <ControlSlider
                id="slit-1"
                label="Ángulo Polarizador 1 (α₁)"
                value={angle1}
                min={0}
                max={180}
                step={5}
                unit="°"
                decimals={0}
                onChange={setAngle1}
              />
              {slitCount >= 2 && (
                <ControlSlider
                  id="slit-2"
                  label="Ángulo Polarizador 2 (α₂)"
                  value={angle2}
                  min={0}
                  max={180}
                  step={5}
                  unit="°"
                  decimals={0}
                  onChange={setAngle2}
                />
              )}
              {slitCount >= 3 && (
                <ControlSlider
                  id="slit-3"
                  label="Ángulo Polarizador 3 (α₃)"
                  value={angle3}
                  min={0}
                  max={180}
                  step={5}
                  unit="°"
                  decimals={0}
                  onChange={setAngle3}
                />
              )}
            </div>

            <div className="border-t border-slate-200 pt-4">
              <p className="mb-2 text-xs font-medium text-slate-500">Intensidad tras cada etapa</p>
              <div className="space-y-2 text-sm">
                {malusStages.map((st, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="text-slate-600">
                      Salida filtro {idx + 1} (α = {st.angleDeg.toFixed(0)}°)
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-[#003F6E]">
                      {(st.intensityAfter * 100).toFixed(1)}% I₀
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
