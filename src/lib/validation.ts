import { z } from 'zod';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function safeUrl(url?: string | null): string | null {
  if (!url || !url.trim()) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function estimateReadingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(180, Math.ceil(words / 200)));
}

export function makeSafeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${random}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100);
}

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Veuillez indiquer votre nom (min. 2 caractères).').max(140),
  email: z.string().trim().email('Adresse e-mail invalide.').max(200),
  organization: z.string().trim().max(160).optional().default(''),
  category: z.string().trim().min(2, 'Veuillez sélectionner une catégorie.').max(100),
  subject: z.string().trim().min(2, 'Veuillez préciser l’objet de votre message.').max(200),
  message: z.string().trim().min(10, 'Votre message doit contenir au moins 10 caractères.').max(4000),
  website: z.string().max(0, 'Requête invalide').optional().default(''),
});

export const projectSchema = z.object({
  slug: z.string().trim().min(1).max(140).regex(/^[a-z0-9-]+$/, 'Slug invalide (minuscules, chiffres et tirets uniquement).'),
  title: z.string().trim().min(2).max(180),
  shortDescription: z.string().trim().min(5).max(420),
  category: z.string().trim().min(2).max(80),
  technologies: z.array(z.string().trim().min(1).max(50)).max(20),
  coverImageUrl: z.string().trim().max(600),
  publicationDate: z.string().trim().max(40),
  status: z.enum(['draft', 'published']),
  featured: z.boolean(),
  order: z.number().min(0).max(1000),
  overview: z.string().max(4000),
  context: z.string().max(4000),
  objectives: z.string().max(3000),
  methodology: z.string().max(5000),
  dataAnalysis: z.string().max(5000),
  results: z.string().max(4000),
  keyInsights: z.string().max(3000),
  conclusion: z.string().max(3000),
  externalUrl: z.string().trim().max(500),
  reportPdfUrl: z.string().trim().max(600),
  galleryUrls: z.array(z.string().trim().max(600)).max(12),
  datasetId: z.string().trim().max(128),
});

export const articleSchema = z.object({
  slug: z.string().trim().min(1).max(140).regex(/^[a-z0-9-]+$/, 'Slug invalide (minuscules, chiffres et tirets uniquement).'),
  title: z.string().trim().min(2).max(200),
  excerpt: z.string().trim().min(5).max(500),
  content: z.string().trim().min(10).max(60000),
  category: z.string().trim().min(2).max(80),
  tags: z.array(z.string().trim().min(1).max(50)).max(12),
  coverImageUrl: z.string().trim().max(600),
  authorName: z.string().trim().min(2).max(140),
  readingTimeMinutes: z.number().min(1).max(180),
  status: z.enum(['draft', 'scheduled', 'published']),
  featured: z.boolean(),
  publishedAt: z.string().trim().max(40),
  scheduledFor: z.string().trim().max(40),
  seoTitle: z.string().trim().max(140),
  seoDescription: z.string().trim().max(280),
  embeddedDatasetId: z.string().trim().max(128),
});

export const datasetSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(600),
  sourceLabel: z.string().trim().min(2).max(220),
  sourceType: z.enum(['static', 'demonstration', 'periodic', 'realtime']),
  chartType: z.enum(['bar', 'line', 'area', 'scatter', 'composed']),
  xKey: z.string().trim().min(1).max(80),
  yKeys: z.array(z.string().trim().min(1).max(80)).min(1).max(6),
  xLabel: z.string().trim().max(100),
  yLabel: z.string().trim().max(100),
  endpointUrl: z.string().trim().max(500),
  refreshSeconds: z.number().min(0).max(86400),
  visibility: z.enum(['public', 'private']),
});
