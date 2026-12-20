import React, { useEffect, useState } from 'react';
import { useSiteData } from '../../context/SiteDataContext';
import { saveSettings } from '../../services/firestoreService';
import { SiteSettings } from '../../types/models';

export function AdminSettingsPage() {
  const { settings, refreshSiteData } = useSiteData();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const { updatedAt: _u, updatedBy: _b, ...clean } = form;
      await saveSettings(clean);
      await refreshSiteData();
      setFeedback('Paramètres du site enregistrés.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Paramètres du site</h1>
        <p className="text-sm text-slate-500 mt-1">
          Coordonnées publiques, réseaux sociaux, métadonnées SEO et visibilité des sections d’accueil.
        </p>
      </div>

      {feedback && (
        <div className="rounded-lg border border-[#0D9488]/40 bg-[#0D9488]/10 px-4 py-3 text-sm text-[#0D9488] dark:text-[#14B8A6]">
          {feedback}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1">
            <span className="text-xs font-medium">Nom affiché (header)</span>
            <input type="text" value={form.siteName} onChange={(e) => setForm((p) => ({ ...p, siteName: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium">Localisation publique</span>
            <input type="text" value={form.locationLabel} onChange={(e) => setForm((p) => ({ ...p, locationLabel: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium">E-mail de contact</span>
            <input type="email" value={form.contactEmail} onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium">Téléphone</span>
            <input type="text" value={form.contactPhone} onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))} className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.showPhonePublicly} onChange={(e) => setForm((p) => ({ ...p, showPhonePublicly: e.target.checked }))} className="accent-[#0284C7]" />
          Afficher le numéro de téléphone publiquement sur la page Contact
        </label>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <label className="space-y-1">
            <span className="text-xs font-medium">LinkedIn URL</span>
            <input type="url" value={form.linkedinUrl} onChange={(e) => setForm((p) => ({ ...p, linkedinUrl: e.target.value }))} className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium">GitHub URL</span>
            <input type="url" value={form.githubUrl} onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))} className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium">X / Twitter URL</span>
            <input type="url" value={form.xUrl} onChange={(e) => setForm((p) => ({ ...p, xUrl: e.target.value }))} className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <label className="block space-y-1">
            <span className="text-xs font-medium">Titre SEO</span>
            <input type="text" value={form.seoTitle} onChange={(e) => setForm((p) => ({ ...p, seoTitle: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium">Description SEO</span>
            <textarea rows={2} value={form.seoDescription} onChange={(e) => setForm((p) => ({ ...p, seoDescription: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium">Note de pied de page (FR)</span>
            <input type="text" value={form.footerNoteFr} onChange={(e) => setForm((p) => ({ ...p, footerNoteFr: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.showDataLabOnHome} onChange={(e) => setForm((p) => ({ ...p, showDataLabOnHome: e.target.checked }))} className="accent-[#0284C7]" />
            Afficher le Data Lab sur l’accueil
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.showProjectsOnHome} onChange={(e) => setForm((p) => ({ ...p, showProjectsOnHome: e.target.checked }))} className="accent-[#0284C7]" />
            Afficher les projets sur l’accueil
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.showBlogOnHome} onChange={(e) => setForm((p) => ({ ...p, showBlogOnHome: e.target.checked }))} className="accent-[#0284C7]" />
            Afficher le blog sur l’accueil
          </label>
        </div>

        <div className="flex justify-end pt-3">
          <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium disabled:opacity-50">
            {saving ? 'Enregistrement…' : 'Enregistrer les paramètres'}
          </button>
        </div>
      </form>
    </div>
  );
}
