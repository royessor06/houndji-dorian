import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  Database,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { SeoHead } from './SeoHead';

const NAV_ITEMS = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/projets', label: 'Projets', icon: FolderKanban, end: false },
  { to: '/admin/articles', label: 'Articles', icon: FileText, end: false },
  { to: '/admin/donnees', label: 'Data Lab', icon: Database, end: false },
  { to: '/admin/medias', label: 'Médias', icon: ImageIcon, end: false },
  { to: '/admin/profil', label: 'Profil & CV', icon: UserCircle2, end: false },
  { to: '/admin/messages', label: 'Messages', icon: Inbox, end: false },
  { to: '/admin/parametres', label: 'Paramètres', icon: Settings, end: false },
];

export function AdminLayout() {
  const {
    user,
    authReady,
    isAdmin,
    authError,
    popupBlocked,
    signInWithGoogle,
    signInWithGoogleRedirect,
    logout,
  } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const handleSignIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  const handleRedirectSignIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      await signInWithGoogleRedirect();
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#080D19] text-slate-500 text-sm">
        Vérification de la session…
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#080D19] px-6 py-12">
        <SeoHead title="Administration — Connexion requise" />
        <div className="max-w-md w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#0284C7] dark:text-[#38BDF8]">
              <Lock className="w-4 h-4" />
              <span>Espace protégé</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Administration du portfolio
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Connectez-vous avec un compte Google administrateur autorisé pour gérer les projets, articles, jeux de données, médias et paramètres.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
              Le compte <strong>{user.email}</strong> n’est pas autorisé à accéder à l’administration
              {!user.emailVerified ? ' (adresse e-mail non vérifiée).' : '.'}
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-700 dark:text-rose-300 leading-relaxed"
            >
              {authError}
            </div>
          )}

          <div className="space-y-3">
            {!user ? (
              <>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleSignIn()}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium hover:opacity-90 disabled:opacity-60 transition-opacity"
                >
                  {signingIn ? 'Connexion en cours…' : 'Se connecter avec Google'}
                </button>
                {popupBlocked && (
                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={() => void handleRedirectSignIn()}
                      className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors"
                    >
                      Continuer par redirection (sans pop-up)
                    </button>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Sur téléphone, ouvrez le lien directement dans Chrome ou Safari (pas dans WhatsApp) et autorisez les pop-ups.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => void logout()}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Se déconnecter et changer de compte
              </button>
            )}

            <Link
              to="/"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs text-slate-500 hover:text-[#0284C7] dark:hover:text-[#38BDF8]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Retour au site public
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#080D19] text-[#0F172A] dark:text-[#F8FAFC]">
      <SeoHead title="Administration — Ronel Dorian" />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] flex flex-col justify-between transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <Link to="/admin" className="font-display font-semibold text-base tracking-tight">
              Ronel Dorian · CMS
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-slate-500"
              aria-label="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0284C7]/10 text-[#0284C7] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs text-slate-500 truncate px-1">{user.email}</p>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Site
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Changer de thème"
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              aria-label="Déconnexion"
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 text-sm font-medium"
          >
            <Menu className="w-5 h-5" />
            Administration
          </button>
          <Link to="/" className="text-xs text-[#0284C7] dark:text-[#38BDF8]">
            Voir le site
          </Link>
        </header>

        <main className="flex-1 p-6 lg:p-10 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
