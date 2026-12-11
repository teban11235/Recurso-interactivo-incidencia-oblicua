export const ETA_0 = 120 * Math.PI; // ~376.9911 Ohms (approx 377 Ohms)
export const C_0 = 3e8; // m/s

export interface MediumParams {
  thetaIDeg: number;
  er1: number;
  mr1: number;
  er2: number;
  mr2: number;
}

export interface ObliqueResult {
  thetaIDeg: number;
  thetaIRad: number;
  thetaRDeg: number;
  thetaTDeg: number | null;
  thetaTRad: number | null;
  sinThetaT: number;
  isTIR: boolean;
  criticalAngleDeg: number | null;
  n1: number;
  n2: number;
  eta1: number;
  eta2: number;
  u1OverC: number;
  u2OverC: number;
  gammaPar: number;
  tauPar: number;
  gammaPerp: number;
  tauPerp: number;
  gammaParMag: number;
  gammaPerpMag: number;
  tauParMag: number;
  tauPerpMag: number;
  brewsterParDeg: number | null;
  brewsterPerpDeg: number | null;
}

export interface MediumPreset {
  id: string;
  name: string;
  shortName: string;
  description: string;
  er1: number;
  mr1: number;
  er2: number;
  mr2: number;
  defaultThetaI: number;
}

export const MEDIUM_PRESETS: MediumPreset[] = [
  {
    id: 'air-dielectric25',
    name: 'Aire → Lámina dieléctrica (εᵣ = 2.5)',
    shortName: 'Aire → Dieléctrico 2.5',
    description: 'Interfaz del ejercicio de clase con medio dieléctrico sin pérdidas.',
    er1: 1.0,
    mr1: 1.0,
    er2: 2.5,
    mr2: 1.0,
    defaultThetaI: 53.13,
  },
  {
    id: 'air-glass',
    name: 'Aire → Vidrio óptico (εᵣ = 2.25)',
    shortName: 'Aire → Vidrio',
    description: 'Transición óptica clásica con n₁ = 1.00 y n₂ = 1.50.',
    er1: 1.0,
    mr1: 1.0,
    er2: 2.25,
    mr2: 1.0,
    defaultThetaI: 40,
  },
  {
    id: 'air-water',
    name: 'Aire → Agua destilada (εᵣ = 4.0)',
    shortName: 'Aire → Medio εᵣ=4',
    description: 'Mayor contraste dieléctrico (n₂ = 2.00) y ángulo de Brewster más amplio.',
    er1: 1.0,
    mr1: 1.0,
    er2: 4.0,
    mr2: 1.0,
    defaultThetaI: 45,
  },
  {
    id: 'glass-air',
    name: 'Vidrio → Aire (Reflexión interna total)',
    shortName: 'Vidrio → Aire (RIT)',
    description: 'Paso de medio más denso (n₁ = 1.50) a aire (n₂ = 1.00), con θc = 41.8°.',
    er1: 2.25,
    mr1: 1.0,
    er2: 1.0,
    mr2: 1.0,
    defaultThetaI: 32,
  },
  {
    id: 'magnetic',
    name: 'Medios magnéticos (μ₁ ≠ μ₂, ε₁ = ε₂)',
    shortName: 'Medios magnéticos',
    description: 'Caso teórico con contraste magnético (μᵣ₂ = 4.0) donde existe θB⊥.',
    er1: 1.0,
    mr1: 1.0,
    er2: 1.0,
    mr2: 4.0,
    defaultThetaI: 45,
  },
];

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function computeBrewsterAngles(
  er1: number,
  mr1: number,
  er2: number,
  mr2: number
): { brewsterParDeg: number | null; brewsterPerpDeg: number | null } {
  const eps = 1e-9;

  // Parallel polarization Brewster angle (Eq. 10.123 & 10.124)
  let brewsterParDeg: number | null = null;
  if (Math.abs(mr1 - mr2) < eps) {
    // Nonmagnetic media: tan(theta_B||) = sqrt(er2 / er1)
    if (Math.abs(er1 - er2) > eps) {
      brewsterParDeg = radToDeg(Math.atan(Math.sqrt(er2 / er1)));
    }
  } else if (Math.abs(er1 - er2) > eps) {
    const num = 1 - (mr2 * er1) / (mr1 * er2);
    const den = 1 - Math.pow(er1 / er2, 2);
    const sin2 = num / den;
    if (sin2 >= 0 && sin2 <= 1) {
      brewsterParDeg = radToDeg(Math.asin(Math.sqrt(sin2)));
    }
  }

  // Perpendicular polarization Brewster angle (Eq. 10.132 & 10.133)
  let brewsterPerpDeg: number | null = null;
  if (Math.abs(mr1 - mr2) < eps) {
    brewsterPerpDeg = null;
  } else if (Math.abs(er1 - er2) < eps) {
    brewsterPerpDeg = radToDeg(Math.atan(Math.sqrt(mr2 / mr1)));
  } else {
    const num = 1 - (mr1 * er2) / (mr2 * er1);
    const den = 1 - Math.pow(mr1 / mr2, 2);
    const sin2 = num / den;
    if (sin2 >= 0 && sin2 <= 1) {
      brewsterPerpDeg = radToDeg(Math.asin(Math.sqrt(sin2)));
    }
  }

  return { brewsterParDeg, brewsterPerpDeg };
}

export function computeObliqueIncidence(params: MediumParams): ObliqueResult {
  const { thetaIDeg, er1, mr1, er2, mr2 } = params;
  const thetaIRad = degToRad(thetaIDeg);
  const n1 = Math.sqrt(er1 * mr1);
  const n2 = Math.sqrt(er2 * mr2);
  const eta1 = ETA_0 * Math.sqrt(mr1 / er1);
  const eta2 = ETA_0 * Math.sqrt(mr2 / er2);

  const sinThetaI = Math.sin(thetaIRad);
  const cosThetaI = Math.cos(thetaIRad);
  const sinThetaT = (n1 / n2) * sinThetaI;

  const criticalAngleDeg = n1 > n2 ? radToDeg(Math.asin(n2 / n1)) : null;
  const isTIR = sinThetaT > 1 + 1e-12;

  const { brewsterParDeg, brewsterPerpDeg } = computeBrewsterAngles(er1, mr1, er2, mr2);

  if (isTIR) {
    // Under Total Internal Reflection, cos(theta_t) = -j * sqrt(sin^2(theta_t) - 1)
    // Magnitude of both reflection coefficients is 1
    const imagCosT = Math.sqrt(Math.max(0, sinThetaT * sinThetaT - 1));
    // |tau_perp| = 2*eta2*cos(theta_i) / sqrt((eta2*cos(theta_i))^2 + (eta1*imagCosT)^2)
    const denomPerp = Math.hypot(eta2 * cosThetaI, eta1 * imagCosT);
    const denomPar = Math.hypot(eta1 * cosThetaI, eta2 * imagCosT);
    const tauPerpMag = denomPerp > 0 ? (2 * eta2 * cosThetaI) / denomPerp : 0;
    const tauParMag = denomPar > 0 ? (2 * eta2 * cosThetaI) / denomPar : 0;

    return {
      thetaIDeg,
      thetaIRad,
      thetaRDeg: thetaIDeg,
      thetaTDeg: null,
      thetaTRad: null,
      sinThetaT,
      isTIR: true,
      criticalAngleDeg,
      n1,
      n2,
      eta1,
      eta2,
      u1OverC: 1 / n1,
      u2OverC: 1 / n2,
      gammaPar: 1,
      tauPar: tauParMag,
      gammaPerp: 1,
      tauPerp: tauPerpMag,
      gammaParMag: 1,
      gammaPerpMag: 1,
      tauParMag,
      tauPerpMag,
      brewsterParDeg,
      brewsterPerpDeg,
    };
  }

  const clampedSinT = Math.min(1, Math.max(-1, sinThetaT));
  const thetaTRad = Math.asin(clampedSinT);
  const thetaTDeg = radToDeg(thetaTRad);
  const cosThetaT = Math.cos(thetaTRad);

  // Parallel polarization (Sadiku convention)
  const parDen = eta2 * cosThetaT + eta1 * cosThetaI;
  const gammaPar = parDen !== 0 ? (eta2 * cosThetaT - eta1 * cosThetaI) / parDen : 0;
  const tauPar = parDen !== 0 ? (2 * eta2 * cosThetaI) / parDen : 0;

  // Perpendicular polarization (Sadiku convention)
  const perpDen = eta2 * cosThetaI + eta1 * cosThetaT;
  const gammaPerp = perpDen !== 0 ? (eta2 * cosThetaI - eta1 * cosThetaT) / perpDen : 0;
  const tauPerp = perpDen !== 0 ? (2 * eta2 * cosThetaI) / perpDen : 0;

  return {
    thetaIDeg,
    thetaIRad,
    thetaRDeg: thetaIDeg,
    thetaTDeg,
    thetaTRad,
    sinThetaT,
    isTIR: false,
    criticalAngleDeg,
    n1,
    n2,
    eta1,
    eta2,
    u1OverC: 1 / n1,
    u2OverC: 1 / n2,
    gammaPar,
    tauPar,
    gammaPerp,
    tauPerp,
    gammaParMag: Math.abs(gammaPar),
    gammaPerpMag: Math.abs(gammaPerp),
    tauParMag: Math.abs(tauPar),
    tauPerpMag: Math.abs(tauPerp),
    brewsterParDeg,
    brewsterPerpDeg,
  };
}

export interface PolarizationClassification {
  type: 'Lineal' | 'Circular' | 'Elíptica';
  handedness: 'Sin rotación' | 'Antihoraria (izquierda)' | 'Horaria (derecha)';
  summary: string;
}

export function classifyPolarization(
  ex: number,
  ey: number,
  deltaPhiDeg: number
): PolarizationClassification {
  const normPhi = ((((deltaPhiDeg + 180) % 360) + 360) % 360) - 180;
  const sinPhi = Math.sin(degToRad(normPhi));

  if (ex < 0.05 || ey < 0.05 || Math.abs(sinPhi) < 0.04) {
    return {
      type: 'Lineal',
      handedness: 'Sin rotación',
      summary:
        'La punta del campo eléctrico oscila sobre una recta fija en el plano transversal xy.',
    };
  }

  const isCircular =
    Math.abs(ex - ey) < 0.08 && Math.abs(Math.abs(normPhi) - 90) < 3.5;

  const handedness =
    sinPhi > 0 ? 'Horaria (derecha)' : 'Antihoraria (izquierda)';

  if (isCircular) {
    return {
      type: 'Circular',
      handedness,
      summary:
        'Amplitudes iguales (Eₓ = Eᵧ) con desfase de ±90°: el vector E mantiene magnitud constante y traza un círculo.',
    };
  }

  return {
    type: 'Elíptica',
    handedness,
    summary:
      'Caso general: amplitudes distintas o desfase distinto de 0°/±90° generan una elipse en el plano transversal.',
  };
}

export interface MalusStage {
  angleDeg: number;
  amplitudeAfter: number;
  intensityAfter: number;
}

export function computeMalusCascade(
  polarizerAnglesDeg: number[],
  initialUnpolarized = true
): MalusStage[] {
  const stages: MalusStage[] = [];
  let currentAmp = 1.0;
  let currentIntensity = 1.0;
  let prevAngle = polarizerAnglesDeg[0] ?? 0;

  polarizerAnglesDeg.forEach((angleDeg, idx) => {
    if (idx === 0 && initialUnpolarized) {
      // Unpolarized wave passing through first ideal polarizer loses 50% intensity (amp = 1/sqrt(2))
      currentIntensity = 0.5;
      currentAmp = Math.SQRT1_2;
    } else {
      const diffRad = degToRad(angleDeg - prevAngle);
      const cosVal = Math.abs(Math.cos(diffRad));
      currentAmp = currentAmp * cosVal;
      currentIntensity = currentIntensity * cosVal * cosVal;
    }
    prevAngle = angleDeg;
    stages.push({
      angleDeg,
      amplitudeAfter: currentAmp,
      intensityAfter: currentIntensity,
    });
  });

  return stages;
}
