import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Eye, EyeOff, HelpCircle, XCircle } from 'lucide-react';
import { MathTex, MathText } from '../MathTex';

type ExerciseTab = 'ej1' | 'ej2' | 'reto1' | 'reto2';

interface WorkedStep {
  id: string;
  label: string;
  title: string;
  explanation: string;
  equations: string[];
  resultSummary: string;
}

const EXERCISE_1_STEPS: WorkedStep[] = [
  {
    id: 'e1-a',
    label: 'Literal (a)',
    title: 'Determinar la frecuencia angular $\\omega$ y la longitud de onda $\\lambda$',
    explanation:
      'Comparamos el fasor dado con la forma general $\\mathbf{E}_s = E_0 e^{j\\mathbf{k}\\cdot\\mathbf{r}}\\mathbf{a}_x$ para extraer las componentes del vector de propagación $\\mathbf{k}$ y su magnitud en el espacio libre.',
    equations: [
      'k_x = 0, \\quad k_y = 0.866, \\quad k_z = 0.5',
      'k = \\sqrt{k_x^2 + k_y^2 + k_z^2} = \\sqrt{(0.866)^2 + (0.5)^2} = 1\\text{ rad/m}',
      'k = \\beta = \\frac{\\omega}{c} = \\frac{2\\pi}{\\lambda} \\implies \\omega = k c = 3\\times 10^8\\text{ rad/s}',
      '\\lambda = \\frac{2\\pi}{k} = 2\\pi = 6.283\\text{ m}',
    ],
    resultSummary: '$\\omega = 3\\times 10^8\\text{ rad/s}$ · $\\lambda = 6.283\\text{ m}$',
  },
  {
    id: 'e1-b',
    label: 'Literal (b)',
    title: 'Determinar la componente del campo magnético $\\mathbf{H}_s$',
    explanation:
      'En una onda plana uniforme, $\\mathbf{H}_s$ se obtiene directamente a partir del producto cruz entre $\\mathbf{k}$ y $\\mathbf{E}_s$ dividido para $\\omega\\mu_0$ (o equivalentemente $\\mathbf{a}_k \\times \\mathbf{E}_s / \\eta_0$).',
    equations: [
      '\\mathbf{H}_s = \\frac{1}{\\mu_0\\omega}\\,\\mathbf{k} \\times \\mathbf{E}_s = \\frac{(0.866\\mathbf{a}_y + 0.5\\mathbf{a}_z)}{4\\pi\\times 10^{-7}\\cdot 3\\times 10^8} \\times 100\\mathbf{a}_x\\,e^{j\\mathbf{k}\\cdot\\mathbf{r}}',
      '\\mathbf{a}_y \\times \\mathbf{a}_x = -\\mathbf{a}_z, \\qquad \\mathbf{a}_z \\times \\mathbf{a}_x = +\\mathbf{a}_y',
      '\\mathbf{H}_s = (132.63\\mathbf{a}_y - 229.7\\mathbf{a}_z)\\,e^{j(0.866y + 0.5z)}\\text{ mA/m}',
    ],
    resultSummary: '$\\mathbf{H}_s = (132.63\\mathbf{a}_y - 229.7\\mathbf{a}_z)\\,e^{j(0.866y+0.5z)}\\text{ mA/m}$',
  },
  {
    id: 'e1-c',
    label: 'Extensión (c)',
    title: 'Densidad de potencia promedio en el tiempo $\\mathcal{P}_{\\text{ave}}$',
    explanation:
      'Como la onda viaja en espacio libre ($\\eta_0 = 120\\pi\\,\\Omega$), la densidad de potencia promedio apunta en dirección del vector unitario de propagación $\\mathbf{a}_k$.',
    equations: [
      '\\mathcal{P}_{\\text{ave}} = \\frac{1}{2}\\operatorname{Re}(\\mathbf{E}_s \\times \\mathbf{H}_s^*) = \\frac{E_0^2}{2\\eta_0}\\mathbf{a}_k = \\frac{100^2}{2(120\\pi)}(0.866\\mathbf{a}_y + 0.5\\mathbf{a}_z)',
      '\\mathcal{P}_{\\text{ave}} = 11.49\\mathbf{a}_y + 6.631\\mathbf{a}_z\\text{ W/m}^2',
    ],
    resultSummary: '$\\mathcal{P}_{\\text{ave}} = 11.49\\mathbf{a}_y + 6.631\\mathbf{a}_z\\text{ W/m}^2$',
  },
];

const EXERCISE_2_STEPS: WorkedStep[] = [
  {
    id: 'e2-a',
    label: 'Literal (a)',
    title: 'Identificar la polarización de la onda',
    explanation:
      'Extraemos el vector de propagación incidente $\\mathbf{k}_i$ a partir de la fase $(\\omega t - 4x - 3z)$ y determinamos el plano de incidencia formado por $\\mathbf{k}_i$ y la normal $\\mathbf{a}_n = \\mathbf{a}_z$.',
    equations: [
      '\\mathbf{k}_i = 4\\mathbf{a}_x + 3\\mathbf{a}_z \\implies k_i = \\sqrt{4^2 + 3^2} = 5\\text{ rad/m}, \\quad \\omega = 5c = 15\\times 10^8\\text{ rad/s}',
      '\\text{Plano de incidencia: contiene a } \\mathbf{k}_i \\text{ y } \\mathbf{a}_z \\implies \\text{plano } xz\\;(y = \\text{cte})',
      '\\mathbf{E}_i \\text{ apunta en } \\mathbf{a}_y \\perp \\text{plano } xz \\implies \\text{Polarización perpendicular (s)}',
    ],
    resultSummary: 'Polarización perpendicular ($\\mathbf{E}$ en $\\mathbf{a}_y$, fuera del plano $xz$)',
  },
  {
    id: 'e2-b',
    label: 'Literal (b)',
    title: 'Calcular el ángulo de incidencia $\\theta_i$',
    explanation:
      'El ángulo $\\theta_i$ es el ángulo formado entre el vector de propagación $\\mathbf{k}_i$ y la normal a la interfaz $\\mathbf{a}_n = \\mathbf{a}_z$.',
    equations: [
      '\\tan\\theta_i = \\frac{k_{ix}}{k_{iz}} = \\frac{4}{3} \\quad \\text{o bien} \\quad \\cos\\theta_i = \\mathbf{a}_k\\cdot\\mathbf{a}_n = \\frac{3}{5}',
      '\\theta_i = 53.13^\\circ',
    ],
    resultSummary: '$\\theta_i = 53.13^\\circ$ (y por Ley de Reflexión, $\\theta_r = 53.13^\\circ$)',
  },
  {
    id: 'e2-c',
    label: 'Literal (c)',
    title: 'Determinar el campo eléctrico reflejado $\\mathbf{E}_r$',
    explanation:
      'Usamos la Ley de Snell para hallar $\\theta_t$ en el dieléctrico ($\\varepsilon_r = 2.5$), calculamos $\\eta_1$ y $\\eta_2$, y aplicamos el coeficiente de Fresnel para polarización perpendicular $\\Gamma_\\perp$.',
    equations: [
      '\\sin\\theta_t = \\frac{\\sin 53.13^\\circ}{\\sqrt{2.5}} \\implies \\theta_t = 30.39^\\circ, \\qquad \\mathbf{k}_r = 4\\mathbf{a}_x - 3\\mathbf{a}_z',
      '\\eta_1 = 377\\,\\Omega, \\qquad \\eta_2 = \\frac{377}{\\sqrt{2.5}} = 238.4\\,\\Omega',
      '\\Gamma_\\perp = \\frac{\\eta_2\\cos\\theta_i - \\eta_1\\cos\\theta_t}{\\eta_2\\cos\\theta_i + \\eta_1\\cos\\theta_t} = \\frac{238.4\\cos 53.13^\\circ - 377\\cos 30.39^\\circ}{238.4\\cos 53.13^\\circ + 377\\cos 30.39^\\circ} = -0.389',
      'E_{r0} = \\Gamma_\\perp E_{i0} = -0.389(8) = -3.112\\text{ V/m}',
      '\\mathbf{E}_r = -3.112\\cos(15\\times 10^8 t - 4x + 3z)\\mathbf{a}_y\\text{ V/m}',
    ],
    resultSummary: '$\\mathbf{E}_r = -3.112\\cos(15\\times 10^8 t - 4x + 3z)\\mathbf{a}_y\\text{ V/m}$',
  },
  {
    id: 'e2-d',
    label: 'Literal (d)',
    title: 'Determinar el campo magnético transmitido $\\mathbf{H}_t$',
    explanation:
      'Hallamos el vector de propagación transmitido $\\mathbf{k}_t$ (verificando $k_{tx} = k_{ix} = 4$), el coeficiente $\\tau_\\perp = 1 + \\Gamma_\\perp$, el campo $\\mathbf{E}_t$ y finalmente $\\mathbf{H}_t = (\\mathbf{a}_{k_t} \\times \\mathbf{E}_t) / \\eta_2$.',
    equations: [
      'k_t = \\frac{\\omega}{c}\\sqrt{\\mu_{r2}\\varepsilon_{r2}} = 5\\sqrt{2.5} = 7.906 \\implies \\mathbf{k}_t = 4\\mathbf{a}_x + 6.819\\mathbf{a}_z',
      '\\tau_\\perp = 1 + \\Gamma_\\perp = 1 - 0.389 = 0.611 \\implies E_{t0} = 0.611(8) = 4.888\\text{ V/m}',
      '\\mathbf{H}_t = \\frac{\\mathbf{a}_{k_t} \\times \\mathbf{E}_t}{\\eta_2} = \\frac{4\\mathbf{a}_x + 6.819\\mathbf{a}_z}{7.906(238.4)} \\times 4.888\\mathbf{a}_y\\cos(\\omega t - \\mathbf{k}_t\\cdot\\mathbf{r})',
      '\\mathbf{H}_t = (-17.69\\mathbf{a}_x + 10.37\\mathbf{a}_z)\\cos(15\\times 10^8 t - 4x - 6.819z)\\text{ mA/m}',
    ],
    resultSummary: '$\\mathbf{H}_t = (-17.69\\mathbf{a}_x + 10.37\\mathbf{a}_z)\\cos(15\\times 10^8 t - 4x - 6.819z)\\text{ mA/m}$',
  },
];

export function ExercisesLab() {
  const [activeTab, setActiveTab] = useState<ExerciseTab>('ej1');
  const [openSteps, setOpenSteps] = useState<Record<string, boolean>>({ 'e1-a': true, 'e2-a': true });

  // Reto 1 inputs (E = (10 a_y + 5 a_z) cos(wt + 2y - 4z) V/m in free space)
  const [r1Omega, setR1Omega] = useState('');
  const [r1Lambda, setR1Lambda] = useState('');
  const [r1Checked, setR1Checked] = useState(false);
  const [r1ShowSolution, setR1ShowSolution] = useState(false);

  // Reto 2 inputs (Same wave incident on dielectric z >= 0, er = 4, mr = 1)
  const [r2Pol, setR2Pol] = useState<'parallel' | 'perpendicular' | ''>('');
  const [r2Ti, setR2Ti] = useState('');
  const [r2Tt, setR2Tt] = useState('');
  const [r2Gamma, setR2Gamma] = useState('');
  const [r2Tau, setR2Tau] = useState('');
  const [r2Checked, setR2Checked] = useState(false);
  const [r2ShowSolution, setR2ShowSolution] = useState(false);

  const toggleStep = (id: string) => {
    setOpenSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setAllSteps = (steps: WorkedStep[], open: boolean) => {
    setOpenSteps((prev) => {
      const next = { ...prev };
      steps.forEach((s) => {
        next[s.id] = open;
      });
      return next;
    });
  };

  const checkNum = (raw: string, target: number, tol: number) => {
    const parsed = parseFloat(raw.replace(',', '.'));
    if (Number.isNaN(parsed)) return false;
    return Math.abs(parsed - target) <= tol;
  };

  const renderWorkedExercise = (
    title: string,
    statement: string,
    mathStatement: string,
    extraStatement: string | null,
    steps: WorkedStep[],
    diagramType: 'ex1' | 'ex2'
  ) => (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      <div className="lg:col-span-8 xl:col-span-9 space-y-4">
        {/* Problem statement card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-[#003F6E]">{title}</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAllSteps(steps, true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Revelar todo
              </button>
              <button
                type="button"
                onClick={() => setAllSteps(steps, false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <EyeOff className="h-3.5 w-3.5" />
                Ocultar pasos
              </button>
            </div>
          </div>
          <p className="text-sm text-slate-700">
            <MathText text={statement} />
          </p>
          <MathTex block math={mathStatement} />
          {extraStatement && (
            <p className="text-sm text-slate-700">
              <MathText text={extraStatement} />
            </p>
          )}
        </div>

        {/* Progressive disclosure steps */}
        <div className="space-y-3">
          {steps.map((step) => {
            const isOpen = !!openSteps[step.id];
            return (
              <div key={step.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50"
                >
                  <div>
                    <span className="text-xs font-semibold text-[#003F6E]">{step.label}</span>
                    <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
                    <span className="text-sm font-semibold text-slate-900">
                      <MathText text={step.title} />
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-slate-200 px-5 py-4 space-y-3">
                    <p className="text-sm text-slate-600">
                      <MathText text={step.explanation} />
                    </p>
                    <div className="space-y-1.5 rounded-lg bg-[#F8FAFC] p-4">
                      {step.equations.map((eq, idx) => (
                        <MathTex key={idx} block math={eq} />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-[#003F6E]">
                      Resultado: <MathText text={step.resultSummary} />
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Geometric visual reference */}
      <div className="lg:col-span-4 xl:col-span-3 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <h4 className="text-sm font-semibold text-[#003F6E]">
          {diagramType === 'ex1' ? 'Geometría del vector k (plano y-z)' : 'Vectores de propagación (plano x-z)'}
        </h4>
        {diagramType === 'ex1' ? (
          <svg viewBox="0 0 320 260" className="w-full h-auto" role="img" aria-label="Vector k del ejercicio 1">
            <defs>
              <marker id="exArrN" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#003F6E" />
              </marker>
              <marker id="exArrG" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#64748B" />
              </marker>
            </defs>
            <rect x="0" y="0" width="320" height="260" fill="#F8FAFC" rx="8" />
            <line x1="48" y1="215" x2="290" y2="215" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#exArrG)" />
            <line x1="48" y1="215" x2="48" y2="25" stroke="#94A3B8" strokeWidth="1.5" markerEnd="url(#exArrG)" />
            <text x="275" y="232" fontSize="12" fontWeight="600" fill="#475569" fontFamily="IBM Plex Mono, monospace">+z</text>
            <text x="26" y="34" fontSize="12" fontWeight="600" fill="#475569" fontFamily="IBM Plex Mono, monospace">+y</text>

            {/* Dashed projections k_z = 0.5, k_y = 0.866 */}
            <line x1="48" y1="215" x2="148" y2="215" stroke="#D99B00" strokeWidth="2" strokeDasharray="4 4" />
            <line x1="148" y1="215" x2="148" y2="62" stroke="#D99B00" strokeWidth="2" strokeDasharray="4 4" />
            <text x="72" y="235" fontSize="11" fontWeight="600" fill="#9A6E00" fontFamily="IBM Plex Mono, monospace">
              k<tspan dy="3" fontSize="8.5">z</tspan><tspan dy="-3"> = 0.50</tspan>
            </text>
            <text x="156" y="142" fontSize="11" fontWeight="600" fill="#9A6E00" fontFamily="IBM Plex Mono, monospace">
              k<tspan dy="3" fontSize="8.5">y</tspan><tspan dy="-3"> = 0.866</tspan>
            </text>

            {/* Vector k */}
            <line x1="48" y1="215" x2="148" y2="62" stroke="#003F6E" strokeWidth="3" markerEnd="url(#exArrN)" />
            <text x="154" y="64" fontSize="13" fontWeight="700" fill="#003F6E">k (|k| = 1)</text>

            {/* E perpendicular (dot out of plane +a_x) */}
            <circle cx="98" cy="138" r="8" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
            <circle cx="98" cy="138" r="3" fill="#059669" />
            <text x="64" y="132" fontSize="12" fontWeight="700" fill="#059669">E (⊙ aₓ)</text>
          </svg>
        ) : (
          <svg viewBox="0 0 320 270" className="w-full h-auto" role="img" aria-label="Vectores de propagación del ejercicio 2">
            <defs>
              <marker id="ex2ArrN" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#003F6E" />
              </marker>
              <marker id="ex2ArrA" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#D97706" />
              </marker>
              <marker id="ex2ArrT" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
                <path d="M0,0 L7,3.5 L0,7 Z" fill="#0284C7" />
              </marker>
            </defs>
            <rect x="8" y="8" width="152" height="252" fill="#FFF9E8" rx="4" />
            <rect x="160" y="8" width="152" height="252" fill="#EEF6FC" rx="4" />
            <line x1="160" y1="12" x2="160" y2="256" stroke="#334155" strokeWidth="2" />
            <line x1="16" y1="145" x2="304" y2="145" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="4 4" />

            {/* k_i = 4 a_x + 3 a_z (angle 53.13 deg) */}
            <line x1="94" y1="233" x2="160" y2="145" stroke="#003F6E" strokeWidth="2.8" markerEnd="url(#ex2ArrN)" />
            <text x="64" y="218" fontSize="11" fontWeight="700" fill="#003F6E" fontFamily="IBM Plex Mono, monospace">kᵢ=(4,3)</text>

            {/* k_r = 4 a_x - 3 a_z */}
            <line x1="160" y1="145" x2="94" y2="57" stroke="#D97706" strokeWidth="2.8" markerEnd="url(#ex2ArrA)" />
            <text x="58" y="52" fontSize="11" fontWeight="700" fill="#B45309" fontFamily="IBM Plex Mono, monospace">kᵣ=(4,−3)</text>

            {/* k_t = 4 a_x + 6.819 a_z (angle 30.39 deg) */}
            <line x1="160" y1="145" x2="288" y2="70" stroke="#0284C7" strokeWidth="2.8" markerEnd="url(#ex2ArrT)" />
            <text x="206" y="64" fontSize="11" fontWeight="700" fill="#0369A1" fontFamily="IBM Plex Mono, monospace">kₜ=(4,6.82)</text>

            <text x="122" y="164" fontSize="11" fontWeight="600" fill="#003F6E" fontFamily="IBM Plex Mono, monospace">53.1°</text>
            <text x="172" y="138" fontSize="11" fontWeight="600" fill="#0369A1" fontFamily="IBM Plex Mono, monospace">30.4°</text>
            <text x="18" y="250" fontSize="11" fontWeight="600" fill="#475569">Aire (εᵣ=1)</text>
            <text x="172" y="250" fontSize="11" fontWeight="600" fill="#003F6E">Dieléctrico (εᵣ=2.5)</text>
          </svg>
        )}
        <p className="text-xs leading-relaxed text-slate-600">
          {diagramType === 'ex1'
            ? 'El vector de propagación k descansa en el plano y-z con magnitud unitaria |k| = 1, mientras E oscila a lo largo del eje x perpendicular al plano.'
            : 'Observa que la componente tangencial kₓ = 4 rad/m se conserva idéntica en los tres vectores (kᵢ, kᵣ y kₜ), garantizando el emparejamiento de fase en z = 0.'}
        </p>
      </div>
    </div>
  );

  const r1OmegaOk = checkNum(r1Omega, 1.342, 0.04);
  const r1LambdaOk = checkNum(r1Lambda, 1.405, 0.04);

  const r2PolOk = r2Pol === 'parallel';
  const r2TiOk = checkNum(r2Ti, 26.57, 0.4);
  const r2TtOk = checkNum(r2Tt, 12.92, 0.4);
  const r2GammaOk = checkNum(r2Gamma, -0.295, 0.02);
  const r2TauOk = checkNum(r2Tau, 0.647, 0.02);

  return (
    <div className="space-y-5">
      {/* Exercise switcher */}
      <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
        {[
          { id: 'ej1' as const, label: 'Ejercicio guiado 1 (Espacio libre)' },
          { id: 'ej2' as const, label: 'Ejercicio guiado 2 (Lámina dieléctrica)' },
          { id: 'reto1' as const, label: 'Práctica interactiva 1' },
          { id: 'reto2' as const, label: 'Práctica interactiva 2' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-white text-[#003F6E] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'ej1' &&
        renderWorkedExercise(
          'Ejercicio 1 — Onda electromagnética en espacio libre',
          'Una onda electromagnética viaja en el espacio libre con la componente del campo eléctrico:',
          '\\mathbf{E}_s = 100\\,e^{j(0.866y + 0.5z)}\\,\\mathbf{a}_x\\text{ V/m}',
          'Determinar: (a) $\\omega$ y $\\lambda$, (b) la componente del campo magnético $\\mathbf{H}_s$, y (c) la densidad de potencia promedio $\\mathcal{P}_{\\text{ave}}$.',
          EXERCISE_1_STEPS,
          'ex1'
        )}

      {activeTab === 'ej2' &&
        renderWorkedExercise(
          'Ejercicio 2 — Incidencia oblicua sobre lámina dieléctrica',
          'Una onda plana uniforme en el aire con campo eléctrico:',
          '\\mathbf{E} = 8\\cos(\\omega t - 4x - 3z)\\,\\mathbf{a}_y\\text{ V/m}',
          'incide sobre una lámina dieléctrica ($z \\ge 0$) con $\\mu_r = 1.0$, $\\varepsilon_r = 2.5$, $\\sigma = 0$. Encontrar: (a) polarización, (b) ángulo de incidencia $\\theta_i$, (c) campo $\\mathbf{E}_r$ reflejado, y (d) campo $\\mathbf{H}_t$ transmitido.',
          EXERCISE_2_STEPS,
          'ex2'
        )}

      {activeTab === 'reto1' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-[#003F6E]">
                Reto de práctica 1 — Parámetros de propagación en espacio libre
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Una onda plana uniforme viaja en el espacio libre con campo eléctrico:
              </p>
              <MathTex block math="\mathbf{E} = (10\mathbf{a}_y + 5\mathbf{a}_z)\cos(\omega t + 2y - 4z)\text{ V/m}" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="r1-omega" className="block text-sm font-medium text-slate-700">
                  Frecuencia angular ω (×10⁹ rad/s)
                </label>
                <input
                  id="r1-omega"
                  type="text"
                  inputMode="decimal"
                  placeholder="Ej. 1.34"
                  value={r1Omega}
                  onChange={(e) => {
                    setR1Omega(e.target.value);
                    setR1Checked(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-[#003F6E] focus:outline-none"
                />
                {r1Checked && (
                  <p className={`flex items-center gap-1 text-xs font-medium ${r1OmegaOk ? 'text-emerald-700' : 'text-red-700'}`}>
                    {r1OmegaOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {r1OmegaOk ? 'Correcto (1.342 × 10⁹ rad/s)' : 'Revisa k = √(2² + 4²) y ω = kc'}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="r1-lambda" className="block text-sm font-medium text-slate-700">
                  Longitud de onda λ (m)
                </label>
                <input
                  id="r1-lambda"
                  type="text"
                  inputMode="decimal"
                  placeholder="Ej. 1.40"
                  value={r1Lambda}
                  onChange={(e) => {
                    setR1Lambda(e.target.value);
                    setR1Checked(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-[#003F6E] focus:outline-none"
                />
                {r1Checked && (
                  <p className={`flex items-center gap-1 text-xs font-medium ${r1LambdaOk ? 'text-emerald-700' : 'text-red-700'}`}>
                    {r1LambdaOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {r1LambdaOk ? 'Correcto (1.405 m)' : 'Recuerda que λ = 2π / k'}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setR1Checked(true)}
                className="rounded-lg bg-[#003F6E] px-4 py-2 text-sm font-medium text-white hover:bg-[#002C4E]"
              >
                Verificar respuestas
              </button>
              <button
                type="button"
                onClick={() => setR1ShowSolution((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <HelpCircle className="h-4 w-4" />
                {r1ShowSolution ? 'Ocultar solución' : 'Ver solución completa'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h4 className="text-sm font-semibold text-[#003F6E]">Guía y verificación</h4>
            {!r1ShowSolution ? (
              <p className="text-sm leading-relaxed text-slate-600">
                Identifica primero el vector <MathTex math="\mathbf{k} = -2\mathbf{a}_y + 4\mathbf{a}_z" /> observando el signo en{' '}
                <MathTex math="\cos(\omega t - \mathbf{k}\cdot\mathbf{r})" />. Comprueba además que{' '}
                <MathTex math="\mathbf{k}\cdot\mathbf{E} = 0" />.
              </p>
            ) : (
              <div className="space-y-2 rounded-lg bg-[#F8FAFC] p-4 text-sm">
                <MathTex block math="\mathbf{k} = -2\mathbf{a}_y + 4\mathbf{a}_z \implies k = \sqrt{(-2)^2 + 4^2} = \sqrt{20} = 4.472\text{ rad/m}" />
                <MathTex block math="\omega = kc = 1.342\times 10^9\text{ rad/s}, \qquad \lambda = \frac{2\pi}{\sqrt{20}} = 1.405\text{ m}" />
                <MathTex block math="\mathbf{H} = -29.66\cos(1.342\times 10^9 t + 2y - 4z)\mathbf{a}_x\text{ mA/m}" />
                <MathTex block math="\mathcal{P}_{\text{ave}} = -0.0742\mathbf{a}_y + 0.489\mathbf{a}_z\text{ W/m}^2" />
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'reto2' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-[#003F6E]">
                Reto de práctica 2 — Incidencia oblicua sobre medio dieléctrico (ε = 4ε₀)
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                La misma onda plana <MathTex math="\mathbf{E} = (10\mathbf{a}_y + 5\mathbf{a}_z)\cos(\omega t + 2y - 4z)\text{ V/m}" /> incide desde el aire sobre un dieléctrico sin pérdidas (<MathTex math="z \ge 0" />) con <MathTex math="\varepsilon_r = 4,\ \mu_r = 1" />.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700">1. Tipo de polarización respecto al plano de incidencia (yz)</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setR2Pol('parallel');
                    setR2Checked(false);
                  }}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                    r2Pol === 'parallel'
                      ? 'border-[#003F6E] bg-[#EBF3F9] text-[#003F6E]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Polarización paralela (p)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setR2Pol('perpendicular');
                    setR2Checked(false);
                  }}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                    r2Pol === 'perpendicular'
                      ? 'border-[#003F6E] bg-[#EBF3F9] text-[#003F6E]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Polarización perpendicular (s)
                </button>
              </div>
              {r2Checked && (
                <p className={`flex items-center gap-1 text-xs font-medium ${r2PolOk ? 'text-emerald-700' : 'text-red-700'}`}>
                  {r2PolOk ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <XCircle className="h-3.5 w-3.5 shrink-0" />}
                  {r2PolOk ? (
                    <MathText text="Correcto: $\mathbf{E}$ tiene componentes en $y, z$, por lo que yace dentro del plano de incidencia $yz$." />
                  ) : (
                    <MathText text="Observa que $\mathbf{k}_i$ y $\mathbf{a}_z$ definen el plano $yz$, y $\mathbf{E} = 10\mathbf{a}_y + 5\mathbf{a}_z$ está contenido en ese mismo plano." />
                  )}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="r2-ti" className="block text-sm font-medium text-slate-700">
                  Ángulo de incidencia θᵢ (°)
                </label>
                <input
                  id="r2-ti"
                  type="text"
                  inputMode="decimal"
                  placeholder="Ej. 26.6"
                  value={r2Ti}
                  onChange={(e) => {
                    setR2Ti(e.target.value);
                    setR2Checked(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-[#003F6E] focus:outline-none"
                />
                {r2Checked && (
                  <p className={`flex items-center gap-1 text-xs font-medium ${r2TiOk ? 'text-emerald-700' : 'text-red-700'}`}>
                    {r2TiOk ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <XCircle className="h-3.5 w-3.5 shrink-0" />}
                    {r2TiOk ? (
                      'Correcto (26.57°)'
                    ) : (
                      <MathText text="Calcula $\arctan(|k_{iy}| / k_{iz}) = \arctan(2/4)$" />
                    )}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="r2-tt" className="block text-sm font-medium text-slate-700">
                  Ángulo de transmisión θₜ (°)
                </label>
                <input
                  id="r2-tt"
                  type="text"
                  inputMode="decimal"
                  placeholder="Ej. 12.9"
                  value={r2Tt}
                  onChange={(e) => {
                    setR2Tt(e.target.value);
                    setR2Checked(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-[#003F6E] focus:outline-none"
                />
                {r2Checked && (
                  <p className={`flex items-center gap-1 text-xs font-medium ${r2TtOk ? 'text-emerald-700' : 'text-red-700'}`}>
                    {r2TtOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {r2TtOk ? 'Correcto (12.92°)' : 'Usa Ley de Snell con n₂ = √4 = 2'}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="r2-gamma" className="block text-sm font-medium text-slate-700">
                  Coeficiente de reflexión Γ∥
                </label>
                <input
                  id="r2-gamma"
                  type="text"
                  inputMode="decimal"
                  placeholder="Ej. -0.295"
                  value={r2Gamma}
                  onChange={(e) => {
                    setR2Gamma(e.target.value);
                    setR2Checked(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-[#003F6E] focus:outline-none"
                />
                {r2Checked && (
                  <p className={`flex items-center gap-1 text-xs font-medium ${r2GammaOk ? 'text-emerald-700' : 'text-red-700'}`}>
                    {r2GammaOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {r2GammaOk ? 'Correcto (−0.295)' : 'Aplica Γ∥ = (η₂ cos θₜ − η₁ cos θᵢ)/(η₂ cos θₜ + η₁ cos θᵢ)'}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="r2-tau" className="block text-sm font-medium text-slate-700">
                  Coeficiente de transmisión τ∥
                </label>
                <input
                  id="r2-tau"
                  type="text"
                  inputMode="decimal"
                  placeholder="Ej. 0.647"
                  value={r2Tau}
                  onChange={(e) => {
                    setR2Tau(e.target.value);
                    setR2Checked(false);
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-[#003F6E] focus:outline-none"
                />
                {r2Checked && (
                  <p className={`flex items-center gap-1 text-xs font-medium ${r2TauOk ? 'text-emerald-700' : 'text-red-700'}`}>
                    {r2TauOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {r2TauOk ? 'Correcto (0.647)' : 'Aplica τ∥ = (2η₂ cos θᵢ)/(η₂ cos θₜ + η₁ cos θᵢ)'}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setR2Checked(true)}
                className="rounded-lg bg-[#003F6E] px-4 py-2 text-sm font-medium text-white hover:bg-[#002C4E]"
              >
                Verificar respuestas
              </button>
              <button
                type="button"
                onClick={() => setR2ShowSolution((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <HelpCircle className="h-4 w-4" />
                {r2ShowSolution ? 'Ocultar solución' : 'Ver solución completa'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h4 className="text-sm font-semibold text-[#003F6E]">Solución paso a paso</h4>
            {!r2ShowSolution ? (
              <p className="text-sm leading-relaxed text-slate-600">
                Determina primero el plano de incidencia formado por <MathTex math="\mathbf{k}_i" /> y{' '}
                <MathTex math="\mathbf{a}_z" />. Como <MathTex math="\varepsilon_r = 4" />, la impedancia del medio 2 es{' '}
                <MathTex math="\eta_2 = \eta_0 / 2 = 188.5\,\Omega" /> y el índice es <MathTex math="n_2 = 2" />.
              </p>
            ) : (
              <div className="space-y-2 rounded-lg bg-[#F8FAFC] p-4 text-sm">
                <MathTex block math="\theta_i = \theta_r = \arctan\!\left(\frac{2}{4}\right) = 26.57^\circ" />
                <MathTex block math="\sin\theta_t = \frac{\sin 26.57^\circ}{2} \implies \theta_t = 12.92^\circ" />
                <MathTex block math="\Gamma_\parallel = \frac{188.5\cos 12.92^\circ - 377\cos 26.57^\circ}{188.5\cos 12.92^\circ + 377\cos 26.57^\circ} = -0.295" />
                <MathTex block math="\tau_\parallel = \frac{2(188.5)\cos 26.57^\circ}{188.5\cos 12.92^\circ + 377\cos 26.57^\circ} = 0.647" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
