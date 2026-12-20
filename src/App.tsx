import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { SiteDataProvider } from './context/SiteDataContext';
import { ThemeProvider } from './context/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { AdminArticlesPage } from './pages/admin/AdminArticlesPage';
import { AdminDatasetsPage } from './pages/admin/AdminDatasetsPage';
import { AdminMediaPage } from './pages/admin/AdminMediaPage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage } from './pages/ContactPage';
import { DataLabPage } from './pages/DataLabPage';
import { HomePage } from './pages/HomePage';
import { JourneyPage } from './pages/JourneyPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <SiteDataProvider>
              <BrowserRouter>
                <ScrollToTop />
                <Routes>
                  {/* Public Website */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/a-propos" element={<AboutPage />} />
                    <Route path="/projets" element={<ProjectsPage />} />
                    <Route path="/projets/:slug" element={<ProjectDetailPage />} />
                    <Route path="/data-lab" element={<DataLabPage />} />
                    <Route path="/blog" element={<BlogPage />} />
                    <Route path="/blog/:slug" element={<ArticleDetailPage />} />
                    <Route path="/parcours" element={<JourneyPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                  </Route>

                  {/* Protected Administration Dashboard */}
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminOverviewPage />} />
                    <Route path="projets" element={<AdminProjectsPage />} />
                    <Route path="articles" element={<AdminArticlesPage />} />
                    <Route path="donnees" element={<AdminDatasetsPage />} />
                    <Route path="medias" element={<AdminMediaPage />} />
                    <Route path="profil" element={<AdminProfilePage />} />
                    <Route path="messages" element={<AdminMessagesPage />} />
                    <Route path="parametres" element={<AdminSettingsPage />} />
                  </Route>

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </BrowserRouter>
            </SiteDataProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
