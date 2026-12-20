import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { normalCdf, normalPdf } from '../lib/stats';

export function HeroDistributionLab() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1.0);
  const [threshold, setThreshold] = useState(1.0);

  const data = useMemo(() => {
    const minX = -5;
    const maxX = 5;
    const steps = 80;
    const stepSize = (maxX - minX) / steps;
    const rows: Array<{ x: number; pdf: number; shaded: number | null }> = [];
    for (let i = 0; i <= steps; i++) {
      const x = Number((minX + i * stepSize).toFixed(2));
      const y = Number(normalPdf(x, mu, sigma).toFixed(4));
      rows.push({
        x,
        pdf: y,
        shaded: x <= threshold ? y : null,
      });
    }
    return rows;
  }, [mu, sigma, threshold]);

  const cdf = useMemo(() => normalCdf(threshold, mu, sigma), [threshold, mu, sigma]);
  const zScore = useMemo(() => (threshold - mu) / Math.max(sigma, 0.001), [threshold, mu, sigma]);
  const isDark = theme === 'dark';

  const strokePrimary = isDark ? '#38BDF8' : '#0284C7';
  const strokeTeal = isDark ? '#14B8A6' : '#0D9488';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.09)';
  const axisColor = isDark ? '#94A3B8' : '#475569';

  return (
    <div className="h-full flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-5 sm:p-6 scientific-grid">
      {/* Top Instrument Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.hero.demoCaption}
          </p>
          <p className="font-mono text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] mt-0.5 tabular-nums">
            X ~ N(μ = {mu.toFixed(1)}, σ = {sigma.toFixed(1)})
          </p>
        </div>
        <div className="text-right font-mono tabular-nums">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.hero.probabilityLabel}</p>
          <p className="text-xl font-semibold text-[#0284C7] dark:text-[#38BDF8]">
            {(cdf * 100).toFixed(2)}%
          </p>
        </div>
      </div>

      {/* Live Parametric Curve */}
      <div className="w-full h-[230px] sm:h-[260px] my-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="heroCdfFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeTeal} stopOpacity={isDark ? 0.35 : 0.28} />
                <stop offset="95%" stopColor={strokeTeal} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="x"
              type="number"
              domain={[-5, 5]}
              tickCount={6}
              stroke={axisColor}
              tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: axisColor }}
            />
            <YAxis
              stroke={axisColor}
              tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: axisColor }}
              tickFormatter={(v) => Number(v).toFixed(2)}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? '#0B1120' : '#FFFFFF',
                borderColor: isDark ? '#1E293B' : '#E2E8F0',
                borderRadius: '0.5rem',
                fontSize: '12px',
                fontFamily: 'JetBrains Mono, monospace',
              }}
              labelFormatter={(val) => `x = ${val}`}
              formatter={(value, name) => [
                Number(value).toFixed(4),
                name === 'pdf' ? 'Densité f(x)' : 'Aire P(X ≤ x₀)',
              ]}
            />
            <Area
              type="monotone"
              dataKey="shaded"
              stroke="none"
              fill="url(#heroCdfFill)"
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="pdf"
              stroke={strokePrimary}
              strokeWidth={2}
              fill="none"
              isAnimationActive={false}
            />
            <ReferenceLine
              x={threshold}
              stroke={strokeTeal}
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            <ReferenceLine
              x={mu}
              stroke={axisColor}
              strokeOpacity={0.45}
              strokeDasharray="2 3"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Interactive Parameter Sliders */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-slate-600 dark:text-slate-400">{t.hero.meanLabel}</span>
            <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">{mu.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={-2.5}
            max={2.5}
            step={0.1}
            value={mu}
            onChange={(e) => setMu(parseFloat(e.target.value))}
            className="w-full accent-[#0284C7] dark:accent-[#38BDF8] cursor-pointer"
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-slate-600 dark:text-slate-400">{t.hero.stdLabel}</span>
            <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">{sigma.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={2.2}
            step={0.1}
            value={sigma}
            onChange={(e) => setSigma(parseFloat(e.target.value))}
            className="w-full accent-[#0284C7] dark:accent-[#38BDF8] cursor-pointer"
          />
        </label>

        <label className="block space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="text-slate-600 dark:text-slate-400">{t.hero.thresholdLabel}</span>
            <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">{threshold.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={-4.0}
            max={4.0}
            step={0.1}
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            className="w-full accent-[#0D9488] dark:accent-[#14B8A6] cursor-pointer"
          />
        </label>
      </div>

      {/* Numeric Readout Line */}
      <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
        <span>z = {zScore >= 0 ? '+' : ''}{zScore.toFixed(2)}</span>
        <span>f(x₀) = {normalPdf(threshold, mu, sigma).toFixed(4)}</span>
        <span>1 − F(x₀) = {((1 - cdf) * 100).toFixed(2)}%</span>
      </div>
    </div>
  );
}
