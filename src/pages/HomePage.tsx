import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, LineChart as LineChartIcon, BookOpen, FolderOpen } from 'lucide-react';
import { HeroDistributionLab } from '../components/HeroDistributionLab';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { safeUrl } from '../lib/validation';

export function HomePage() {
  const { lang, t } = useLanguage();
  const { profile, settings, projects, articles, experiences, skills } = useSiteData();

  const cvHref = safeUrl(profile.cvUrl) || '/assets/aistudio/CV_HOUNDJI_Ronel_Dorian_66f9cd2e.pdf';
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const homeProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);
  const featuredArticles = articles.slice(0, 3);
  const keyExperiences = experiences.filter((e) => e.kind !== 'education').slice(0, 3);

  return (
    <div>
      <SeoHead
        title={settings.seoTitle || 'HOUNDJI Ronel Dorian — Statisticien & Data Analyst'}
        description={settings.seoDescription}
      />

      {/* HERO SPLIT */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] tracking-wide mb-4">
              {lang === 'fr' ? profile.distinctionFr : profile.distinctionEn}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.06] text-[#0F172A] dark:text-[#F8FAFC]">
              HOUNDJI Ronel Dorian
            </h1>
            <p className="mt-4 text-base sm:text-lg font-medium text-slate-700 dark:text-slate-300">
              {lang === 'fr' ? profile.titleFr : profile.titleEn}
            </p>
            <p className="mt-5 font-display text-xl sm:text-2xl font-medium text-[#0F172A] dark:text-[#F8FAFC] leading-snug max-w-xl">
              {lang === 'fr' ? profile.headlineFr : profile.headlineEn}
            </p>
            <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
              {lang === 'fr' ? profile.heroSummaryFr : profile.heroSummaryEn}
            </p>

            {/* Primary CTA + quiet secondary links */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/projets"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                {t.actions.discoverProjects}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/parcours"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors whitespace-nowrap shrink-0"
              >
                {t.actions.exploreJourney}
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-slate-600 dark:text-slate-400">
              <Link
                to="/contact"
                className="underline underline-offset-4 hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors whitespace-nowrap"
              >
                {t.actions.contactMe}
              </Link>
              <a
                href={cvHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                {t.actions.downloadCv}
              </a>
            </div>
          </div>

          {/* Right Scientific Visualization Instrument */}
          <div className="lg:col-span-6">
            <HeroDistributionLab />
          </div>
        </div>

        {/* Verified Factual Anchor Strip below Hero Split */}
        <div className="mt-14 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-mono text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
              {t.hero.anchorDegreeTitle}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.hero.anchorDegreeSub}
            </p>
          </div>
          <div>
            <p className="font-mono text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {t.hero.anchorInstTitle}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.hero.anchorInstSub}
            </p>
          </div>
          <div>
            <p className="font-mono text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
              {t.hero.anchorLeadTitle}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.hero.anchorLeadSub}
            </p>
          </div>
          <div>
            <p className="font-mono text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {t.hero.anchorToolsTitle}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.hero.anchorToolsSub}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION: Experience Snapshot & Core Stack */}
      <section className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                {t.sections.journeyTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
                {t.sections.journeySubtitle}
              </p>
            </div>
            <Link
              to="/parcours"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
            >
              {t.actions.exploreJourney}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {keyExperiences.map((exp) => (
                <div key={exp.id} className="py-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{exp.organization}</span>
                    <span>{exp.periodLabel}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {lang === 'fr' ? exp.roleFr : exp.roleEn || exp.roleFr}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lang === 'fr' ? exp.summaryFr : exp.summaryEn || exp.summaryFr}
                  </p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {t.sections.skillsTitle}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t.sections.skillsSubtitle}
                </p>
              </div>
              <div className="space-y-5">
                {skills.slice(0, 4).map((group) => (
                  <div key={group.id} className="pb-4 border-b border-slate-200/80 dark:border-slate-800/80 last:border-0">
                    <p className="text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {lang === 'fr' ? group.categoryFr : group.categoryEn || group.categoryFr}
                    </p>
                    <p className="mt-1.5 text-xs font-mono text-slate-600 dark:text-slate-400 leading-relaxed">
                      {group.items.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION: Data Lab Entry */}
      {settings.showDataLabOnHome && (
        <section className="border-t border-slate-200 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-medium text-[#0D9488] dark:text-[#14B8A6] mb-3">
                <LineChartIcon className="w-4 h-4" />
                <span>Data Lab</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                {t.sections.dataLabTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                {lang === 'fr'
                  ? 'Explorez des distributions statistiques, régressions linéaires (OLS), séries temporelles et pyramides démographiques de démonstration — ou importez vos propres jeux de données CSV/JSON pour une analyse interactive.'
                  : 'Explore statistical distributions, OLS linear regressions, time series, and demographic pyramids — or import validated CSV/JSON datasets for interactive analysis.'}
              </p>
            </div>
            <Link
              to="/data-lab"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E1525] text-sm font-medium text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#0284C7] dark:hover:border-[#38BDF8] transition-colors whitespace-nowrap shrink-0"
            >
              {t.actions.viewDataLab}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}

      {/* SECTION: Projects & Blog Preview (Strictly Honest Empty States) */}
      {(settings.showProjectsOnHome || settings.showBlogOnHome) && (
        <section className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B1120]">
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12">
            {settings.showProjectsOnHome && (
              <div className="flex flex-col">
                <div className="flex items-baseline justify-between gap-4 mb-6">
                  <h2 className="font-display text-2xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {t.sections.projectsTitle}
                  </h2>
                  <Link
                    to="/projets"
                    className="text-sm font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
                  >
                    {t.actions.all}
                  </Link>
                </div>

                {homeProjects.length === 0 ? (
                  <div className="flex-1 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 flex flex-col justify-between bg-[#F8FAFC] dark:bg-[#080D19]/60">
                    <div>
                      <FolderOpen className="w-5 h-5 text-slate-400 mb-3" />
                      <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {t.sections.projectsEmptyTitle}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {t.sections.projectsEmptyBody}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                    {homeProjects.map((project) => (
                      <Link
                        key={project.id}
                        to={`/projets/${project.slug}`}
                        className="block py-5 group"
                      >
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {project.category}
                          {project.publicationDate ? ` · ${project.publicationDate}` : ''}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                          {project.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                          {project.shortDescription}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {settings.showBlogOnHome && (
              <div className="flex flex-col">
                <div className="flex items-baseline justify-between gap-4 mb-6">
                  <h2 className="font-display text-2xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {t.sections.blogTitle}
                  </h2>
                  <Link
                    to="/blog"
                    className="text-sm font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
                  >
                    {t.actions.readBlog}
                  </Link>
                </div>

                {featuredArticles.length === 0 ? (
                  <div className="flex-1 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 flex flex-col justify-between bg-[#F8FAFC] dark:bg-[#080D19]/60">
                    <div>
                      <BookOpen className="w-5 h-5 text-slate-400 mb-3" />
                      <h3 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                        {t.sections.blogEmptyTitle}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {t.sections.blogEmptyBody}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                    {featuredArticles.map((article) => (
                      <Link
                        key={article.id}
                        to={`/blog/${article.slug}`}
                        className="block py-5 group"
                      >
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {article.category}
                          {article.publishedAt ? ` · ${article.publishedAt}` : ''}
                          {` · ${article.readingTimeMinutes} min`}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                          {article.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                          {article.excerpt}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
