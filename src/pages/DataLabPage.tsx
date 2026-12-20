import React, { useEffect, useMemo, useState } from 'react';
import Papa from 'papaparse';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, RefreshCw, Upload } from 'lucide-react';
import { DatasetChart } from '../components/DatasetChart';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { useTheme } from '../context/ThemeContext';
import {
  DEMO_COMPARATIVE,
  DEMO_DEMOGRAPHICS,
  DEMO_TIME_SERIES,
  generateCorrelationDemo,
} from '../data/demoDatasets';
import {
  boxMuller,
  computeDescriptive,
  computeOLS,
  exportToCsv,
  exportToJson,
  movingAverage,
  mulberry32,
  normalPdf,
} from '../lib/stats';
import { DatasetConfig, DatasetRow } from '../types/models';

type LabTab = 'distribution' | 'correlation' | 'timeseries' | 'demography' | 'comparative' | 'custom';

export function DataLabPage() {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const { datasets, settings } = useSiteData();
  const isDark = theme === 'dark';

  const [tab, setTab] = useState<LabTab>('distribution');

  // Distribution state
  const [distMu, setDistMu] = useState(0);
  const [distSigma, setDistSigma] = useState(1.0);
  const [distSampleN, setDistSampleN] = useState(250);
  const [distSeed, setDistSeed] = useState(42);

  // Correlation state
  const [targetRho, setTargetRho] = useState(0.72);
  const [corrN, setCorrN] = useState(60);

  // Time series state
  const [maWindow, setMaWindow] = useState(3);

  // Local CSV/JSON explorer state
  const [localError, setLocalError] = useState<string | null>(null);
  const [localDataset, setLocalDataset] = useState<DatasetConfig | null>(null);
  const [remoteTimestamps, setRemoteTimestamps] = useState<Record<string, string>>({});
  const [remoteRowsMap, setRemoteRowsMap] = useState<Record<string, DatasetRow[]>>({});
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  const primary = isDark ? '#38BDF8' : '#0284C7';
  const secondary = isDark ? '#14B8A6' : '#0D9488';
  const muted = isDark ? '#94A3B8' : '#475569';
  const grid = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.09)';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0B1120' : '#FFFFFF',
    borderColor: isDark ? '#1E293B' : '#E2E8F0',
    borderRadius: '0.5rem',
    fontSize: '12px',
    fontFamily: 'JetBrains Mono, monospace',
  };

  // Simulated histogram + theoretical curve
  const { histogramData, sampleStats } = useMemo(() => {
    const rand = mulberry32(distSeed);
    const values: number[] = [];
    for (let i = 0; i < distSampleN; i++) {
      values.push(distMu + distSigma * boxMuller(rand));
    }
    const minX = distMu - 4 * distSigma;
    const maxX = distMu + 4 * distSigma;
    const bins = 18;
    const width = (maxX - minX) / bins;
    const counts = Array.from({ length: bins }, () => 0);
    values.forEach((v) => {
      const idx = Math.floor((v - minX) / width);
      if (idx >= 0 && idx < bins) counts[idx]++;
    });
    const rows = counts.map((count, i) => {
      const center = minX + (i + 0.5) * width;
      const empiricalDensity = count / (distSampleN * width);
      return {
        x: Number(center.toFixed(2)),
        empirique: Number(empiricalDensity.toFixed(4)),
        theorique: Number(normalPdf(center, distMu, distSigma).toFixed(4)),
        effectif: count,
      };
    });
    return { histogramData: rows, sampleStats: computeDescriptive(values) };
  }, [distMu, distSigma, distSampleN, distSeed]);

  // Correlation points + OLS line
  const { scatterPoints, ols, linePoints } = useMemo(() => {
    const pts = generateCorrelationDemo(targetRho, corrN, 2026);
    const reg = computeOLS(pts);
    if (!reg) return { scatterPoints: pts, ols: null, linePoints: [] };
    const xs = pts.map((p) => p.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const lp = [
      { x: minX, y: Number((reg.intercept + reg.slope * minX).toFixed(2)) },
      { x: maxX, y: Number((reg.intercept + reg.slope * maxX).toFixed(2)) },
    ];
    return { scatterPoints: pts, ols: reg, linePoints: lp };
  }, [targetRho, corrN]);

  // Time series with moving average
  const timeSeriesWithMA = useMemo(() => {
    const ma = movingAverage(
      DEMO_TIME_SERIES.map((d) => d.indice),
      maWindow
    );
    return DEMO_TIME_SERIES.map((d, i) => ({
      ...d,
      moyenneMobile: ma[i],
    }));
  }, [maWindow]);

  // Real fetch for any connected public endpoint dataset
  const handleRefreshRemote = async (ds: DatasetConfig) => {
    if (!ds.endpointUrl) return;
    setRefreshingId(ds.id);
    try {
      const res = await fetch(ds.endpointUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const arr = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
      if (arr.length > 0 && typeof arr[0] === 'object') {
        setRemoteRowsMap((prev) => ({ ...prev, [ds.id]: arr.slice(0, 250) }));
        setRemoteTimestamps((prev) => ({
          ...prev,
          [ds.id]: new Date().toLocaleTimeString('fr-FR'),
        }));
      }
    } catch {
      setRemoteTimestamps((prev) => ({
        ...prev,
        [ds.id]: 'Échec de récupération (vérifiez CORS / URL)',
      }));
    } finally {
      setRefreshingId(null);
    }
  };

  useEffect(() => {
    const timers: number[] = [];
    datasets.forEach((ds) => {
      if ((ds.sourceType === 'periodic' || ds.sourceType === 'realtime') && ds.endpointUrl && ds.refreshSeconds >= 10) {
        const id = window.setInterval(() => {
          void handleRefreshRemote(ds);
        }, ds.refreshSeconds * 1000);
        timers.push(id);
      }
    });
    return () => {
      timers.forEach((id) => window.clearInterval(id));
    };
  }, [datasets]);

  // Local CSV/JSON file validation & quick exploration (zero server mutation)
  const handleLocalFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setLocalError('Fichier trop volumineux (limite 5 Mo).');
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    const parseRows = (rawRows: Array<Record<string, unknown>>) => {
      const cleanRows: DatasetRow[] = rawRows.slice(0, 250).map((row) => {
        const out: DatasetRow = {};
        Object.entries(row).forEach(([k, v]) => {
          if (typeof v === 'number' || typeof v === 'boolean' || v === null) {
            out[k] = v;
          } else {
            const str = String(v ?? '').trim();
            const asNum = Number(str.replace(',', '.'));
            out[k] = str !== '' && Number.isFinite(asNum) ? asNum : str;
          }
        });
        return out;
      });
      if (cleanRows.length === 0) {
        setLocalError('Aucune ligne valide trouvée dans le fichier.');
        return;
      }
      const cols = Object.keys(cleanRows[0]);
      const numericCols = cols.filter((c) => cleanRows.some((r) => typeof r[c] === 'number'));
      if (cols.length < 2 || numericCols.length === 0) {
        setLocalError('Le fichier doit contenir au moins 2 colonnes dont 1 colonne numérique.');
        return;
      }
      const xKey = cols.find((c) => !numericCols.includes(c)) || cols[0];
      const yKeys = numericCols.filter((c) => c !== xKey).slice(0, 4);
      setLocalDataset({
        id: 'local-preview',
        title: file.name,
        description: 'Exploration locale dans le navigateur (non enregistrée dans la base de données).',
        sourceLabel: `Import local : ${file.name}`,
        sourceType: 'static',
        chartType: 'bar',
        xKey,
        yKeys: yKeys.length > 0 ? yKeys : [numericCols[0]],
        xLabel: xKey,
        yLabel: '',
        endpointUrl: '',
        refreshSeconds: 0,
        visibility: 'public',
        columns: cols,
        rows: cleanRows,
        rowCount: cleanRows.length,
        lastDataUpdate: new Date().toLocaleString('fr-FR'),
        ownerUid: '',
      });
    };

    try {
      if (ext === 'csv') {
        Papa.parse<Record<string, unknown>>(file, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => parseRows(results.data),
          error: () => setLocalError('Impossible d’analyser ce fichier CSV.'),
        });
      } else if (ext === 'json') {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) {
          setLocalError('Le fichier JSON doit contenir un tableau d’objets.');
          return;
        }
        parseRows(parsed);
      } else {
        setLocalError('Formats acceptés : CSV ou JSON uniquement.');
      }
    } catch {
      setLocalError('Format de fichier invalide.');
    }
  };

  const tabs: Array<{ id: LabTab; label: string }> = [
    { id: 'distribution', label: 'Distributions' },
    { id: 'correlation', label: 'Corrélation & OLS' },
    { id: 'timeseries', label: 'Séries temporelles' },
    { id: 'demography', label: 'Démographie' },
    { id: 'comparative', label: 'Apurement qualité' },
    { id: 'custom', label: `Jeux publiés (${datasets.length}) & Import` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20 space-y-10">
      <SeoHead
        title={`${t.sections.dataLabTitle} — ${settings.siteName}`}
        description={t.sections.dataLabSubtitle}
      />

      <header className="max-w-3xl space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {t.sections.dataLabTitle}
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          {t.sections.dataLabSubtitle}
        </p>
        <p className="text-xs font-mono text-[#0D9488] dark:text-[#14B8A6]">
          Intégrité des données : les 5 modules intégrés utilisent des jeux de démonstration simulés clairement identifiés.
        </p>
      </header>

      {/* Segmented Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              tab === item.id
                ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#080D19]'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Statistical Distributions */}
      {tab === 'distribution' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-[#0D9488] dark:text-[#14B8A6]">
                {t.dataSourceLabels.demonstration} · Générateur Box-Muller déterministe
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                Histogramme empirique vs densité théorique normale
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDistSeed((s) => s + 17)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Nouvel échantillon
              </button>
              <button
                type="button"
                onClick={() => exportToCsv('distribution_demo.csv', histogramData)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                CSV
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4 border-y border-slate-200/80 dark:border-slate-800/80">
            <label className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-500">Moyenne (μ)</span>
                <span>{distMu.toFixed(1)}</span>
              </div>
              <input type="range" min={-5} max={5} step={0.5} value={distMu} onChange={(e) => setDistMu(Number(e.target.value))} className="w-full accent-[#0284C7] dark:accent-[#38BDF8]" />
            </label>
            <label className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-500">Écart-type (σ)</span>
                <span>{distSigma.toFixed(1)}</span>
              </div>
              <input type="range" min={0.5} max={3} step={0.1} value={distSigma} onChange={(e) => setDistSigma(Number(e.target.value))} className="w-full accent-[#0284C7] dark:accent-[#38BDF8]" />
            </label>
            <label className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-500">Taille échantillon (n)</span>
                <span>{distSampleN}</span>
              </div>
              <input type="range" min={50} max={1000} step={50} value={distSampleN} onChange={(e) => setDistSampleN(Number(e.target.value))} className="w-full accent-[#0D9488] dark:accent-[#14B8A6]" />
            </label>
          </div>

          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={histogramData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid stroke={grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="x" stroke={muted} tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: muted }} />
                <YAxis stroke={muted} tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: muted }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="empirique" name="Densité empirique" fill={primary} fillOpacity={0.65} radius={[3, 3, 0, 0]} />
                <Line type="monotone" dataKey="theorique" name="Densité théorique N(μ, σ)" stroke={secondary} strokeWidth={2.5} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {sampleStats && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 font-mono text-xs tabular-nums">
              <div><p className="text-slate-500">Moyenne emp.</p><p className="text-base font-semibold mt-0.5">{sampleStats.mean.toFixed(3)}</p></div>
              <div><p className="text-slate-500">Médiane</p><p className="text-base font-semibold mt-0.5">{sampleStats.median.toFixed(3)}</p></div>
              <div><p className="text-slate-500">Écart-type emp.</p><p className="text-base font-semibold mt-0.5">{sampleStats.std.toFixed(3)}</p></div>
              <div><p className="text-slate-500">Étendue [min ; max]</p><p className="text-sm font-semibold mt-1">{sampleStats.min.toFixed(1)} ; {sampleStats.max.toFixed(1)}</p></div>
              <div><p className="text-slate-500">IQR (Q3 − Q1)</p><p className="text-base font-semibold mt-0.5">{sampleStats.iqr.toFixed(3)}</p></div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: Correlation & OLS */}
      {tab === 'correlation' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-[#0D9488] dark:text-[#14B8A6]">
                {t.dataSourceLabels.demonstration} · Estimation par les moindres carrés ordinaires (MCO)
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                Analyse de corrélation et régression linéaire
              </h2>
            </div>
            <button
              type="button"
              onClick={() => exportToJson('correlation_demo.json', { ols, points: scatterPoints })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" />
              JSON
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4 border-y border-slate-200/80 dark:border-slate-800/80">
            <label className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-500">Corrélation cible (ρ)</span>
                <span>{targetRho.toFixed(2)}</span>
              </div>
              <input type="range" min={-0.95} max={0.95} step={0.05} value={targetRho} onChange={(e) => setTargetRho(Number(e.target.value))} className="w-full accent-[#0284C7] dark:accent-[#38BDF8]" />
            </label>
            <label className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-500">Observations (n)</span>
                <span>{corrN}</span>
              </div>
              <input type="range" min={20} max={150} step={10} value={corrN} onChange={(e) => setCorrN(Number(e.target.value))} className="w-full accent-[#0D9488] dark:accent-[#14B8A6]" />
            </label>
          </div>

          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid stroke={grid} strokeDasharray="3 3" />
                <XAxis type="number" dataKey="x" name="Variable X" stroke={muted} tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: muted }} />
                <YAxis type="number" dataKey="y" name="Variable Y" stroke={muted} tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: muted }} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ strokeDasharray: '3 3' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Scatter name="Observations (démo)" data={scatterPoints} fill={primary} />
                <Scatter name="Droite MCO (ŷ = a + bx)" data={linePoints} fill={secondary} line={{ stroke: secondary, strokeWidth: 2 }} shape={() => <g />} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {ols && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 font-mono text-xs tabular-nums">
              <div><p className="text-slate-500">Pearson (r)</p><p className="text-base font-semibold mt-0.5 text-[#0284C7] dark:text-[#38BDF8]">{ols.r.toFixed(3)}</p></div>
              <div><p className="text-slate-500">Détermination (R²)</p><p className="text-base font-semibold mt-0.5">{(ols.rSquared * 100).toFixed(1)}%</p></div>
              <div><p className="text-slate-500">Pente (b)</p><p className="text-base font-semibold mt-0.5">{ols.slope.toFixed(3)}</p></div>
              <div><p className="text-slate-500">Ordonnée (a)</p><p className="text-base font-semibold mt-0.5">{ols.intercept.toFixed(2)}</p></div>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: Time Series */}
      {tab === 'timeseries' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-[#0D9488] dark:text-[#14B8A6]">
                {t.dataSourceLabels.demonstration} · Base 100 au T1 2022 (données illustratives)
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                Exploration de série temporelle et moyenne mobile
              </h2>
            </div>
            <button
              type="button"
              onClick={() => exportToCsv('serie_temporelle_demo.csv', timeSeriesWithMA)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          </div>

          <div className="max-w-sm py-3">
            <label className="space-y-1.5 block">
              <div className="flex justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-500">Fenêtre de moyenne mobile</span>
                <span>{maWindow} trimestres</span>
              </div>
              <input type="range" min={2} max={6} step={1} value={maWindow} onChange={(e) => setMaWindow(Number(e.target.value))} className="w-full accent-[#0D9488] dark:accent-[#14B8A6]" />
            </label>
          </div>

          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesWithMA} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid stroke={grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="periode" stroke={muted} tick={{ fontSize: 11, fill: muted }} />
                <YAxis domain={['auto', 'auto']} stroke={muted} tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: muted }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="indice" name="Série observée (démo)" stroke={primary} strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="moyenneMobile" name={`Moyenne mobile (${maWindow}T)`} stroke={secondary} strokeWidth={2.5} dot={false} connectNulls />
                <Line type="monotone" dataKey="reference" name="Tendance de référence" stroke={muted} strokeDasharray="5 5" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* TAB 4: Demographic Pyramid */}
      {tab === 'demography' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-[#0D9488] dark:text-[#14B8A6]">
                {t.dataSourceLabels.demonstration} · Répartition illustrative en % (structure fictive)
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                Pyramide des âges (modèle démographique)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => exportToCsv('pyramide_demo.csv', DEMO_DEMOGRAPHICS)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          </div>

          <div className="h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...DEMO_DEMOGRAPHICS].reverse()}
                layout="vertical"
                margin={{ top: 10, right: 24, left: 20, bottom: 8 }}
                stackOffset="sign"
              >
                <CartesianGrid stroke={grid} strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[-16, 16]}
                  tickFormatter={(v) => `${Math.abs(v)}%`}
                  stroke={muted}
                  tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: muted }}
                />
                <YAxis type="category" dataKey="tranche" stroke={muted} tick={{ fontSize: 11, fill: muted }} width={70} />
                <ReferenceLine x={0} stroke={muted} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value, name) => [`${Math.abs(Number(value)).toFixed(1)}%`, name]}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="hommes" name="Hommes (démo)" stackId="a" fill={primary} radius={[4, 0, 0, 4]} />
                <Bar dataKey="femmes" name="Femmes (démo)" stackId="a" fill={secondary} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* TAB 5: Comparative Data Cleaning */}
      {tab === 'comparative' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-[#0D9488] dark:text-[#14B8A6]">
                {t.dataSourceLabels.demonstration} · Illustration d’un protocole d’apurement avant/après
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">
                Comparaison par strate : taux de cohérence (%)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => exportToCsv('apurement_demo.csv', DEMO_COMPARATIVE)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          </div>

          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMO_COMPARATIVE} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid stroke={grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="strate" stroke={muted} tick={{ fontSize: 11, fill: muted }} />
                <YAxis domain={[60, 100]} stroke={muted} tick={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fill: muted }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="brut" name="Base brute (%)" fill={muted} radius={[4, 4, 0, 0]} />
                <Bar dataKey="apure" name="Après apurement (%)" fill={primary} radius={[4, 4, 0, 0]} />
                <Bar dataKey="completude" name="Complétude (%)" fill={secondary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* TAB 6: Published Firestore Datasets & Local CSV/JSON Explorer */}
      {tab === 'custom' && (
        <div className="space-y-8">
          {/* Quick Local CSV/JSON Explorer */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold">
                  Explorateur local CSV / JSON
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Chargez un fichier CSV ou JSON pour le valider et le visualiser instantanément dans votre navigateur.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity shrink-0">
                <Upload className="w-4 h-4" />
                Importer CSV / JSON
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={handleLocalFile}
                  className="hidden"
                />
              </label>
            </div>

            {localError && (
              <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
                {localError}
              </p>
            )}

            {localDataset && (
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono text-slate-500">
                      {localDataset.sourceLabel} · {localDataset.rowCount} lignes validées
                    </p>
                    <h3 className="font-display text-lg font-semibold mt-0.5">{localDataset.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={localDataset.chartType}
                      onChange={(e) =>
                        setLocalDataset((prev) =>
                          prev ? { ...prev, chartType: e.target.value as DatasetConfig['chartType'] } : null
                        )
                      }
                      className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#080D19]"
                    >
                      <option value="bar">Histogramme / Barres</option>
                      <option value="line">Courbe</option>
                      <option value="area">Aire</option>
                      <option value="scatter">Nuage de points</option>
                      <option value="composed">Combiné</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => exportToCsv(`${localDataset.title}.csv`, localDataset.rows)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>
                  </div>
                </div>
                <DatasetChart dataset={localDataset} height={320} />
              </div>
            )}
          </section>

          {/* Published Firestore Datasets */}
          <section className="space-y-6">
            <h2 className="font-display text-2xl font-semibold">
              Jeux de données publiés ({datasets.length})
            </h2>
            {datasets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-600 dark:text-slate-400">
                Aucun jeu de données personnalisé n’a encore été publié.
              </div>
            ) : (
              <div className="space-y-6">
                {datasets.map((ds) => {
                  const activeRows = remoteRowsMap[ds.id] || ds.rows;
                  const lastTs = remoteTimestamps[ds.id] || ds.lastDataUpdate;
                  return (
                    <div
                      key={ds.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-mono text-[#0D9488] dark:text-[#14B8A6]">
                            {t.dataSourceLabels[ds.sourceType]} · {ds.sourceLabel}
                            {lastTs ? ` · Màj : ${lastTs}` : ''}
                          </p>
                          <h3 className="mt-1 font-display text-xl font-semibold">{ds.title}</h3>
                          {ds.description && (
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                              {ds.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {ds.endpointUrl && (
                            <button
                              type="button"
                              onClick={() => void handleRefreshRemote(ds)}
                              disabled={refreshingId === ds.id}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${refreshingId === ds.id ? 'animate-spin' : ''}`} />
                              Actualiser
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => exportToCsv(`${ds.title}.csv`, activeRows)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                          >
                            <Download className="w-3.5 h-3.5" />
                            CSV
                          </button>
                        </div>
                      </div>
                      <DatasetChart dataset={{ ...ds, rows: activeRows }} height={320} />
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
