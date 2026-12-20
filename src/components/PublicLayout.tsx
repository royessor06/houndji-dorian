import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, Moon, Sun, X, Lock, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { useTheme } from '../context/ThemeContext';
import { safeUrl } from '../lib/validation';

export function PublicLayout() {
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { profile, settings } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/a-propos', label: t.nav.about },
    { to: '/projets', label: t.nav.projects },
    { to: '/data-lab', label: t.nav.dataLab },
    { to: '/blog', label: t.nav.blog },
    { to: '/parcours', label: t.nav.journey },
  ];

  const cvHref = safeUrl(profile.cvUrl) || '/assets/aistudio/CV_HOUNDJI_Ronel_Dorian_66f9cd2e.pdf';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#080D19] text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-200">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F8FAFC]/90 dark:bg-[#080D19]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line display wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] dark:focus-visible:ring-[#38BDF8] rounded"
          >
            {settings.siteName || 'Ronel Dorian'}
          </Link>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] dark:focus-visible:ring-[#38BDF8] rounded ${
                    isActive
                      ? 'text-[#0284C7] dark:text-[#38BDF8]'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu button */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="hidden md:inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0284C7] dark:focus-visible:ring-[#38BDF8]"
            >
              {t.nav.contact}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19] px-6 py-5 space-y-4">
            <nav className="flex flex-col space-y-1">
              <NavLink
                to="/"
                end
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-[#0284C7] dark:hover:text-[#38BDF8]"
              >
                {t.nav.home}
              </NavLink>
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `py-2.5 text-base font-medium ${
                      isActive
                        ? 'text-[#0284C7] dark:text-[#38BDF8]'
                        : 'text-slate-700 dark:text-slate-200 hover:text-[#0284C7] dark:hover:text-[#38BDF8]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19]"
              >
                {t.nav.contact}
              </Link>
            </nav>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {theme === 'dark' ? t.actions.lightMode : t.actions.darkMode}
                </button>
                <button
                  type="button"
                  onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                >
                  <Globe className="w-4 h-4" />
                  {lang === 'fr' ? 'EN' : 'FR'}
                </button>
              </div>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8]"
              >
                <Lock className="w-3.5 h-3.5" />
                {t.nav.admin}
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#060A14]">
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-3">
              <p className="font-display text-lg font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                {profile.fullName}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {lang === 'fr' ? profile.titleFr : profile.titleEn}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-500 leading-relaxed max-w-md pt-2">
                {lang === 'fr' ? settings.footerNoteFr : settings.footerNoteEn}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-200 tracking-wide">
                {t.footer.navigation}
              </p>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link to="/a-propos" className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors">
                    {t.nav.about}
                  </Link>
                </li>
                <li>
                  <Link to="/projets" className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors">
                    {t.nav.projects}
                  </Link>
                </li>
                <li>
                  <Link to="/data-lab" className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors">
                    {t.nav.dataLab}
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors">
                    {t.nav.blog}
                  </Link>
                </li>
                <li>
                  <Link to="/parcours" className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors">
                    {t.nav.journey}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-200 tracking-wide">
                {t.footer.resources}
              </p>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <a
                    href={cvHref}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors"
                  >
                    {t.actions.downloadCv}
                  </a>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors">
                    {t.nav.contact}
                  </Link>
                </li>
                {settings.contactEmail && (
                  <li>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors font-mono text-xs"
                    >
                      {settings.contactEmail}
                    </a>
                  </li>
                )}
                <li className="text-xs text-slate-500">{settings.locationLabel}</li>
              </ul>

              <div className="pt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Changer de thème"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                >
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  {theme === 'dark' ? t.actions.lightMode : t.actions.darkMode}
                </button>
                <div className="inline-flex items-center p-0.5 rounded-md border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setLang('fr')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                      lang === 'fr'
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    FR
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                      lang === 'en'
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    EN
                  </button>
                </div>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  {t.nav.admin}
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200/70 dark:border-slate-800/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-500">
            <p>© {new Date().getFullYear()} {profile.fullName}. {t.footer.rights}</p>
            <p className="font-mono tabular-nums">{settings.locationLabel}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
