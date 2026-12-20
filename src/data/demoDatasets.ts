import { boxMuller, mulberry32 } from '../lib/stats';

export interface ScatterPoint {
  x: number;
  y: number;
  groupe: string;
}

export function generateCorrelationDemo(targetRho: number, n = 60, seed = 2026): ScatterPoint[] {
  const rand = mulberry32(seed);
  const rho = Math.max(-0.95, Math.min(0.95, targetRho));
  const points: ScatterPoint[] = [];
  for (let i = 0; i < n; i++) {
    const z1 = boxMuller(rand);
    const z2 = boxMuller(rand);
    const x = 50 + 12 * z1;
    const y = 55 + 14 * (rho * z1 + Math.sqrt(1 - rho * rho) * z2);
    points.push({
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      groupe: i % 2 === 0 ? 'Cohorte A (démo)' : 'Cohorte B (démo)',
    });
  }
  return points;
}

export interface TimeSeriesPoint {
  periode: string;
  indice: number;
  reference: number;
  secteur: string;
}

export const DEMO_TIME_SERIES: TimeSeriesPoint[] = [
  { periode: '2022 T1', indice: 100.0, reference: 100.0, secteur: 'Modèle A' },
  { periode: '2022 T2', indice: 102.4, reference: 101.5, secteur: 'Modèle A' },
  { periode: '2022 T3', indice: 101.8, reference: 103.0, secteur: 'Modèle A' },
  { periode: '2022 T4', indice: 105.6, reference: 104.5, secteur: 'Modèle A' },
  { periode: '2023 T1', indice: 107.2, reference: 106.0, secteur: 'Modèle A' },
  { periode: '2023 T2', indice: 106.1, reference: 107.6, secteur: 'Modèle A' },
  { periode: '2023 T3', indice: 109.8, reference: 109.2, secteur: 'Modèle A' },
  { periode: '2023 T4', indice: 112.4, reference: 110.8, secteur: 'Modèle A' },
  { periode: '2024 T1', indice: 111.2, reference: 112.4, secteur: 'Modèle A' },
  { periode: '2024 T2', indice: 114.9, reference: 114.1, secteur: 'Modèle A' },
  { periode: '2024 T3', indice: 117.3, reference: 115.8, secteur: 'Modèle A' },
  { periode: '2024 T4', indice: 118.6, reference: 117.5, secteur: 'Modèle A' },
  { periode: '2025 T1', indice: 121.4, reference: 119.3, secteur: 'Modèle A' },
  { periode: '2025 T2', indice: 120.2, reference: 121.1, secteur: 'Modèle A' },
  { periode: '2025 T3', indice: 124.7, reference: 122.9, secteur: 'Modèle A' },
  { periode: '2025 T4', indice: 127.1, reference: 124.7, secteur: 'Modèle A' },
];

export interface DemographicBin {
  tranche: string;
  hommes: number;
  femmes: number;
  hommesAbs: number;
  femmesAbs: number;
}

// Explicitly synthetic illustrative population pyramid (shares in %)
export const DEMO_DEMOGRAPHICS: DemographicBin[] = [
  { tranche: '0–9 ans', hommes: -13.2, femmes: 12.9, hommesAbs: 13.2, femmesAbs: 12.9 },
  { tranche: '10–19 ans', hommes: -11.4, femmes: 11.2, hommesAbs: 11.4, femmesAbs: 11.2 },
  { tranche: '20–29 ans', hommes: -9.1, femmes: 9.4, hommesAbs: 9.1, femmesAbs: 9.4 },
  { tranche: '30–39 ans', hommes: -6.5, femmes: 6.8, hommesAbs: 6.5, femmesAbs: 6.8 },
  { tranche: '40–49 ans', hommes: -4.4, femmes: 4.7, hommesAbs: 4.4, femmesAbs: 4.7 },
  { tranche: '50–59 ans', hommes: -2.8, femmes: 3.1, hommesAbs: 2.8, femmesAbs: 3.1 },
  { tranche: '60–69 ans', hommes: -1.6, femmes: 1.9, hommesAbs: 1.6, femmesAbs: 1.9 },
  { tranche: '70+ ans', hommes: -0.9, femmes: 1.2, hommesAbs: 0.9, femmesAbs: 1.2 },
];

export interface ComparativeRow {
  strate: string;
  brut: number;
  apure: number;
  completude: number;
}

// Explicitly synthetic example illustrating data quality cleaning workflow
export const DEMO_COMPARATIVE: ComparativeRow[] = [
  { strate: 'Strate 1', brut: 82.4, apure: 96.8, completude: 98.2 },
  { strate: 'Strate 2', brut: 78.1, apure: 94.5, completude: 96.9 },
  { strate: 'Strate 3', brut: 85.9, apure: 97.4, completude: 99.1 },
  { strate: 'Strate 4', brut: 74.6, apure: 92.8, completude: 95.4 },
  { strate: 'Strate 5', brut: 88.2, apure: 98.1, completude: 99.3 },
];
