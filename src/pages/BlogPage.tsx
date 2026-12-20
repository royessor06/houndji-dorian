import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { ARTICLE_CATEGORIES } from '../types/models';

export function BlogPage() {
  const { t } = useLanguage();
  const { articles, settings, loading } = useSiteData();
  const [category, setCategory] = useState<string>('all');
  const [queryText, setQueryText] = useState('');

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return articles.filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [articles, category, queryText]);

  const featured = useMemo(() => filtered.find((a) => a.featured), [filtered]);
  const list = useMemo(
    () => (featured ? filtered.filter((a) => a.id !== featured.id) : filtered),
    [filtered, featured]
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
      <SeoHead
        title={`${t.sections.blogTitle} — ${settings.siteName}`}
        description={t.sections.blogSubtitle}
      />

      <header className="max-w-3xl mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {t.sections.blogTitle}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          {t.sections.blogSubtitle}
        </p>
      </header>

      {/* Search & Category Filter */}
      <div className="mb-10 space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Rechercher un article, un mot-clé…"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] focus:outline-none focus:ring-2 focus:ring-[#0284C7] dark:focus:ring-[#38BDF8]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              category === 'all'
                ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#080D19]'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            {t.actions.all} ({articles.length})
          </button>
          {ARTICLE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                category === cat
                  ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#080D19]'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0E1525] p-10 sm:p-16 text-center max-w-3xl mx-auto">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-4" />
          <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {t.sections.blogEmptyTitle}
          </h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl mx-auto">
            {t.sections.blogEmptyBody}
          </p>
          
        </div>
      ) : (
        <div className="space-y-12">
          {featured && (
            <Link
              to={`/blog/${featured.slug}`}
              className="block rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-8 hover:border-[#0284C7]/60 dark:hover:border-[#38BDF8]/60 transition-colors"
            >
              <p className="text-xs font-mono text-[#0284C7] dark:text-[#38BDF8]">
                À la une · {featured.category}
                {featured.publishedAt ? ` · ${featured.publishedAt}` : ''}
                {` · ${featured.readingTimeMinutes} min`}
              </p>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {featured.title}
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
                {featured.excerpt}
              </p>
            </Link>
          )}

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {list.map((article) => (
              <Link
                key={article.id}
                to={`/blog/${article.slug}`}
                className="block py-7 group grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
              >
                <div className="md:col-span-3 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {article.publishedAt || 'Publication récente'} · {article.readingTimeMinutes} min
                </div>
                <div className="md:col-span-9">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{article.category}</p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                    {article.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
