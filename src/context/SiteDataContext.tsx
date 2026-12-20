import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CERTIFICATIONS,
  INITIAL_EXPERIENCES,
  INITIAL_PROFILE,
  INITIAL_SETTINGS,
  INITIAL_SKILLS,
} from '../data/cvData';
import { testConnection } from '../lib/firebase';
import {
  fetchCertifications,
  fetchExperiences,
  fetchProfile,
  fetchPublicDatasets,
  fetchPublishedArticles,
  fetchPublishedProjects,
  fetchSettings,
  fetchSkills,
} from '../services/firestoreService';
import {
  ArticleItem,
  CertificationItem,
  DatasetConfig,
  ExperienceItem,
  ProfileConfig,
  ProjectItem,
  SiteSettings,
  SkillGroup,
} from '../types/models';

interface SiteDataContextValue {
  profile: ProfileConfig;
  settings: SiteSettings;
  experiences: ExperienceItem[];
  skills: SkillGroup[];
  certifications: CertificationItem[];
  projects: ProjectItem[];
  articles: ArticleItem[];
  datasets: DatasetConfig[];
  loading: boolean;
  error: string | null;
  refreshSiteData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | undefined>(undefined);

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<ProfileConfig>(INITIAL_PROFILE);
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SETTINGS);
  const [experiences, setExperiences] = useState<ExperienceItem[]>(INITIAL_EXPERIENCES);
  const [skills, setSkills] = useState<SkillGroup[]>(INITIAL_SKILLS);
  const [certifications, setCertifications] = useState<CertificationItem[]>(INITIAL_CERTIFICATIONS);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [datasets, setDatasets] = useState<DatasetConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshSiteData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        nextProfile,
        nextSettings,
        nextExp,
        nextSkills,
        nextCerts,
        nextProjects,
        nextArticles,
        nextDatasets,
      ] = await Promise.all([
        fetchProfile().catch(() => INITIAL_PROFILE),
        fetchSettings().catch(() => INITIAL_SETTINGS),
        fetchExperiences().catch(() => INITIAL_EXPERIENCES),
        fetchSkills().catch(() => INITIAL_SKILLS),
        fetchCertifications().catch(() => INITIAL_CERTIFICATIONS),
        fetchPublishedProjects().catch(() => []),
        fetchPublishedArticles().catch(() => []),
        fetchPublicDatasets().catch(() => []),
      ]);
      setProfile(nextProfile);
      setSettings(nextSettings);
      setExperiences(nextExp);
      setSkills(nextSkills);
      setCertifications(nextCerts);
      setProjects(nextProjects);
      setArticles(nextArticles);
      setDatasets(nextDatasets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement des données.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteDataContext.Provider
      value={{
        profile,
        settings,
        experiences,
        skills,
        certifications,
        projects,
        articles,
        datasets,
        loading,
        error,
        refreshSiteData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used within SiteDataProvider');
  return ctx;
}
