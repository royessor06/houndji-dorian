import React, { useEffect, useState } from 'react';
import Papa from 'papaparse';
import { Pencil, Plus, Upload, X } from 'lucide-react';
import { ConfirmDeleteButton } from '../../components/ConfirmDeleteButton';
import { DatasetChart } from '../../components/DatasetChart';
import { useSiteData } from '../../context/SiteDataContext';
import { datasetSchema } from '../../lib/validation';
import { deleteDataset, fetchAllDatasetsAdmin, saveDataset } from '../../services/firestoreService';
import { ChartType, DatasetConfig, DatasetRow, DatasetSourceType } from '../../types/models';

const EMPTY_DS = {
  title: '',
  description: '',
  sourceLabel: '',
  sourceType: 'static' as DatasetSourceType,
  chartType: 'bar' as ChartType,
  xKey: '',
  yKeysText: '',
  xLabel: '',
  yLabel: '',
  endpointUrl: '',
  refreshSeconds: 0,
  visibility: 'public' as 'public' | 'private',
  columns: [] as string[],
  rows: [] as DatasetRow[],
};

export function AdminDatasetsPage() {
  const { refreshSiteData } = useSiteData();
  const [datasets, setDatasets] = useState<DatasetConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_DS);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setDatasets(await fetchAllDatasetsAdmin());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Fichier trop volumineux (max. 5 Mo).');
      return;
    }

    const ingest = (raw: Array<Record<string, unknown>>) => {
      const rows: DatasetRow[] = raw.slice(0, 250).map((r) => {
        const clean: DatasetRow = {};
        Object.entries(r).forEach(([k, v]) => {
          if (typeof v === 'number' || typeof v === 'boolean' || v === null) {
            clean[k] = v;
          } else {
            const s = String(v ?? '').trim();
            const n = Number(s.replace(',', '.'));
            clean[k] = s !== '' && Number.isFinite(n) ? n : s;
          }
        });
        return clean;
      });
      if (rows.length === 0) {
        setError('Fichier vide.');
        return;
      }
      const cols = Object.keys(rows[0]).slice(0, 20);
      const numericCols = cols.filter((c) => rows.some((r) => typeof r[c] === 'number'));
      if (cols.length < 2 || numericCols.length === 0) {
        setError('Minimum 2 colonnes requises dont 1 numérique.');
        return;
      }
      const defaultX = cols.find((c) => !numericCols.includes(c)) || cols[0];
      const defaultYs = numericCols.filter((c) => c !== defaultX).slice(0, 3);
      setForm((prev) => ({
        ...prev,
        title: prev.title || file.name.replace(/\.(csv|json)$/i, ''),
        sourceLabel: prev.sourceLabel || file.name,
        columns: cols,
        rows,
        xKey: defaultX,
        yKeysText: (defaultYs.length ? defaultYs : [numericCols[0]]).join(', '),
      }));
    };

    const ext = file.name.split('.').pop()?.toLowerCase();
    try {
      if (ext === 'csv') {
        Papa.parse<Record<string, unknown>>(file, {
          header: true,
          skipEmptyLines: true,
          complete: (res) => ingest(res.data),
          error: () => setError('Erreur de lecture CSV.'),
        });
      } else if (ext === 'json') {
        const parsed = JSON.parse(await file.text());
        if (!Array.isArray(parsed)) {
          setError('Le JSON doit être un tableau d’objets.');
          return;
        }
        ingest(parsed);
      } else {
        setError('Seuls les fichiers CSV et JSON sont acceptés.');
      }
    } catch {
      setError('Impossible de lire ce fichier.');
    }
  };

  const openEdit = (d: DatasetConfig) => {
    setEditingId(d.id);
    setForm({
      title: d.title,
      description: d.description,
      sourceLabel: d.sourceLabel,
      sourceType: d.sourceType,
      chartType: d.chartType,
      xKey: d.xKey,
      yKeysText: d.yKeys.join(', '),
      xLabel: d.xLabel || '',
      yLabel: d.yLabel || '',
      endpointUrl: d.endpointUrl || '',
      refreshSeconds: d.refreshSeconds || 0,
      visibility: d.visibility,
      columns: d.columns || [],
      rows: d.rows || [],
    });
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const yKeys = form.yKeysText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);

    const parsed = datasetSchema.safeParse({
      title: form.title,
      description: form.description,
      sourceLabel: form.sourceLabel,
      sourceType: form.sourceType,
      chartType: form.chartType,
      xKey: form.xKey,
      yKeys,
      xLabel: form.xLabel,
      yLabel: form.yLabel,
      endpointUrl: form.endpointUrl,
      refreshSeconds: Number(form.refreshSeconds) || 0,
      visibility: form.visibility,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Configuration invalide.');
      return;
    }

    setSaving(true);
    try {
      await saveDataset(
        {
          ...parsed.data,
          columns: form.columns,
          rows: form.rows,
          rowCount: form.rows.length,
          lastDataUpdate: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
        editingId || undefined
      );
      setShowForm(false);
      await Promise.all([load(), refreshSiteData()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteDataset(id);
    await Promise.all([load(), refreshSiteData()]);
  };

  const previewConfig: DatasetConfig | null =
    form.rows.length > 0 && form.xKey && form.yKeysText.trim()
      ? {
          id: 'preview',
          title: form.title || 'Aperçu',
          description: form.description,
          sourceLabel: form.sourceLabel,
          sourceType: form.sourceType,
          chartType: form.chartType,
          xKey: form.xKey,
          yKeys: form.yKeysText.split(',').map((s) => s.trim()).filter(Boolean),
          xLabel: form.xLabel,
          yLabel: form.yLabel,
          endpointUrl: form.endpointUrl,
          refreshSeconds: form.refreshSeconds,
          visibility: form.visibility,
          columns: form.columns,
          rows: form.rows,
          rowCount: form.rows.length,
          lastDataUpdate: '',
          ownerUid: '',
        }
      : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Gestion du Data Lab</h1>
          <p className="text-sm text-slate-500 mt-1">
            Importez des fichiers CSV/JSON validés ou connectez une source JSON publique actualisée périodiquement.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_DS);
            setError(null);
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
          Nouveau jeu de données
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold">
              {editingId ? 'Modifier le jeu de données' : 'Importer et configurer'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="p-1 text-slate-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-[#0284C7] dark:border-[#38BDF8] text-sm font-medium text-[#0284C7] dark:text-[#38BDF8] cursor-pointer">
              <Upload className="w-4 h-4" />
              Importer un fichier CSV ou JSON
              <input type="file" accept=".csv,.json" onChange={handleFileImport} className="hidden" />
            </label>
            <span className="text-xs font-mono text-slate-500">
              {form.rows.length > 0 ? `${form.rows.length} ligne(s) validée(s)` : 'Aucune donnée importée'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="text-xs font-medium">Titre *</span>
              <input type="text" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Description de la source *</span>
              <input type="text" required value={form.sourceLabel} onChange={(e) => setForm((p) => ({ ...p, sourceLabel: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium">Notes méthodologiques</span>
            <textarea rows={2} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="space-y-1">
              <span className="text-xs font-medium">Type de source</span>
              <select value={form.sourceType} onChange={(e) => setForm((p) => ({ ...p, sourceType: e.target.value as DatasetSourceType }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]">
                <option value="static">Jeu statique</option>
                <option value="demonstration">Démonstration simulée</option>
                <option value="periodic">Actualisation périodique</option>
                <option value="realtime">Temps réel connecté</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Type de graphique</span>
              <select value={form.chartType} onChange={(e) => setForm((p) => ({ ...p, chartType: e.target.value as ChartType }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]">
                <option value="bar">Barres</option>
                <option value="line">Courbe</option>
                <option value="area">Aire</option>
                <option value="scatter">Nuage de points</option>
                <option value="composed">Combiné</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Visibilité</span>
              <select value={form.visibility} onChange={(e) => setForm((p) => ({ ...p, visibility: e.target.value as 'public' | 'private' }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]">
                <option value="public">Public</option>
                <option value="private">Privé (Admin uniquement)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="text-xs font-medium">Colonne axe X *</span>
              <input type="text" required value={form.xKey} onChange={(e) => setForm((p) => ({ ...p, xKey: e.target.value }))} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Colonnes axe Y * (virgules)</span>
              <input type="text" required value={form.yKeysText} onChange={(e) => setForm((p) => ({ ...p, yKeysText: e.target.value }))} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="space-y-1 md:col-span-2">
              <span className="text-xs font-medium">Endpoint JSON live (optionnel, HTTPS + CORS)</span>
              <input type="url" value={form.endpointUrl} onChange={(e) => setForm((p) => ({ ...p, endpointUrl: e.target.value }))} className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Rafraîchissement (sec.)</span>
              <input type="number" min={0} value={form.refreshSeconds} onChange={(e) => setForm((p) => ({ ...p, refreshSeconds: Number(e.target.value) }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
            </label>
          </div>

          {previewConfig && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 mb-3">Aperçu interactif</p>
              <DatasetChart dataset={previewConfig} height={260} />
            </div>
          )}

          {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm">Annuler</button>
            <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium disabled:opacity-50">
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] overflow-x-auto">
        {loading ? (
          <p className="p-8 text-sm text-slate-500">Chargement…</p>
        ) : datasets.length === 0 ? (
          <p className="p-8 text-sm text-slate-500">Aucun jeu de données personnalisé enregistré.</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="px-5 py-3">Jeu de données</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Lignes</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {datasets.map((d) => (
                <tr key={d.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium">{d.title}</p>
                    <p className="text-xs font-mono text-slate-500">{d.chartType} · {d.visibility}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-400">{d.sourceLabel}</td>
                  <td className="px-5 py-4 font-mono text-xs tabular-nums">{d.rowCount}</td>
                  <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                    <button type="button" onClick={() => openEdit(d)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-4 h-4" /></button>
                    <ConfirmDeleteButton
                      onConfirm={() => handleDelete(d.id)}
                      ariaLabel={`Supprimer ${d.title}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
