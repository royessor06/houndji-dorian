import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { DatasetChart } from '../components/DatasetChart';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { safeUrl } from '../lib/validation';
import { fetchArticleBySlug, fetchDatasetByIdPublic } from '../services/firestoreService';
import { ArticleItem, DatasetConfig } from '../types/models';

export function ArticleDetailPage() {
  const { slug = '' } = useParams();
  const { t } = useLanguage();
  const { articles, settings } = useSiteData();
  const [article, setArticle] = useState<ArticleItem | null>(null);
  const [dataset, setDataset] = useState<DatasetConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const found = await fetchArticleBySlug(slug);
        if (!active) return;
        setArticle(found);
        if (found?.embeddedDatasetId) {
          const ds = await fetchDatasetByIdPublic(found.embeddedDatasetId).catch(() => null);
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

  useEffect(() => {
    const handleScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20">
        <div className="h-8 w-72 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-6" />
        <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold">Article introuvable</h1>
        <p className="mt-2 text-sm text-slate-500">
          Cet article n’existe pas ou n’est pas encore publié.
        </p>
        <Link
          to="/blog"
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au blog
        </Link>
      </div>
    );
  }

  const cover = safeUrl(article.coverImageUrl);
  const related = articles
    .filter((a) => a.id !== article.id && a.category === article.category)
    .slice(0, 3);

  return (
    <>
      {/* Subtle Reading Progress Bar */}
      <div className="fixed top-16 left-0 right-0 z-30 h-0.5 bg-transparent pointer-events-none">
        <div
          className="h-full bg-[#0284C7] dark:bg-[#38BDF8] transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <article className="max-w-3xl mx-auto px-6 py-12 lg:py-20">
        <SeoHead
          title={article.seoTitle || `${article.title} — ${settings.siteName}`}
          description={article.seoDescription || article.excerpt}
        />

        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.actions.back}
        </Link>

        <header className="space-y-4 pb-8 border-b border-slate-200 dark:border-slate-800">
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {article.category}
            {article.publishedAt ? ` · ${article.publishedAt}` : ''}
            {` · ${article.readingTimeMinutes} min`}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-[#0F172A] dark:text-[#F8FAFC]">
            {article.title}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            {article.excerpt}
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span>Par {article.authorName}</span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#0D9488]" /> : <Share2 className="w-3.5 h-3.5" />}
              {copied ? 'Lien copié' : 'Partager'}
            </button>
          </div>
        </header>

        {cover && (
          <div className="my-8 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
            <img
              src={cover}
              alt={article.title}
              referrerPolicy="no-referrer"
              className="w-full h-auto max-h-[440px] object-cover"
            />
          </div>
        )}

        <div className="article-prose mt-8 text-[#0F172A] dark:text-slate-200">
          <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
            {article.content}
          </ReactMarkdown>
        </div>

        {dataset && (
          <section className="my-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6">
            <p className="text-xs font-mono text-[#0D9488] dark:text-[#14B8A6]">
              {t.dataSourceLabels[dataset.sourceType]} · {dataset.sourceLabel}
            </p>
            <h2 className="font-display text-lg font-semibold mt-1 mb-4">{dataset.title}</h2>
            <DatasetChart dataset={dataset} height={300} />
          </section>
        )}

        {article.tags && article.tags.length > 0 && (
          <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-500 dark:text-slate-400">
            Mots-clés : {article.tags.join(' · ')}
          </div>
        )}

        {related.length > 0 && (
          <section className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold mb-4">Articles associés</h2>
            <div className="space-y-4">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/blog/${item.slug}`}
                  className="block pb-3 border-b border-slate-200/70 dark:border-slate-800/70 group"
                >
                  <p className="text-xs text-slate-500">
                    {item.category} · {item.readingTimeMinutes} min
                  </p>
                  <p className="font-display text-base font-semibold group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors">
                    {item.title}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
