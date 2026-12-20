import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, FileText } from 'lucide-react';
import { DatasetChart } from '../components/DatasetChart';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { safeUrl } from '../lib/validation';
import { fetchDatasetByIdPublic, fetchProjectBySlug } from '../services/firestoreService';
import { DatasetConfig, ProjectItem } from '../types/models';

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const { t } = useLanguage();
  const { settings } = useSiteData();
  const [project, setProject] = useState<ProjectItem | null>(null);
  const [dataset, setDataset] = useState<DatasetConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const found = await fetchProjectBySlug(slug);
        if (!active) return;
        setProject(found);
        if (found?.datasetId) {
          const ds = await fetchDatasetByIdPublic(found.datasetId).catch(() => null);
          if (active) setDataset(ds);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20">
        <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-6" />
        <div className="h-64 w-full bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold">Projet introuvable</h1>
        <p className="mt-2 text-sm text-slate-500">
          Ce projet n’existe pas ou n’est pas encore publié.
        </p>
        <Link
          to="/projets"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux projets
        </Link>
      </div>
    );
  }

  const cover = safeUrl(project.coverImageUrl);
  const extUrl = safeUrl(project.externalUrl);
  const pdfUrl = safeUrl(project.reportPdfUrl);

  const sections = [
    { id: 'overview', title: '1. Vue d’ensemble', content: project.overview },
    { id: 'context', title: '2. Contexte et problématique', content: project.context },
    { id: 'objectives', title: '3. Objectifs', content: project.objectives },
    { id: 'methodology', title: '4. Méthodologie', content: project.methodology },
    { id: 'analysis', title: '5. Analyse des données', content: project.dataAnalysis },
    { id: 'results', title: '6. Résultats', content: project.results },
    { id: 'insights', title: '7. Enseignements clés', content: project.keyInsights },
    { id: 'conclusion', title: '8. Conclusion', content: project.conclusion },
  ].filter((s) => s.content && s.content.trim().length > 0);

  return (
    <article className="max-w-4xl mx-auto px-6 py-12 lg:py-20">
      <SeoHead
        title={`${project.title} — ${settings.siteName}`}
        description={project.shortDescription}
      />

      <Link
        to="/projets"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.actions.back}
      </Link>

      <header className="space-y-4 pb-8 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
          {project.category}
          {project.publicationDate ? ` · ${project.publicationDate}` : ''}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {project.title}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          {project.shortDescription}
        </p>
        {project.technologies && project.technologies.length > 0 && (
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 pt-2">
            Outils : {project.technologies.join(' · ')}
          </p>
        )}
        {(extUrl || pdfUrl) && (
          <div className="pt-3 flex flex-wrap gap-3">
            {pdfUrl && (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium hover:opacity-90"
              >
                <FileText className="w-4 h-4" />
                Rapport PDF
              </a>
            )}
            {extUrl && (
              <a
                href={extUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800/60"
              >
                <ExternalLink className="w-4 h-4" />
                Ressource externe
              </a>
            )}
          </div>
        )}
      </header>

      {cover && (
        <div className="my-10 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <img
            src={cover}
            alt={project.title}
            referrerPolicy="no-referrer"
            className="w-full h-auto max-h-[480px] object-cover"
          />
        </div>
      )}

      {dataset && (
        <section className="my-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6">
          <div className="mb-4">
            <p className="text-xs font-mono text-[#0D9488] dark:text-[#14B8A6]">
              {t.dataSourceLabels[dataset.sourceType]} · {dataset.sourceLabel}
            </p>
            <h2 className="font-display text-xl font-semibold mt-1">{dataset.title}</h2>
          </div>
          <DatasetChart dataset={dataset} height={320} />
        </section>
      )}

      <div className="mt-10 space-y-10">
        {sections.map((section) => (
          <section key={section.id} className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {section.title}
            </h2>
            <div className="text-base text-slate-700 dark:text-slate-300 leading-[1.75] whitespace-pre-line">
              {section.content}
            </div>
          </section>
        ))}
      </div>

      {project.galleryUrls && project.galleryUrls.length > 0 && (
        <section className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-xl font-semibold mb-5">Médias associés</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {project.galleryUrls.map((rawUrl, i) => {
              const valid = safeUrl(rawUrl);
              if (!valid) return null;
              return (
                <img
                  key={i}
                  src={valid}
                  alt={`${project.title} — visuel ${i + 1}`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="rounded-lg border border-slate-200 dark:border-slate-800 w-full h-auto object-cover"
                />
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
