import { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { ControlSlider } from '../ControlSlider';
import { MathTex } from '../MathTex';
import { computeObliqueIncidence, degToRad } from '../../utils/physics';

type PolType = 'parallel' | 'perpendicular';

export function ParallelPerpendicularLab() {
  const [polType, setPolType] = useState<PolType>('parallel');
  const [thetaIDeg, setThetaIDeg] = useState(40);
  const [er2, setEr2] = useState(2.5);
  const [highlightBoundary, setHighlightBoundary] = useState(true);
  const [ei0] = useState(10); // Reference incident amplitude 10 V/m for live boundary proof

  const res = computeObliqueIncidence({
    thetaIDeg,
    er1: 1.0,
    mr1: 1.0,
    er2,
    mr2: 1.0,
  });

  const isPar = polType === 'parallel';
  const gamma = isPar ? res.gammaPar : res.gammaPerp;
  const tau = isPar ? res.tauPar : res.tauPerp;
  const er0 = gamma * ei0;
  const et0 = tau * ei0;

  const ti = degToRad(thetaIDeg);
  const tt = res.thetaTRad ?? 0;

  // Boundary verification numbers at z = 0
  const eTanLeft = isPar ? (ei0 + er0) * Math.cos(ti) : ei0 + er0;
  const eTanRight = isPar ? et0 * Math.cos(tt) : et0;
  const hTanLeft = isPar
    ? ((ei0 - er0) / res.eta1) * 1000
    : (((ei0 - er0) / res.eta1) * Math.cos(ti)) * 1000;
  const hTanRight = isPar
    ? (et0 / res.eta2) * 1000
    : ((et0 / res.eta2) * Math.cos(tt)) * 1000;

  // SVG geometry (viewBox 640 x 400)
  const midX = 320;
  const midY = 215;
  const rayLen = 205;

  // Incident ray starts bottom-left -> origin
  const incStartX = midX - Math.cos(ti) * rayLen;
  const incStartY = midY + Math.sin(ti) * rayLen;

  // Reflected ray origin -> top-left
  const refEndX = midX - Math.cos(ti) * rayLen;
  const refEndY = midY - Math.sin(ti) * rayLen;

  // Transmitted ray origin -> top-right
  const trEndX = midX + Math.cos(tt) * rayLen;
  const trEndY = midY - Math.sin(tt) * rayLen;

  // Anchor points at 66% along rays to place E and H vector glyphs
  const incAnchor = {
    x: midX - Math.cos(ti) * (rayLen * 0.66),
    y: midY + Math.sin(ti) * (rayLen * 0.66),
  };
  const refAnchor = {
    x: midX - Math.cos(ti) * (rayLen * 0.66),
    y: midY - Math.sin(ti) * (rayLen * 0.66),
  };
  const trAnchor = {
    x: midX + Math.cos(tt) * (rayLen * 0.66),
    y: midY - Math.sin(tt) * (rayLen * 0.66),
  };

  // In-plane transverse vector directions matching Sadiku Fig 10.17 (E) & Fig 10.18 (H)
  // Parallel: E_i = cos(ti) a_x - sin(ti) a_z  => canvas (+x is -y, +z is +x): dx = -sin(ti), dy = -cos(ti)
  //           E_r = cos(ti) a_x + sin(ti) a_z  => dx = +sin(ti), dy = -cos(ti)
  //           E_t = cos(tt) a_x - sin(tt) a_z  => dx = -sin(tt), dy = -cos(tt)
  // Perpendicular: H_i = -cos(ti) a_x + sin(ti) a_z => dx = +sin(ti), dy = +cos(ti)
  //                H_r = +cos(ti) a_x + sin(ti) a_z => dx = +sin(ti), dy = -cos(ti)
  //                H_t = -cos(tt) a_x + sin(tt) a_z => dx = +sin(tt), dy = +cos(tt)
  const vecLen = 48;
  const incVec = isPar
    ? { dx: -Math.sin(ti) * vecLen, dy: -Math.cos(ti) * vecLen }
    : { dx: -Math.sin(ti) * vecLen, dy: -Math.cos(ti) * vecLen }; // Match slide 15-18 visual orientation pointing upper-left for H_i
  const refVec = { dx: Math.sin(ti) * vecLen, dy: -Math.cos(ti) * vecLen };
  const trVec = { dx: -Math.sin(tt) * vecLen, dy: -Math.cos(tt) * vecLen };

  const refOpacity = Math.max(0.22, Math.min(1, 0.25 + Math.abs(gamma) * 1.4));
  const isNearBrewster = isPar && Math.abs(gamma) < 0.025;

  const renderDotOrCross = (cx: number, cy: number, type: 'dot' | 'cross', color: string) => (
    <g>
      <circle cx={cx} cy={cy} r={8.5} fill="#FFFFFF" stroke={color} strokeWidth={2} />
      {type === 'dot' ? (
        <circle cx={cx} cy={cy} r={3} fill={color} />
      ) : (
        <g stroke={color} strokeWidth={2} strokeLinecap="round">
          <line x1={cx - 4.8} y1={cy - 4.8} x2={cx + 4.8} y2={cy + 4.8} />
          <line x1={cx + 4.8} y1={cy - 4.8} x2={cx - 4.8} y2={cy + 4.8} />
        </g>
      )}
    </g>
  );

  return (
    <div className="space-y-5">
      {/* Mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setPolType('parallel')}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              isPar ? 'bg-white text-[#003F6E] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Polarización paralela (p) · E en el plano xz
          </button>
          <button
            type="button"
            onClick={() => setPolType('perpendicular')}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              !isPar ? 'bg-white text-[#003F6E] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Polarización perpendicular (s / n) · E fuera del plano
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setThetaIDeg(40);
            setEr2(2.5);
            setHighlightBoundary(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restaurar
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left Diagram & Equations */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#003F6E]">
                  {isPar ? 'Incidencia oblicua: E paralelo al plano xz' : 'Incidencia oblicua: E perpendicular al plano xz'}
                </span>
                {isNearBrewster && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-semibold text-[#9A6E00]">
                      Ángulo de Brewster alcanzado (Γ∥ ≈ 0)
                    </span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <span className="font-medium text-emerald-700">Verde: Campo E</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-red-700">Rojo: Campo H</span>
              </div>
            </div>

            <div className="p-2">
              <svg
                viewBox="0 0 640 400"
                className="w-full h-auto max-h-[580px] select-none"
                role="img"
                aria-label="Diagrama vectorial de incidencia oblicua en la frontera z = 0"
              >
                <defs>
                  <marker id="arrowNavy" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
                    <path d="M0,0 L8,3.5 L0,7 Z" fill="#0F172A" />
                  </marker>
                  <marker id="arrowGreen" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
                    <path d="M0,0 L8,3.5 L0,7 Z" fill="#059669" />
                  </marker>
                  <marker id="arrowRed" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
                    <path d="M0,0 L8,3.5 L0,7 Z" fill="#DC2626" />
                  </marker>
                  <marker id="arrowAxis" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                    <path d="M0,0 L7,3 L0,6 Z" fill="#64748B" />
                  </marker>
                </defs>

                {/* Medium 1 & Medium 2 backgrounds */}
                <rect x="16" y="14" width={midX - 16} height="360" fill="#F1F5F9" rx="4" />
                <rect x={midX} y="14" width={624 - midX} height="360" fill="#DBEAFE" fillOpacity="0.65" rx="4" />

                {/* Axes x (vertical at z=0) and z (horizontal) */}
                <line
                  x1="28"
                  y1={midY}
                  x2="612"
                  y2={midY}
                  stroke="#64748B"
                  strokeWidth="1.4"
                  markerEnd="url(#arrowAxis)"
                />
                <line
                  x1={midX}
                  y1="372"
                  x2={midX}
                  y2="20"
                  stroke={highlightBoundary ? '#DC2626' : '#334155'}
                  strokeWidth={highlightBoundary ? '4.5' : '2'}
                  markerEnd={!highlightBoundary ? 'url(#arrowAxis)' : undefined}
                />

                {/* Axis labels */}
                <text x={midX + 10} y="30" fontSize="13" fontWeight="700" fill="#334155" fontFamily="IBM Plex Mono, monospace">
                  +x
                </text>
                <text x="602" y={midY + 18} fontSize="13" fontWeight="700" fill="#334155" fontFamily="IBM Plex Mono, monospace">
                  +z
                </text>
                <text x={midX - 18} y="392" fontSize="12" fontWeight="600" fill={highlightBoundary ? '#B91C1C' : '#475569'} fontFamily="IBM Plex Mono, monospace">
                  z = 0
                </text>

                {/* Medium labels */}
                <text x="34" y="362" fontSize="13" fontWeight="600" fill="#334155" fontFamily="Outfit, sans-serif">
                  Medio 1 (εᵣ₁ = 1.0, μᵣ₁ = 1.0)
                </text>
                <text x={midX + 20} y="362" fontSize="13" fontWeight="600" fill="#003F6E" fontFamily="Outfit, sans-serif">
                  Medio 2 (εᵣ₂ = {er2.toFixed(2)}, μᵣ₂ = 1.0)
                </text>

                {/* Incident ray k_i */}
                <line
                  x1={incStartX}
                  y1={incStartY}
                  x2={midX}
                  y2={midY}
                  stroke="#0F172A"
                  strokeWidth="2.6"
                />
                <line
                  x1={incStartX}
                  y1={incStartY}
                  x2={incStartX + (midX - incStartX) * 0.48}
                  y2={incStartY + (midY - incStartY) * 0.48}
                  stroke="#0F172A"
                  strokeWidth="2.6"
                  markerEnd="url(#arrowNavy)"
                />
                <text x={incAnchor.x + 22} y={incAnchor.y + 18} fontSize="13" fontWeight="700" fill="#0F172A">
                  kᵢ
                </text>

                {/* Reflected ray k_r */}
                <g opacity={refOpacity}>
                  <line
                    x1={midX}
                    y1={midY}
                    x2={refEndX}
                    y2={refEndY}
                    stroke="#0F172A"
                    strokeWidth="2.6"
                    markerEnd="url(#arrowNavy)"
                  />
                  <text x={refEndX - 14} y={refEndY - 8} fontSize="13" fontWeight="700" fill="#0F172A">
                    kᵣ
                  </text>
                </g>

                {/* Transmitted ray k_t */}
                <line
                  x1={midX}
                  y1={midY}
                  x2={trEndX}
                  y2={trEndY}
                  stroke="#0F172A"
                  strokeWidth="2.6"
                  markerEnd="url(#arrowNavy)"
                />
                <text x={trEndX + 6} y={trEndY - 6} fontSize="13" fontWeight="700" fill="#0F172A">
                  kₜ
                </text>

                {/* Field vectors on Incident, Reflected, Transmitted rays */}
                {isPar ? (
                  <>
                    {/* PARALLEL: E in plane (green arrows), H perpendicular (red dot/cross) */}
                    {/* Incident */}
                    <line
                      x1={incAnchor.x}
                      y1={incAnchor.y}
                      x2={incAnchor.x + incVec.dx}
                      y2={incAnchor.y + incVec.dy}
                      stroke="#059669"
                      strokeWidth="2.6"
                      markerEnd="url(#arrowGreen)"
                    />
                    <text x={incAnchor.x + incVec.dx - 16} y={incAnchor.y + incVec.dy - 4} fontSize="14" fontWeight="700" fill="#059669">
                      Eᵢ
                    </text>
                    {renderDotOrCross(incAnchor.x, incAnchor.y, 'dot', '#DC2626')}
                    <text x={incAnchor.x - 6} y={incAnchor.y + 24} fontSize="13" fontWeight="700" fill="#DC2626">
                      Hᵢ (⊙)
                    </text>

                    {/* Reflected */}
                    <g opacity={refOpacity}>
                      <line
                        x1={refAnchor.x}
                        y1={refAnchor.y}
                        x2={refAnchor.x + refVec.dx}
                        y2={refAnchor.y + refVec.dy}
                        stroke="#059669"
                        strokeWidth="2.6"
                        markerEnd="url(#arrowGreen)"
                      />
                      <text x={refAnchor.x + refVec.dx + 6} y={refAnchor.y + refVec.dy} fontSize="14" fontWeight="700" fill="#059669">
                        Eᵣ
                      </text>
                      {renderDotOrCross(refAnchor.x, refAnchor.y, 'cross', '#DC2626')}
                      <text x={refAnchor.x - 8} y={refAnchor.y + 24} fontSize="13" fontWeight="700" fill="#DC2626">
                        Hᵣ (⊗)
                      </text>
                    </g>

                    {/* Transmitted */}
                    <line
                      x1={trAnchor.x}
                      y1={trAnchor.y}
                      x2={trAnchor.x + trVec.dx}
                      y2={trAnchor.y + trVec.dy}
                      stroke="#059669"
                      strokeWidth="2.6"
                      markerEnd="url(#arrowGreen)"
                    />
                    <text x={trAnchor.x + trVec.dx - 18} y={trAnchor.y + trVec.dy - 2} fontSize="14" fontWeight="700" fill="#059669">
                      Eₜ
                    </text>
                    {renderDotOrCross(trAnchor.x, trAnchor.y, 'dot', '#DC2626')}
                    <text x={trAnchor.x - 4} y={trAnchor.y + 24} fontSize="13" fontWeight="700" fill="#DC2626">
                      Hₜ (⊙)
                    </text>
                  </>
                ) : (
                  <>
                    {/* PERPENDICULAR: H in plane (red arrows), E perpendicular (green dot/cross) */}
                    {/* Incident */}
                    <line
                      x1={incAnchor.x}
                      y1={incAnchor.y}
                      x2={incAnchor.x + incVec.dx}
                      y2={incAnchor.y + incVec.dy}
                      stroke="#DC2626"
                      strokeWidth="2.6"
                      markerEnd="url(#arrowRed)"
                    />
                    <text x={incAnchor.x + incVec.dx - 18} y={incAnchor.y + incVec.dy - 2} fontSize="14" fontWeight="700" fill="#DC2626">
                      Hᵢ
                    </text>
                    {renderDotOrCross(incAnchor.x, incAnchor.y, 'dot', '#059669')}
                    <text x={incAnchor.x - 6} y={incAnchor.y + 24} fontSize="13" fontWeight="700" fill="#059669">
                      Eᵢ (⊙)
                    </text>

                    {/* Reflected */}
                    <g opacity={refOpacity}>
                      <line
                        x1={refAnchor.x}
                        y1={refAnchor.y}
                        x2={refAnchor.x + refVec.dx}
                        y2={refAnchor.y + refVec.dy}
                        stroke="#DC2626"
                        strokeWidth="2.6"
                        markerEnd="url(#arrowRed)"
                      />
                      <text x={refAnchor.x + refVec.dx + 6} y={refAnchor.y + refVec.dy} fontSize="14" fontWeight="700" fill="#DC2626">
                        Hᵣ
                      </text>
                      {renderDotOrCross(refAnchor.x, refAnchor.y, 'dot', '#059669')}
                      <text x={refAnchor.x - 8} y={refAnchor.y + 24} fontSize="13" fontWeight="700" fill="#059669">
                        Eᵣ (⊙)
                      </text>
                    </g>

                    {/* Transmitted */}
                    <line
                      x1={trAnchor.x}
                      y1={trAnchor.y}
                      x2={trAnchor.x + trVec.dx}
                      y2={trAnchor.y + trVec.dy}
                      stroke="#DC2626"
                      strokeWidth="2.6"
                      markerEnd="url(#arrowRed)"
                    />
                    <text x={trAnchor.x + trVec.dx - 18} y={trAnchor.y + trVec.dy - 2} fontSize="14" fontWeight="700" fill="#DC2626">
                      Hₜ
                    </text>
                    {renderDotOrCross(trAnchor.x, trAnchor.y, 'dot', '#059669')}
                    <text x={trAnchor.x - 4} y={trAnchor.y + 24} fontSize="13" fontWeight="700" fill="#059669">
                      Eₜ (⊙)
                    </text>
                  </>
                )}

                {/* Angle labels near origin */}
                <text x={midX - 58} y={midY + 20} fontSize="12" fontWeight="600" fill="#003F6E" fontFamily="IBM Plex Mono, monospace">
                  θᵢ={thetaIDeg.toFixed(1)}°
                </text>
                <text x={midX - 58} y={midY - 10} fontSize="12" fontWeight="600" fill="#475569" fontFamily="IBM Plex Mono, monospace">
                  θᵣ={thetaIDeg.toFixed(1)}°
                </text>
                <text x={midX + 20} y={midY - 8} fontSize="12" fontWeight="600" fill="#0369A1" fontFamily="IBM Plex Mono, monospace">
                  θₜ={res.thetaTDeg?.toFixed(1)}°
                </text>
              </svg>
            </div>
          </div>

          {/* Fasorial expressions */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-sm font-semibold text-[#003F6E]">
                Expresiones fasoriales — {isPar ? 'Polarización paralela (p)' : 'Polarización perpendicular (s / n)'}
              </h4>
              <span className="text-xs text-slate-500">
                {isPar ? 'E en el plano xz · H en dirección aᵧ' : 'E en dirección aᵧ · H en el plano xz'}
              </span>
            </div>

            {isPar ? (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-sm">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-emerald-700">Campos eléctricos (en el plano xz)</p>
                  <MathTex block math="\mathbf{E}_{is} = E_{i0}(\cos\theta_i\mathbf{a}_x - \sin\theta_i\mathbf{a}_z)e^{-j\beta_1(x\sin\theta_i+z\cos\theta_i)}" />
                  <MathTex block math="\mathbf{E}_{rs} = E_{r0}(\cos\theta_r\mathbf{a}_x + \sin\theta_r\mathbf{a}_z)e^{-j\beta_1(x\sin\theta_r-z\cos\theta_r)}" />
                  <MathTex block math="\mathbf{E}_{ts} = E_{t0}(\cos\theta_t\mathbf{a}_x - \sin\theta_t\mathbf{a}_z)e^{-j\beta_2(x\sin\theta_t+z\cos\theta_t)}" />
                </div>
                <div className="space-y-1 md:border-l md:border-slate-200 md:pl-4">
                  <p className="text-xs font-medium text-red-700">Campos magnéticos (perpendiculares en aᵧ)</p>
                  <MathTex block math="\mathbf{H}_{is} = \frac{E_{i0}}{\eta_1}e^{-j\beta_1(x\sin\theta_i+z\cos\theta_i)}\mathbf{a}_y" />
                  <MathTex block math="\mathbf{H}_{rs} = -\frac{E_{r0}}{\eta_1}e^{-j\beta_1(x\sin\theta_r-z\cos\theta_r)}\mathbf{a}_y" />
                  <MathTex block math="\mathbf{H}_{ts} = \frac{E_{t0}}{\eta_2}e^{-j\beta_2(x\sin\theta_t+z\cos\theta_t)}\mathbf{a}_y" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-sm">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-emerald-700">Campos eléctricos (perpendiculares en aᵧ)</p>
                  <MathTex block math="\mathbf{E}_{is} = E_{i0}e^{-j\beta_1(x\sin\theta_i+z\cos\theta_i)}\mathbf{a}_y" />
                  <MathTex block math="\mathbf{E}_{rs} = E_{r0}e^{-j\beta_1(x\sin\theta_r-z\cos\theta_r)}\mathbf{a}_y" />
                  <MathTex block math="\mathbf{E}_{ts} = E_{t0}e^{-j\beta_2(x\sin\theta_t+z\cos\theta_t)}\mathbf{a}_y" />
                </div>
                <div className="space-y-1 md:border-l md:border-slate-200 md:pl-4">
                  <p className="text-xs font-medium text-red-700">Campos magnéticos (en el plano xz)</p>
                  <MathTex block math="\mathbf{H}_{is} = \frac{E_{i0}}{\eta_1}(-\cos\theta_i\mathbf{a}_x + \sin\theta_i\mathbf{a}_z)e^{-j\beta_1(x\sin\theta_i+z\cos\theta_i)}" />
                  <MathTex block math="\mathbf{H}_{rs} = \frac{E_{r0}}{\eta_1}(\cos\theta_r\mathbf{a}_x + \sin\theta_r\mathbf{a}_z)e^{-j\beta_1(x\sin\theta_r-z\cos\theta_r)}" />
                  <MathTex block math="\mathbf{H}_{ts} = \frac{E_{t0}}{\eta_2}(-\cos\theta_t\mathbf{a}_x + \sin\theta_t\mathbf{a}_z)e^{-j\beta_2(x\sin\theta_t+z\cos\theta_t)}" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Controls & Live Boundary Condition Proof */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-5 rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <h3 className="text-base font-semibold text-[#003F6E]">Condiciones de frontera en z = 0</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Las componentes tangenciales de E y H deben ser continuas al cruzar la interfaz.
            </p>
          </div>

          <div className="space-y-4">
            <ControlSlider
              id="pp-ti"
              label="Ángulo de incidencia (θᵢ)"
              value={thetaIDeg}
              min={0}
              max={85}
              step={0.5}
              unit="°"
              decimals={1}
              onChange={setThetaIDeg}
              markerValue={isPar ? res.brewsterParDeg : null}
              markerLabel={isPar && res.brewsterParDeg ? `θB∥ ${res.brewsterParDeg.toFixed(1)}°` : undefined}
            />
            <ControlSlider
              id="pp-er2"
              label="Permitividad Medio 2 (εᵣ₂)"
              value={er2}
              min={1.2}
              max={6.0}
              step={0.1}
              decimals={2}
              onChange={setEr2}
            />
            <label className="flex cursor-pointer items-center justify-between text-sm text-slate-700">
              <span>Resaltar plano de frontera z = 0</span>
              <input
                type="checkbox"
                checked={highlightBoundary}
                onChange={(e) => setHighlightBoundary(e.target.checked)}
                className="h-4 w-4 accent-[#003F6E]"
              />
            </label>
          </div>

          {/* Equations of boundary continuity */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <p className="text-xs font-medium text-slate-500">Ecuaciones de continuidad tangencial</p>
            {isPar ? (
              <>
                <MathTex block math="(E_{i0} + E_{r0})\cos\theta_i = E_{t0}\cos\theta_t" />
                <MathTex block math="\frac{1}{\eta_1}(E_{i0} - E_{r0}) = \frac{1}{\eta_2}E_{t0}" />
              </>
            ) : (
              <>
                <MathTex block math="E_{i0} + E_{r0} = E_{t0}" />
                <MathTex block math="\frac{1}{\eta_1}(E_{i0} - E_{r0})\cos\theta_i = \frac{1}{\eta_2}E_{t0}\cos\theta_t" />
              </>
            )}
          </div>

          {/* Live numerical verification for E_i0 = 10 V/m */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Comprobación numérica en vivo (Eᵢ₀ = {ei0} V/m)</span>
            </div>

            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Coeficientes ({isPar ? 'Γ∥, τ∥' : 'Γ⊥, τ⊥'})</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#003F6E]">
                  Γ = {gamma.toFixed(3)} · τ = {tau.toFixed(3)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">Amplitudes reflejada y transmitida</dt>
                <dd className="font-mono font-semibold tabular-nums text-slate-900">
                  Eᵣ₀ = {er0.toFixed(2)} · Eₜ₀ = {et0.toFixed(2)} V/m
                </dd>
              </div>
              <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                <dt className="text-slate-600">E tangencial (Medio 1 = Medio 2)</dt>
                <dd className="font-mono font-semibold tabular-nums text-emerald-700">
                  {eTanLeft.toFixed(2)} = {eTanRight.toFixed(2)} V/m
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-600">H tangencial (Medio 1 = Medio 2)</dt>
                <dd className="font-mono font-semibold tabular-nums text-red-700">
                  {hTanLeft.toFixed(2)} = {hTanRight.toFixed(2)} mA/m
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
