import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Upload, X } from 'lucide-react';
import { ConfirmDeleteButton } from '../../components/ConfirmDeleteButton';
import { useSiteData } from '../../context/SiteDataContext';
import { projectSchema, slugify } from '../../lib/validation';
import {
  deleteProject,
  fetchAllDatasetsAdmin,
  fetchAllProjectsAdmin,
  saveProject,
  uploadMediaFile,
} from '../../services/firestoreService';
import { DatasetConfig, PROJECT_CATEGORIES, ProjectItem } from '../../types/models';

const EMPTY_FORM = {
  slug: '',
  title: '',
  shortDescription: '',
  category: PROJECT_CATEGORIES[0] as string,
  technologiesText: '',
  coverImageUrl: '',
  publicationDate: '',
  status: 'draft' as 'draft' | 'published',
  featured: false,
  order: 0,
  overview: '',
  context: '',
  objectives: '',
  methodology: '',
  dataAnalysis: '',
  results: '',
  keyInsights: '',
  conclusion: '',
  externalUrl: '',
  reportPdfUrl: '',
  galleryText: '',
  datasetId: '',
};

export function AdminProjectsPage() {
  const { refreshSiteData } = useSiteData();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [datasets, setDatasets] = useState<DatasetConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [pList, dList] = await Promise.all([fetchAllProjectsAdmin(), fetchAllDatasetsAdmin()]);
      setProjects(pList);
      setDatasets(dList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: projects.length + 1 });
    setError(null);
    setShowForm(true);
  };

  const openEdit = (p: ProjectItem) => {
    setEditingId(p.id);
    setForm({
      slug: p.slug,
      title: p.title,
      shortDescription: p.shortDescription,
      category: p.category,
      technologiesText: (p.technologies || []).join(', '),
      coverImageUrl: p.coverImageUrl || '',
      publicationDate: p.publicationDate || '',
      status: p.status,
      featured: p.featured,
      order: p.order,
      overview: p.overview || '',
      context: p.context || '',
      objectives: p.objectives || '',
      methodology: p.methodology || '',
      dataAnalysis: p.dataAnalysis || '',
      results: p.results || '',
      keyInsights: p.keyInsights || '',
      conclusion: p.conclusion || '',
      externalUrl: p.externalUrl || '',
      reportPdfUrl: p.reportPdfUrl || '',
      galleryText: (p.galleryUrls || []).join('\n'),
      datasetId: p.datasetId || '',
    });
    setError(null);
    setShowForm(true);
  };

  const handleUpload = async (file: File, target: 'cover' | 'pdf') => {
    setUploading(true);
    setError(null);
    try {
      const asset = await uploadMediaFile(file, target === 'pdf' ? 'documents' : 'projets', form.title);
      if (target === 'cover') {
        setForm((prev) => ({ ...prev, coverImageUrl: asset.url }));
      } else {
        setForm((prev) => ({ ...prev, reportPdfUrl: asset.url }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du téléversement.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const technologies = form.technologiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);
    const galleryUrls = form.galleryText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);

    const payload = {
      slug: form.slug || slugify(form.title),
      title: form.title,
      shortDescription: form.shortDescription,
      category: form.category,
      technologies,
      coverImageUrl: form.coverImageUrl,
      publicationDate: form.publicationDate,
      status: form.status,
      featured: form.featured,
      order: Number(form.order) || 0,
      overview: form.overview,
      context: form.context,
      objectives: form.objectives,
      methodology: form.methodology,
      dataAnalysis: form.dataAnalysis,
      results: form.results,
      keyInsights: form.keyInsights,
      conclusion: form.conclusion,
      externalUrl: form.externalUrl,
      reportPdfUrl: form.reportPdfUrl,
      galleryUrls,
      datasetId: form.datasetId,
    };

    const parsed = projectSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Champs invalides.');
      return;
    }

    setSaving(true);
    try {
      await saveProject(parsed.data, editingId || undefined);
      setShowForm(false);
      await Promise.all([load(), refreshSiteData()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteProject(id);
    await Promise.all([load(), refreshSiteData()]);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Gestion des projets</h1>
          <p className="text-sm text-slate-500 mt-1">
            Ajoutez, modifiez, ordonnez et publiez vos études de cas sans toucher au code.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
          Nouveau projet
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-6"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold">
              {editingId ? 'Modifier le projet' : 'Créer un projet'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="p-1 text-slate-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="text-xs font-medium">Titre *</span>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title,
                    slug: editingId ? prev.slug : slugify(title),
                  }));
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Slug URL *</span>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium">Description courte * (max. 420 car.)</span>
            <textarea
              required
              rows={2}
              value={form.shortDescription}
              onChange={(e) => setForm((prev) => ({ ...prev, shortDescription: e.target.value }))}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <label className="space-y-1 md:col-span-2">
              <span className="text-xs font-medium">Catégorie</span>
              <select
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Statut</span>
              <select
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as 'draft' | 'published' }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              >
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Ordre</span>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm((prev) => ({ ...prev, order: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="space-y-1 md:col-span-2">
              <span className="text-xs font-medium">Technologies / outils (séparés par des virgules)</span>
              <input
                type="text"
                placeholder="R, Python, SPSS, KoboCollect"
                value={form.technologiesText}
                onChange={(e) => setForm((prev) => ({ ...prev, technologiesText: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Date de publication</span>
              <input
                type="text"
                placeholder="2026-06"
                value={form.publicationDate}
                onChange={(e) => setForm((prev) => ({ ...prev, publicationDate: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-medium">Image de couverture (URL ou téléversement)</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.coverImageUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, coverImageUrl: e.target.value }))}
                  className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUpload(f, 'cover');
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-medium">Rapport PDF associé (URL ou téléversement)</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.reportPdfUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, reportPdfUrl: e.target.value }))}
                  className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUpload(f, 'pdf');
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="text-xs font-medium">Lien externe (GitHub, rapport web…)</span>
              <input
                type="text"
                value={form.externalUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, externalUrl: e.target.value }))}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Graphique Data Lab intégré (optionnel)</span>
              <select
                value={form.datasetId}
                onChange={(e) => setForm((prev) => ({ ...prev, datasetId: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              >
                <option value="">Aucun</option>
                {datasets.map((d) => (
                  <option key={d.id} value={d.id}>{d.title}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
              className="accent-[#0284C7]"
            />
            Mettre en avant sur la page d’accueil
          </label>

          {/* Structured Case Study Sections */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <p className="text-xs font-medium text-slate-500">
              Sections détaillées de l’étude de cas (seules les sections renseignées sont affichées publiquement)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {([
                ['overview', 'Vue d’ensemble'],
                ['context', 'Contexte et problématique'],
                ['objectives', 'Objectifs'],
                ['methodology', 'Méthodologie'],
                ['dataAnalysis', 'Analyse des données'],
                ['results', 'Résultats'],
                ['keyInsights', 'Enseignements clés'],
                ['conclusion', 'Conclusion'],
              ] as const).map(([key, label]) => (
                <label key={key} className="space-y-1">
                  <span className="text-xs font-medium">{label}</span>
                  <textarea
                    rows={3}
                    value={form[key]}
                    onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
                  />
                </label>
              ))}
            </div>
          </div>

          {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium disabled:opacity-50"
            >
              {uploading ? 'Téléversement…' : saving ? 'Enregistrement…' : 'Enregistrer le projet'}
            </button>
          </div>
        </form>
      )}

      {/* Projects Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] overflow-x-auto">
        {loading ? (
          <p className="p-8 text-sm text-slate-500">Chargement…</p>
        ) : projects.length === 0 ? (
          <p className="p-8 text-sm text-slate-500">
            Aucun projet enregistré. Cliquez sur « Nouveau projet » pour ajouter votre première réalisation.
          </p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="px-5 py-3">Projet</th>
                <th className="px-5 py-3">Catégorie</th>
                <th className="px-5 py-3">Statut</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {projects.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium">{p.title}</p>
                    <p className="text-xs font-mono text-slate-500">/{p.slug}{p.featured ? ' · À la une' : ''}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-400">{p.category}</td>
                  <td className="px-5 py-4 text-xs font-mono">
                    {p.status === 'published' ? 'Publié' : 'Brouillon'}
                  </td>
                  <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label="Modifier"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <ConfirmDeleteButton
                      onConfirm={() => handleDelete(p.id)}
                      ariaLabel={`Supprimer ${p.title}`}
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
