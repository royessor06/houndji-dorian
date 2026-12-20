export type Language = 'fr' | 'en';
export type ContentStatus = 'draft' | 'published';
export type ArticleStatus = 'draft' | 'scheduled' | 'published';
export type DatasetSourceType = 'static' | 'demonstration' | 'periodic' | 'realtime';
export type ChartType = 'bar' | 'line' | 'area' | 'scatter' | 'composed';
export type ExperienceKind = 'education' | 'experience' | 'leadership';
export type MediaFolder = 'images' | 'documents' | 'portraits' | 'projets' | 'blog';
export type MessageStatus = 'new' | 'read' | 'replied' | 'archived';

export interface LanguageEntry {
  nameFr: string;
  nameEn: string;
  levelFr: string;
  levelEn: string;
}

export interface ProfileConfig {
  fullName: string;
  displayName: string;
  titleFr: string;
  titleEn: string;
  distinctionFr: string;
  distinctionEn: string;
  headlineFr: string;
  headlineEn: string;
  heroSummaryFr: string;
  heroSummaryEn: string;
  bioFr: string;
  bioEn: string;
  location: string;
  portraitUrl: string;
  cvUrl: string;
  cvLabel: string;
  highlightsFr: string[];
  highlightsEn: string[];
  languages: LanguageEntry[];
  interestsFr: string;
  interestsEn: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface SiteSettings {
  siteName: string;
  contactEmail: string;
  contactPhone: string;
  showPhonePublicly: boolean;
  locationLabel: string;
  linkedinUrl: string;
  githubUrl: string;
  xUrl: string;
  seoTitle: string;
  seoDescription: string;
  footerNoteFr: string;
  footerNoteEn: string;
  showDataLabOnHome: boolean;
  showBlogOnHome: boolean;
  showProjectsOnHome: boolean;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface ExperienceItem {
  id: string;
  kind: ExperienceKind;
  roleFr: string;
  roleEn: string;
  organization: string;
  department: string;
  location: string;
  periodLabel: string;
  summaryFr: string;
  summaryEn: string;
  bulletsFr: string[];
  bulletsEn: string[];
  distinction: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface SkillGroup {
  id: string;
  categoryFr: string;
  categoryEn: string;
  descriptionFr: string;
  descriptionEn: string;
  items: string[];
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface CertificationItem {
  id: string;
  institution: string;
  title: string;
  detail: string;
  year: string;
  credentialUrl: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  category: string;
  technologies: string[];
  coverImageUrl: string;
  publicationDate: string;
  status: ContentStatus;
  featured: boolean;
  order: number;
  overview: string;
  context: string;
  objectives: string;
  methodology: string;
  dataAnalysis: string;
  results: string;
  keyInsights: string;
  conclusion: string;
  externalUrl: string;
  reportPdfUrl: string;
  galleryUrls: string[];
  datasetId: string;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverImageUrl: string;
  authorName: string;
  readingTimeMinutes: number;
  status: ArticleStatus;
  featured: boolean;
  publishedAt: string;
  scheduledFor: string;
  seoTitle: string;
  seoDescription: string;
  embeddedDatasetId: string;
  authorUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type DatasetRow = Record<string, string | number | boolean | null>;

export interface DatasetConfig {
  id: string;
  title: string;
  description: string;
  sourceLabel: string;
  sourceType: DatasetSourceType;
  chartType: ChartType;
  xKey: string;
  yKeys: string[];
  xLabel: string;
  yLabel: string;
  endpointUrl: string;
  refreshSeconds: number;
  visibility: 'public' | 'private';
  columns: string[];
  rows: DatasetRow[];
  rowCount: number;
  lastDataUpdate: string;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
  folder: MediaFolder;
  altText: string;
  uploadedBy: string;
  createdAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  organization: string;
  category: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt?: unknown;
}

export interface ActivityLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorUid: string;
  actorEmail: string;
  createdAt?: unknown;
}

export const PROJECT_CATEGORIES = [
  'Analyse statistique',
  'Data Visualization',
  'Études démographiques',
  'Traitement de données',
  'Recherche',
  'Suivi-évaluation',
  'Consulting',
] as const;

export const ARTICLE_CATEGORIES = [
  'Statistiques',
  'Science des données',
  'Démographie',
  'Recherche',
  'Méthodologie',
  'Analyse quantitative',
  'Visualisation de données',
  'Réflexions professionnelles',
] as const;

export const CONTACT_CATEGORIES = [
  'Analyse statistique',
  'Traitement de données',
  'Accompagnement de recherche',
  'Collecte de données',
  'Suivi-évaluation',
  'Collaboration professionnelle',
] as const;
