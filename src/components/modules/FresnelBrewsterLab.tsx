import { useMemo, useState } from 'react';
import { Crosshair, RotateCcw } from 'lucide-react';
import { ControlSlider } from '../ControlSlider';
import { MathTex } from '../MathTex';
import { MEDIUM_PRESETS, computeObliqueIncidence } from '../../utils/physics';

type ChartMode = 'gammaMag' | 'gammaSigned' | 'tau';

export function FresnelBrewsterLab() {
  const [thetaIDeg, setThetaIDeg] = useState(53.13);
  const [er1, setEr1] = useState(1.0);
  const [mr1, setMr1] = useState(1.0);
  const [er2, setEr2] = useState(2.5);
  const [mr2, setMr2] = useState(1.0);
  const [chartMode, setChartMode] = useState<ChartMode>('gammaMag');

  const res = computeObliqueIncidence({ thetaIDeg, er1, mr1, er2, mr2 });

  // Precompute Fresnel curves across 0..89.5 deg
  const curvePoints = useMemo(() => {
    const pts: {
      angle: number;
      gPar: number;
      gPerp: number;
      gParMag: number;
      gPerpMag: number;
      tPar: number;
      tPerp: number;
    }[] = [];
    for (let a = 0; a <= 89.5; a += 0.5) {
      const r = computeObliqueIncidence({ thetaIDeg: a, er1, mr1, er2, mr2 });
      pts.push({
        angle: a,
        gPar: r.gammaPar,
        gPerp: r.gammaPerp,
        gParMag: r.gammaParMag,
        gPerpMag: r.gammaPerpMag,
        tPar: r.tauParMag,
        tPerp: r.tauPerpMag,
      });
    }
    return pts;
  }, [er1, mr1, er2, mr2]);

  // SVG chart geometry
  const W = 660;
  const H = 330;
  const padL = 56;
  const padR = 24;
  const padT = 24;
  const padB = 44;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const yMin = chartMode === 'gammaSigned' ? -1 : 0;
  const yMax = chartMode === 'tau' ? 2.2 : 1.05;

  const xScale = (ang: number) => padL + (ang / 90) * plotW;
  const yScale = (val: number) =>
    padT + plotH - ((Math.max(yMin, Math.min(yMax, val)) - yMin) / (yMax - yMin)) * plotH;

  const buildPath = (accessor: (p: (typeof curvePoints)[number]) => number) =>
    curvePoints
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xScale(p.angle).toFixed(1)} ${yScale(accessor(p)).toFixed(1)}`)
      .join(' ');

  const parPath = buildPath((p) =>
    chartMode === 'gammaMag' ? p.gParMag : chartMode === 'gammaSigned' ? p.gPar : p.tPar
  );
  const perpPath = buildPath((p) =>
    chartMode === 'gammaMag' ? p.gPerpMag : chartMode === 'gammaSigned' ? p.gPerp : p.tPerp
  );

  const curParVal =
    chartMode === 'gammaMag' ? res.gammaParMag : chartMode === 'gammaSigned' ? res.gammaPar : res.tauParMag;
  const curPerpVal =
    chartMode === 'gammaMag' ? res.gammaPerpMag : chartMode === 'gammaSigned' ? res.gammaPerp : res.tauPerpMag;

  const yTicks =
    chartMode === 'gammaSigned'
      ? [-1, -0.5, 0, 0.5, 1]
      : chartMode === 'tau'
      ? [0, 0.5, 1.0, 1.5, 2.0]
      : [0, 0.25, 0.5, 0.75, 1.0];

  const applyPreset = (id: string) => {
    const p = MEDIUM_PRESETS.find((m) => m.id === id);
    if (!p) return;
    setEr1(p.er1);
    setMr1(p.mr1);
    setEr2(p.er2);
    setMr2(p.mr2);
    setThetaIDeg(p.defaultThetaI);
  };

  const jumpToBrewster = () => {
    if (res.brewsterParDeg !== null) {
      setThetaIDeg(Number(res.brewsterParDeg.toFixed(2)));
    } else if (res.brewsterPerpDeg !== null) {
      setThetaIDeg(Number(res.brewsterPerpDeg.toFixed(2)));
    }
  };

  const isAtBrewsterPar =
    res.brewsterParDeg !== null && Math.abs(thetaIDeg - res.brewsterParDeg) < 0.8;
  const isAtBrewsterPerp =
    res.brewsterPerpDeg !== null && Math.abs(thetaIDeg - res.brewsterPerpDeg) < 0.8;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left: Interactive Fresnel Curves + Coupled Polarizing Filter Effect */}
      <div className="lg:col-span-8 xl:col-span-9 space-y-4">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setChartMode('gammaMag')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  chartMode === 'gammaMag'
                    ? 'bg-white text-[#003F6E] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Magnitud |Γ|
              </button>
              <button
                type="button"
                onClick={() => setChartMode('gammaSigned')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  chartMode === 'gammaSigned'
                    ? 'bg-white text-[#003F6E] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Con signo Γ
              </button>
              <button
                type="button"
                onClick={() => setChartMode('tau')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  chartMode === 'tau'
                    ? 'bg-white text-[#003F6E] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Transmisión |τ|
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="font-semibold text-[#003F6E]">— Paralela (∥)</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="font-semibold text-[#DC2626]">— Perpendicular (⊥)</span>
            </div>
          </div>

          <div className="p-3">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-auto max-h-[540px] select-none"
              role="img"
              aria-label="Gráfica de coeficientes de Fresnel respecto al ángulo de incidencia"
            >
              {/* Horizontal grid lines */}
              {yTicks.map((t) => (
                <g key={t}>
                  <line
                    x1={padL}
                    y1={yScale(t)}
                    x2={W - padR}
                    y2={yScale(t)}
                    stroke={t === 0 ? '#64748B' : '#E2E8F0'}
                    strokeWidth={t === 0 ? 1.4 : 1}
                  />
                  <text
                    x={padL - 8}
                    y={yScale(t) + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#475569"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {t.toFixed(t % 1 === 0 ? 1 : 2)}
                  </text>
                </g>
              ))}

              {/* Vertical angle ticks */}
              {[0, 15, 30, 45, 60, 75, 90].map((a) => (
                <g key={a}>
                  <line
                    x1={xScale(a)}
                    y1={padT}
                    x2={xScale(a)}
                    y2={H - padB}
                    stroke="#F1F5F9"
                    strokeWidth="1"
                  />
                  <text
                    x={xScale(a)}
                    y={H - padB + 18}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#475569"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {a}°
                  </text>
                </g>
              ))}

              {/* Axes border */}
              <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#94A3B8" strokeWidth="1.4" />
              <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#94A3B8" strokeWidth="1.4" />

              {/* Critical angle region shading */}
              {res.criticalAngleDeg !== null && (
                <g>
                  <rect
                    x={xScale(res.criticalAngleDeg)}
                    y={padT}
                    width={xScale(90) - xScale(res.criticalAngleDeg)}
                    height={plotH}
                    fill="#FEF2F2"
                    fillOpacity="0.6"
                  />
                  <line
                    x1={xScale(res.criticalAngleDeg)}
                    y1={padT}
                    x2={xScale(res.criticalAngleDeg)}
                    y2={H - padB}
                    stroke="#DC2626"
                    strokeWidth="1.3"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={xScale(res.criticalAngleDeg) + 5}
                    y={padT + 14}
                    fontSize="11"
                    fontWeight="600"
                    fill="#B91C1C"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    θc={res.criticalAngleDeg.toFixed(1)}°
                  </text>
                </g>
              )}

              {/* Brewster Parallel marker */}
              {res.brewsterParDeg !== null && (
                <g>
                  <line
                    x1={xScale(res.brewsterParDeg)}
                    y1={padT}
                    x2={xScale(res.brewsterParDeg)}
                    y2={H - padB}
                    stroke="#D99B00"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  {chartMode !== 'tau' && (
                    <circle
                      cx={xScale(res.brewsterParDeg)}
                      cy={yScale(0)}
                      r="5.5"
                      fill="#F5B800"
                      stroke="#003F6E"
                      strokeWidth="2"
                    />
                  )}
                  <text
                    x={xScale(res.brewsterParDeg) + 6}
                    y={padT + 28}
                    fontSize="11"
                    fontWeight="700"
                    fill="#9A6E00"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    θB∥={res.brewsterParDeg.toFixed(1)}°
                  </text>
                </g>
              )}

              {/* Brewster Perpendicular marker (magnetic media) */}
              {res.brewsterPerpDeg !== null && (
                <g>
                  <line
                    x1={xScale(res.brewsterPerpDeg)}
                    y1={padT}
                    x2={xScale(res.brewsterPerpDeg)}
                    y2={H - padB}
                    stroke="#B91C1C"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  {chartMode !== 'tau' && (
                    <circle
                      cx={xScale(res.brewsterPerpDeg)}
                      cy={yScale(0)}
                      r="5.5"
                      fill="#F5B800"
                      stroke="#DC2626"
                      strokeWidth="2"
                    />
                  )}
                  <text
                    x={xScale(res.brewsterPerpDeg) + 6}
                    y={padT + 44}
                    fontSize="11"
                    fontWeight="700"
                    fill="#B91C1C"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    θB⊥={res.brewsterPerpDeg.toFixed(1)}°
                  </text>
                </g>
              )}

              {/* Fresnel curves */}
              <path d={perpPath} fill="none" stroke="#DC2626" strokeWidth="2.5" strokeLinejoin="round" />
              <path d={parPath} fill="none" stroke="#003F6E" strokeWidth="2.8" strokeLinejoin="round" />

              {/* Current theta_i cursor */}
              <line
                x1={xScale(thetaIDeg)}
                y1={padT}
                x2={xScale(thetaIDeg)}
                y2={H - padB}
                stroke="#334155"
                strokeWidth="1.3"
                strokeDasharray="3 3"
              />
              <circle cx={xScale(thetaIDeg)} cy={yScale(curPerpVal)} r="4.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.8" />
              <circle cx={xScale(thetaIDeg)} cy={yScale(curParVal)} r="5" fill="#003F6E" stroke="#FFFFFF" strokeWidth="1.8" />

              {/* Axis captions */}
              <text
                x={padL + plotW / 2}
                y={H - 8}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#334155"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                Ángulo de incidencia θᵢ (grados)
              </text>
            </svg>
          </div>
        </div>

        {/* Coupled Physical Effect Panel: Polarizing Effect at Brewster Angle */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-[#003F6E]">
                Efecto polarizador en el ángulo de Brewster (onda incidente mixta p + s)
              </h4>
              <p className="text-xs text-slate-600">
                {isAtBrewsterPar
                  ? 'En θᵢ = θB∥ se anula Γ∥ = 0: el rayo reflejado contiene únicamente polarización perpendicular (s).'
                  : isAtBrewsterPerp
                  ? 'En θᵢ = θB⊥ se anula Γ⊥ = 0 (medio magnético): el rayo reflejado contiene únicamente polarización paralela (p).'
                  : 'Mueve θᵢ hacia el ángulo de Brewster o pulsa el botón para observar la desaparición completa de la componente paralela reflejada.'}
              </p>
            </div>
            {(res.brewsterParDeg !== null || res.brewsterPerpDeg !== null) && (
              <button
                type="button"
                onClick={jumpToBrewster}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#003F6E] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#002C4E] whitespace-nowrap shrink-0"
              >
                <Crosshair className="h-3.5 w-3.5" />
                Ir al Ángulo de Brewster
              </button>
            )}
          </div>

          {/* Relative reflected amplitude comparison bars */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-1">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Reflexión paralela |Γ∥|</span>
                <span className="font-mono font-semibold tabular-nums text-[#003F6E]">
                  {(res.gammaParMag * 100).toFixed(1)}%
                  {isAtBrewsterPar ? ' (Nula · Brewster)' : ''}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#003F6E] transition-all duration-150"
                  style={{ width: `${Math.min(100, res.gammaParMag * 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">Reflexión perpendicular |Γ⊥|</span>
                <span className="font-mono font-semibold tabular-nums text-[#DC2626]">
                  {(res.gammaPerpMag * 100).toFixed(1)}%
                  {isAtBrewsterPerp ? ' (Nula · Brewster ⊥)' : ''}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#DC2626] transition-all duration-150"
                  style={{ width: `${Math.min(100, res.gammaPerpMag * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Key Fresnel & Brewster formulas */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-slate-500">Ecuaciones de Fresnel — Paralela</p>
              <MathTex
                block
                math="\Gamma_\parallel = \frac{\eta_2\cos\theta_t - \eta_1\cos\theta_i}{\eta_2\cos\theta_t + \eta_1\cos\theta_i} \quad \tan\theta_{B\parallel} = \sqrt{\frac{\varepsilon_2}{\varepsilon_1}} = \frac{n_2}{n_1}"
              />
            </div>
            <div className="md:border-l md:border-slate-200 md:pl-4">
              <p className="text-xs font-medium text-slate-500">Ecuaciones de Fresnel — Perpendicular</p>
              <MathTex
                block
                math="\Gamma_\perp = \frac{\eta_2\cos\theta_i - \eta_1\cos\theta_t}{\eta_2\cos\theta_i + \eta_1\cos\theta_t} \quad \tan\theta_{B\perp} = \sqrt{\frac{\mu_2}{\mu_1}}\;(\varepsilon_1=\varepsilon_2)"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Controls & Media Comparison */}
      <div className="lg:col-span-4 xl:col-span-3 space-y-5 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#003F6E]">Medios y ángulos</h3>
            <p className="text-xs text-slate-500">Compara dieléctricos no magnéticos y medios con μ₁ ≠ μ₂.</p>
          </div>
          <button
            type="button"
            onClick={() => applyPreset('air-dielectric25')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {MEDIUM_PRESETS.map((p) => {
            const active =
              Math.abs(er1 - p.er1) < 0.01 &&
              Math.abs(er2 - p.er2) < 0.01 &&
              Math.abs(mr1 - p.mr1) < 0.01 &&
              Math.abs(mr2 - p.mr2) < 0.01;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#003F6E] bg-[#EBF3F9] text-[#003F6E]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        <div className="space-y-4 border-t border-slate-200 pt-4">
          <ControlSlider
            id="fb-ti"
            label="Ángulo de incidencia (θᵢ)"
            value={thetaIDeg}
            min={0}
            max={89}
            step={0.25}
            unit="°"
            decimals={2}
            onChange={setThetaIDeg}
            markerValue={res.brewsterParDeg ?? res.brewsterPerpDeg}
            markerLabel={
              res.brewsterParDeg !== null
                ? `θB∥ ${res.brewsterParDeg.toFixed(1)}°`
                : res.brewsterPerpDeg !== null
                ? `θB⊥ ${res.brewsterPerpDeg.toFixed(1)}°`
                : undefined
            }
          />
          <ControlSlider
            id="fb-er2"
            label="Permitividad Medio 2 (εᵣ₂)"
            value={er2}
            min={1.0}
            max={6.0}
            step={0.1}
            decimals={2}
            onChange={setEr2}
          />
          <ControlSlider
            id="fb-mr2"
            label="Permeabilidad Medio 2 (μᵣ₂)"
            value={mr2}
            min={1.0}
            max={5.0}
            step={0.1}
            decimals={2}
            onChange={setMr2}
            hint="Con μᵣ₁ = μᵣ₂ = 1 (no magnético), θB⊥ no existe porque sen²θB⊥ → ∞."
          />
        </div>

        <div className="border-t border-slate-200 pt-4">
          <p className="mb-2.5 text-xs font-medium text-slate-500">Valores exactos en θᵢ = {thetaIDeg.toFixed(2)}°</p>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Γ∥ / τ∥</dt>
              <dd className="font-mono text-xs font-semibold tabular-nums text-[#003F6E]">
                {res.gammaPar.toFixed(3)} / {res.tauPar.toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Γ⊥ / τ⊥</dt>
              <dd className="font-mono text-xs font-semibold tabular-nums text-[#DC2626]">
                {res.gammaPerp.toFixed(3)} / {res.tauPerp.toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Ángulo θB∥</dt>
              <dd className="font-mono text-xs font-semibold tabular-nums text-[#9A6E00]">
                {res.brewsterParDeg !== null ? `${res.brewsterParDeg.toFixed(2)}°` : 'No existe'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Ángulo θB⊥</dt>
              <dd className="font-mono text-xs font-semibold tabular-nums text-slate-800">
                {res.brewsterPerpDeg !== null ? `${res.brewsterPerpDeg.toFixed(2)}°` : 'No existe'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Impedancia η₁</dt>
              <dd className="font-mono text-xs font-semibold tabular-nums text-slate-800">
                {res.eta1.toFixed(1)} Ω
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Impedancia η₂</dt>
              <dd className="font-mono text-xs font-semibold tabular-nums text-slate-800">
                {res.eta2.toFixed(1)} Ω
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
