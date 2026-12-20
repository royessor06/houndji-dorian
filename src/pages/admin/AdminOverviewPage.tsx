import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Database, FileText, FolderKanban, Inbox, RefreshCw, Sparkles } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import {
  fetchActivityLogs,
  fetchAllArticlesAdmin,
  fetchAllDatasetsAdmin,
  fetchAllProjectsAdmin,
  fetchContactMessagesAdmin,
  seedCVDataToFirestore,
} from '../../services/firestoreService';
import { ActivityLog } from '../../types/models';

export function AdminOverviewPage() {
  const { refreshSiteData } = useSiteData();
  const [counts, setCounts] = useState({
    publishedProjects: 0,
    draftProjects: 0,
    publishedArticles: 0,
    draftArticles: 0,
    datasets: 0,
    newMessages: 0,
  });
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [projects, articles, datasets, messages, activity] = await Promise.all([
        fetchAllProjectsAdmin(),
        fetchAllArticlesAdmin(),
        fetchAllDatasetsAdmin(),
        fetchContactMessagesAdmin(),
        fetchActivityLogs().catch(() => []),
      ]);
      setCounts({
        publishedProjects: projects.filter((p) => p.status === 'published').length,
        draftProjects: projects.filter((p) => p.status !== 'published').length,
        publishedArticles: articles.filter((a) => a.status === 'published').length,
        draftArticles: articles.filter((a) => a.status !== 'published').length,
        datasets: datasets.length,
        newMessages: messages.filter((m) => m.status === 'new').length,
      });
      setLogs(activity);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const handleSeedCv = async () => {
    setSeeding(true);
    setFeedback(null);
    try {
      await seedCVDataToFirestore();
      await refreshSiteData();
      await loadDashboard();
      setFeedback('Données vérifiées du CV initialisées avec succès dans Firestore.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erreur lors de l’initialisation.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Tableau de bord
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Vue d’ensemble réelle du contenu enregistré dans Firestore.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Actualiser
          </button>
          <button
            type="button"
            onClick={() => void handleSeedCv()}
            disabled={seeding}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-xs font-medium hover:opacity-90 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {seeding ? 'Initialisation…' : 'Initialiser le CV dans Firestore'}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-[#0D9488]/40 bg-[#0D9488]/10 px-4 py-3 text-sm text-[#0D9488] dark:text-[#14B8A6]">
          {feedback}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link
          to="/admin/projets"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-5 hover:border-[#0284C7]/60 transition-colors"
        >
          <FolderKanban className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] mb-3" />
          <p className="text-xs text-slate-500">Projets publiés</p>
          <p className="font-mono text-3xl font-semibold mt-1 tabular-nums">
            {loading ? '—' : counts.publishedProjects}
          </p>
          <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
            {counts.draftProjects} brouillon(s)
          </p>
        </Link>

        <Link
          to="/admin/articles"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-5 hover:border-[#0284C7]/60 transition-colors"
        >
          <FileText className="w-4 h-4 text-[#0D9488] dark:text-[#14B8A6] mb-3" />
          <p className="text-xs text-slate-500">Articles publiés</p>
          <p className="font-mono text-3xl font-semibold mt-1 tabular-nums">
            {loading ? '—' : counts.publishedArticles}
          </p>
          <p className="text-xs text-slate-500 mt-2 font-mono tabular-nums">
            {counts.draftArticles} brouillon(s) / planifié(s)
          </p>
        </Link>

        <Link
          to="/admin/donnees"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-5 hover:border-[#0284C7]/60 transition-colors"
        >
          <Database className="w-4 h-4 text-slate-500 mb-3" />
          <p className="text-xs text-slate-500">Jeux Data Lab</p>
          <p className="font-mono text-3xl font-semibold mt-1 tabular-nums">
            {loading ? '—' : counts.datasets}
          </p>
          <p className="text-xs text-slate-500 mt-2">CSV / JSON / Live</p>
        </Link>

        <Link
          to="/admin/messages"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-5 hover:border-[#0284C7]/60 transition-colors"
        >
          <Inbox className="w-4 h-4 text-amber-500 mb-3" />
          <p className="text-xs text-slate-500">Messages non lus</p>
          <p className="font-mono text-3xl font-semibold mt-1 tabular-nums">
            {loading ? '—' : counts.newMessages}
          </p>
          <p className="text-xs text-slate-500 mt-2">Demandes de contact</p>
        </Link>
      </div>

      {/* Recent Activity */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6">
        <h2 className="font-display text-lg font-semibold mb-4">Activité récente</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-slate-500">
            Aucune action enregistrée pour le moment. Commencez par initialiser le CV ou ajouter un premier projet/article.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200/70 dark:divide-slate-800/70 text-sm">
            {logs.map((log) => (
              <li key={log.id} className="py-3 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="font-medium">{log.action}</span>
                  <span className="text-xs text-slate-500 ml-2">({log.entityType})</span>
                </div>
                <span className="text-xs font-mono text-slate-500">{log.actorEmail}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
