import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Pencil, Plus, Upload, X } from 'lucide-react';
import { ConfirmDeleteButton } from '../../components/ConfirmDeleteButton';
import { useSiteData } from '../../context/SiteDataContext';
import { articleSchema, estimateReadingTime, slugify } from '../../lib/validation';
import {
  deleteArticle,
  fetchAllArticlesAdmin,
  fetchAllDatasetsAdmin,
  saveArticle,
  uploadMediaFile,
} from '../../services/firestoreService';
import { ARTICLE_CATEGORIES, ArticleItem, ArticleStatus, DatasetConfig } from '../../types/models';

const EMPTY_ARTICLE = {
  slug: '',
  title: '',
  excerpt: '',
  content: '',
  category: ARTICLE_CATEGORIES[0] as string,
  tagsText: '',
  coverImageUrl: '',
  authorName: 'HOUNDJI Ronel Sègbedji Dorian',
  status: 'draft' as ArticleStatus,
  featured: false,
  publishedAt: new Date().toISOString().slice(0, 10),
  scheduledFor: '',
  seoTitle: '',
  seoDescription: '',
  embeddedDatasetId: '',
};

export function AdminArticlesPage() {
  const { refreshSiteData } = useSiteData();
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [datasets, setDatasets] = useState<DatasetConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [form, setForm] = useState(EMPTY_ARTICLE);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [aList, dList] = await Promise.all([fetchAllArticlesAdmin(), fetchAllDatasetsAdmin()]);
      setArticles(aList);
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
    setForm(EMPTY_ARTICLE);
    setPreviewMode(false);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (a: ArticleItem) => {
    setEditingId(a.id);
    setForm({
      slug: a.slug,
      title: a.title,
      excerpt: a.excerpt,
      content: a.content,
      category: a.category,
      tagsText: (a.tags || []).join(', '),
      coverImageUrl: a.coverImageUrl || '',
      authorName: a.authorName,
      status: a.status,
      featured: a.featured,
      publishedAt: a.publishedAt || '',
      scheduledFor: a.scheduledFor || '',
      seoTitle: a.seoTitle || '',
      seoDescription: a.seoDescription || '',
      embeddedDatasetId: a.embeddedDatasetId || '',
    });
    setPreviewMode(false);
    setError(null);
    setShowForm(true);
  };

  const insertSnippet = (snippet: string) => {
    setForm((prev) => ({ ...prev, content: prev.content ? `${prev.content}\n\n${snippet}` : snippet }));
  };

  const handleCoverUpload = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const asset = await uploadMediaFile(file, 'blog', form.title);
      setForm((prev) => ({ ...prev, coverImageUrl: asset.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur téléversement.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const payload = {
      slug: form.slug || slugify(form.title),
      title: form.title,
      excerpt: form.excerpt,
      content: form.content,
      category: form.category,
      tags: form.tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12),
      coverImageUrl: form.coverImageUrl,
      authorName: form.authorName,
      readingTimeMinutes: estimateReadingTime(form.content),
      status: form.status,
      featured: form.featured,
      publishedAt: form.publishedAt,
      scheduledFor: form.scheduledFor,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      embeddedDatasetId: form.embeddedDatasetId,
    };

    const parsed = articleSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Champs invalides.');
      return;
    }

    setSaving(true);
    try {
      await saveArticle(parsed.data, editingId || undefined);
      setShowForm(false);
      await Promise.all([load(), refreshSiteData()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteArticle(id);
    await Promise.all([load(), refreshSiteData()]);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Gestion des articles</h1>
          <p className="text-sm text-slate-500 mt-1">
            Éditeur structuré avec tableaux, blocs de code, formules LaTeX (KaTeX) et aperçu en direct.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium hover:opacity-90"
        >
          <Plus className="w-4 h-4" />
          Nouvel article
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold">
              {editingId ? 'Modifier l’article' : 'Rédiger un article'}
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
            <span className="text-xs font-medium">Résumé / chapô *</span>
            <textarea
              required
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <label className="space-y-1">
              <span className="text-xs font-medium">Catégorie</span>
              <select
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              >
                {ARTICLE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Statut</span>
              <select
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as ArticleStatus }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              >
                <option value="draft">Brouillon</option>
                <option value="scheduled">Planifié</option>
                <option value="published">Publié</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Date publication</span>
              <input
                type="date"
                value={form.publishedAt}
                onChange={(e) => setForm((prev) => ({ ...prev, publishedAt: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Planification (optionnel)</span>
              <input
                type="date"
                value={form.scheduledFor}
                onChange={(e) => setForm((prev) => ({ ...prev, scheduledFor: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
          </div>

          {/* Editor Toolbar + Live Preview */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button type="button" onClick={() => insertSnippet('## Sous-titre')} className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700">H2</button>
                <button type="button" onClick={() => insertSnippet('$$\n\\hat{\\beta} = (X^\\top X)^{-1} X^\\top y\n$$')} className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700">Formule LaTeX</button>
                <button type="button" onClick={() => insertSnippet('```r\nsummary(dataset)\n```')} className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700">Code R</button>
                <button type="button" onClick={() => insertSnippet('| Indicateur | Valeur |\n| --- | --- |\n| Moyenne | 0.00 |')} className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700">Tableau</button>
              </div>
              <button
                type="button"
                onClick={() => setPreviewMode((p) => !p)}
                className="px-3 py-1 rounded-md text-xs font-medium border border-slate-300 dark:border-slate-700"
              >
                {previewMode ? 'Éditer' : 'Aperçu'}
              </button>
            </div>

            {previewMode ? (
              <div className="article-prose min-h-[280px] p-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]">
                <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
                  {form.content || '*Rien à prévisualiser.*'}
                </ReactMarkdown>
              </div>
            ) : (
              <textarea
                required
                rows={12}
                value={form.content}
                onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                placeholder="Rédigez en Markdown. Formules mathématiques inline ($x^2$) ou bloc ($$...$$) prises en charge."
                className="w-full px-3.5 py-3 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="space-y-1">
              <span className="text-xs font-medium">Mots-clés (virgules)</span>
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => setForm((prev) => ({ ...prev, tagsText: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
            <div className="space-y-1">
              <span className="text-xs font-medium">Image de couverture</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.coverImageUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, coverImageUrl: e.target.value }))}
                  className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
                />
                <label className="inline-flex items-center px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleCoverUpload(f);
                    }}
                  />
                </label>
              </div>
            </div>
            <label className="space-y-1">
              <span className="text-xs font-medium">Graphique Data Lab intégré</span>
              <select
                value={form.embeddedDatasetId}
                onChange={(e) => setForm((prev) => ({ ...prev, embeddedDatasetId: e.target.value }))}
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
            Article à la une
          </label>

          {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm">
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium disabled:opacity-50"
            >
              {saving ? 'Enregistrement…' : 'Enregistrer l’article'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] overflow-x-auto">
        {loading ? (
          <p className="p-8 text-sm text-slate-500">Chargement…</p>
        ) : articles.length === 0 ? (
          <p className="p-8 text-sm text-slate-500">
            Aucun article enregistré. Cliquez sur « Nouvel article » pour rédiger votre première publication.
          </p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="px-5 py-3">Article</th>
                <th className="px-5 py-3">Catégorie</th>
                <th className="px-5 py-3">Statut</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {articles.map((a) => (
                <tr key={a.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium">{a.title}</p>
                    <p className="text-xs font-mono text-slate-500">/{a.slug} · {a.readingTimeMinutes} min</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600 dark:text-slate-400">{a.category}</td>
                  <td className="px-5 py-4 text-xs font-mono">
                    {a.status === 'published' ? 'Publié' : a.status === 'scheduled' ? 'Planifié' : 'Brouillon'}
                  </td>
                  <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                    <button type="button" onClick={() => openEdit(a)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <ConfirmDeleteButton
                      onConfirm={() => handleDelete(a.id)}
                      ariaLabel={`Supprimer ${a.title}`}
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
