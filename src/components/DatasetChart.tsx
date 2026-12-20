import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';
import { DatasetConfig } from '../types/models';

const SERIES_DARK = ['#38BDF8', '#14B8A6', '#A78BFA', '#F59E0B', '#FB7185', '#60A5FA'];
const SERIES_LIGHT = ['#0284C7', '#0D9488', '#7C3AED', '#D97706', '#E11D48', '#2563EB'];

interface DatasetChartProps {
  dataset: DatasetConfig;
  height?: number;
}

export function DatasetChart({ dataset, height = 320 }: DatasetChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const palette = isDark ? SERIES_DARK : SERIES_LIGHT;
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.09)';
  const axisColor = isDark ? '#94A3B8' : '#475569';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0B1120' : '#FFFFFF',
    borderColor: isDark ? '#1E293B' : '#E2E8F0',
    borderRadius: '0.5rem',
    fontSize: '12px',
    fontFamily: 'JetBrains Mono, monospace',
  };

  const rows = dataset.rows || [];
  if (rows.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-700 py-14 text-sm text-slate-500">
        Aucune donnée disponible dans ce jeu.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        {dataset.chartType === 'bar' ? (
          <BarChart data={rows} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey={dataset.xKey} stroke={axisColor} tick={{ fontSize: 11, fill: axisColor }} />
            <YAxis stroke={axisColor} tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: axisColor }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            {dataset.yKeys.map((key, idx) => (
              <Bar key={key} dataKey={key} fill={palette[idx % palette.length]} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        ) : dataset.chartType === 'area' ? (
          <AreaChart data={rows} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey={dataset.xKey} stroke={axisColor} tick={{ fontSize: 11, fill: axisColor }} />
            <YAxis stroke={axisColor} tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: axisColor }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            {dataset.yKeys.map((key, idx) => (
              <Area
                key={key}
                type="monotone"
                dataKey={key}
                stroke={palette[idx % palette.length]}
                fill={palette[idx % palette.length]}
                fillOpacity={0.18}
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        ) : dataset.chartType === 'scatter' ? (
          <ScatterChart margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
            <XAxis
              type="number"
              dataKey={dataset.xKey}
              name={dataset.xLabel || dataset.xKey}
              stroke={axisColor}
              tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: axisColor }}
            />
            <YAxis
              type="number"
              dataKey={dataset.yKeys[0]}
              name={dataset.yLabel || dataset.yKeys[0]}
              stroke={axisColor}
              tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: axisColor }}
            />
            <Tooltip contentStyle={tooltipStyle} cursor={{ strokeDasharray: '3 3' }} />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Scatter name={`${dataset.xKey} vs ${dataset.yKeys[0]}`} data={rows} fill={palette[0]} />
          </ScatterChart>
        ) : dataset.chartType === 'composed' ? (
          <ComposedChart data={rows} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey={dataset.xKey} stroke={axisColor} tick={{ fontSize: 11, fill: axisColor }} />
            <YAxis stroke={axisColor} tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: axisColor }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            {dataset.yKeys.map((key, idx) =>
              idx === 0 ? (
                <Bar key={key} dataKey={key} fill={palette[0]} radius={[4, 4, 0, 0]} />
              ) : (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={palette[idx % palette.length]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              )
            )}
          </ComposedChart>
        ) : (
          <LineChart data={rows} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey={dataset.xKey} stroke={axisColor} tick={{ fontSize: 11, fill: axisColor }} />
            <YAxis stroke={axisColor} tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: axisColor }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            {dataset.yKeys.map((key, idx) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={palette[idx % palette.length]}
                strokeWidth={2}
                dot={{ r: 2.5 }}
                activeDot={{ r: 5 }}
              />
            ))}
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
