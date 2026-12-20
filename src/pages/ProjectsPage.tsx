import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FolderOpen } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { safeUrl } from '../lib/validation';
import { PROJECT_CATEGORIES } from '../types/models';

export function ProjectsPage() {
  const { t } = useLanguage();
  const { projects, settings, loading } = useSiteData();
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
      <SeoHead
        title={`${t.sections.projectsTitle} — ${settings.siteName}`}
        description={t.sections.projectsSubtitle}
      />

      <header className="max-w-3xl mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {t.sections.projectsTitle}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          {t.sections.projectsSubtitle}
        </p>
      </header>

      {/* Interactive Filter Bar */}
      <div className="mb-10 flex items-center gap-1.5 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
            activeCategory === 'all'
              ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#080D19]'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
          }`}
        >
          {t.actions.all} ({projects.length})
        </button>
        {PROJECT_CATEGORIES.map((category) => {
          const count = projects.filter((p) => p.category === category).length;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                activeCategory === category
                  ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#080D19]'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {category}
              {count > 0 ? ` (${count})` : ''}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E1525] p-10 sm:p-16 text-center max-w-3xl mx-auto">
          <FolderOpen className="w-8 h-8 text-slate-400 mx-auto mb-4" />
          <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {activeCategory === 'all'
              ? t.sections.projectsEmptyTitle
              : `Aucun projet publié dans la catégorie « ${activeCategory} »`}
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto">
            {t.sections.projectsEmptyBody}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/data-lab"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium hover:opacity-90 transition-opacity"
            >
              {t.actions.viewDataLab}
            </Link>
            
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => {
            const cover = safeUrl(project.coverImageUrl);
            return (
              <article
                key={project.id}
                className="group flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] overflow-hidden hover:border-[#0284C7]/60 dark:hover:border-[#38BDF8]/60 transition-colors"
              >
                {cover ? (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-[#080D19]">
                    <img
                      src={cover}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="aspect-[16/10] w-full scientific-grid bg-slate-100/70 dark:bg-[#080D19] flex items-center justify-center p-6">
                    <span className="font-mono text-xs text-slate-400 text-center">
                      {project.category}
                    </span>
                  </div>
                )}

                <div className="flex-1 p-6 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {project.category}
                      {project.publicationDate ? ` · ${project.publicationDate}` : ''}
                    </p>
                    <h2 className="mt-2 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-snug">
                      {project.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                      {project.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between gap-3">
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {project.technologies?.slice(0, 3).join(' · ') || '—'}
                    </p>
                    <Link
                      to={`/projets/${project.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
                    >
                      {t.actions.viewDetails}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
