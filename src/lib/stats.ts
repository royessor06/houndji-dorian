export interface DescriptiveStats {
  n: number;
  mean: number;
  median: number;
  std: number;
  variance: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
  iqr: number;
}

export function normalPdf(x: number, mu = 0, sigma = 1): number {
  const s = Math.max(sigma, 0.001);
  const coeff = 1 / (s * Math.sqrt(2 * Math.PI));
  const exponent = -0.5 * Math.pow((x - mu) / s, 2);
  return coeff * Math.exp(exponent);
}

// Abramowitz & Stegun approximation for error function erf(x)
export function erf(x: number): number {
  const sign = x >= 0 ? 1 : -1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const y = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax);
  return sign * y;
}

export function normalCdf(x: number, mu = 0, sigma = 1): number {
  const s = Math.max(sigma, 0.001);
  return 0.5 * (1 + erf((x - mu) / (s * Math.SQRT2)));
}

// Deterministic mulberry32 PRNG for reproducible demonstration curves
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function boxMuller(rand: () => number): number {
  const u1 = Math.max(rand(), 1e-7);
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function computeDescriptive(values: number[]): DescriptiveStats | null {
  const clean = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  const n = clean.length;
  if (n === 0) return null;

  const sum = clean.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;
  const variance = n > 1 ? clean.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (n - 1) : 0;
  const std = Math.sqrt(variance);

  const quantile = (p: number) => {
    const pos = (n - 1) * p;
    const base = Math.floor(pos);
    const rest = pos - base;
    if (clean[base + 1] !== undefined) {
      return clean[base] + rest * (clean[base + 1] - clean[base]);
    }
    return clean[base];
  };

  const q1 = quantile(0.25);
  const median = quantile(0.5);
  const q3 = quantile(0.75);

  return {
    n,
    mean,
    median,
    std,
    variance,
    min: clean[0],
    max: clean[n - 1],
    q1,
    q3,
    iqr: q3 - q1,
  };
}

export interface RegressionResult {
  n: number;
  slope: number;
  intercept: number;
  r: number;
  rSquared: number;
}

export function computeOLS(points: Array<{ x: number; y: number }>): RegressionResult | null {
  const clean = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const n = clean.length;
  if (n < 2) return null;

  const meanX = clean.reduce((acc, p) => acc + p.x, 0) / n;
  const meanY = clean.reduce((acc, p) => acc + p.y, 0) / n;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const p of clean) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  if (sxx === 0 || syy === 0) return null;

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const r = sxy / Math.sqrt(sxx * syy);

  return {
    n,
    slope,
    intercept,
    r,
    rSquared: r * r,
  };
}

export function movingAverage(values: number[], windowSize: number): Array<number | null> {
  const w = Math.max(1, Math.floor(windowSize));
  return values.map((_, idx) => {
    if (idx < w - 1) return null;
    let sum = 0;
    for (let i = idx - w + 1; i <= idx; i++) {
      sum += values[i];
    }
    return Number((sum / w).toFixed(2));
  });
}

export function exportToCsv<T extends object>(filename: string, rows: T[]): void {
  if (rows.length === 0) return;
  const columns = Object.keys(rows[0] as Record<string, unknown>);
  const escape = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = columns.map(escape).join(',');
  const lines = rows.map((row) =>
    columns.map((c) => escape((row as Record<string, unknown>)[c])).join(',')
  );
  const csv = [header, ...lines].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToJson(filename: string, payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
