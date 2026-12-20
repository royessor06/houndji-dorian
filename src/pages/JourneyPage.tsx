import React from 'react';
import { ExternalLink } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { safeUrl } from '../lib/validation';
import { ExperienceItem } from '../types/models';

function TimelineSection({
  title,
  items,
  lang,
}: {
  title: string;
  items: ExperienceItem[];
  lang: 'fr' | 'en';
}) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-6">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
        {title}
      </h2>
      <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
        {items.map((item) => {
          const bullets = lang === 'fr' ? item.bulletsFr : item.bulletsEn.length ? item.bulletsEn : item.bulletsFr;
          return (
            <article key={item.id} className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8">
              <div className="md:col-span-3 space-y-1">
                <p className="font-mono text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                  {item.periodLabel}
                </p>
                {item.location && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.location}</p>
                )}
              </div>
              <div className="md:col-span-9 space-y-2.5">
                <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {lang === 'fr' ? item.roleFr : item.roleEn || item.roleFr}
                </h3>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {item.organization}
                  {item.department ? ` · ${item.department}` : ''}
                </p>
                {item.distinction && (
                  <p className="text-xs font-medium text-[#0D9488] dark:text-[#14B8A6]">
                    {item.distinction}
                  </p>
                )}
                {(item.summaryFr || item.summaryEn) && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                    {lang === 'fr' ? item.summaryFr : item.summaryEn || item.summaryFr}
                  </p>
                )}
                {bullets && bullets.length > 0 && (
                  <ul className="pt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-400 list-disc pl-5">
                    {bullets.map((b, i) => (
                      <li key={i} className="leading-relaxed">
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function JourneyPage() {
  const { lang, t } = useLanguage();
  const { experiences, skills, certifications, settings } = useSiteData();

  const education = experiences.filter((e) => e.kind === 'education');
  const professional = experiences.filter((e) => e.kind === 'experience');
  const leadership = experiences.filter((e) => e.kind === 'leadership');

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20 space-y-20">
      <SeoHead
        title={`${t.sections.journeyTitle} — ${settings.siteName}`}
        description={t.sections.journeySubtitle}
      />

      <header className="max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {t.sections.journeyTitle}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          {t.sections.journeySubtitle}
        </p>
      </header>

      <TimelineSection title={t.sections.educationTitle} items={education} lang={lang} />
      <TimelineSection title={t.sections.experienceTitle} items={professional} lang={lang} />
      <TimelineSection title={t.sections.leadershipTitle} items={leadership} lang={lang} />

      {/* Skills Matrix (NO fake percentages!) */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
            {t.sections.skillsTitle}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {t.sections.skillsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map((group) => (
            <div
              key={group.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {lang === 'fr' ? group.categoryFr : group.categoryEn || group.categoryFr}
                </h3>
                {(group.descriptionFr || group.descriptionEn) && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {lang === 'fr' ? group.descriptionFr : group.descriptionEn || group.descriptionFr}
                  </p>
                )}
              </div>
              <p className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 font-mono text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {group.items.join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Certifications Table */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {t.sections.certificationsTitle}
        </h2>
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0E1525]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="px-5 py-3.5">Certification</th>
                <th className="px-5 py-3.5">Institution</th>
                <th className="px-5 py-3.5 hidden sm:table-cell">Domaine</th>
                <th className="px-5 py-3.5 text-right">Preuve</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {certifications.map((cert) => {
                const url = safeUrl(cert.credentialUrl);
                return (
                  <tr key={cert.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {cert.title}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-400">
                      {cert.institution}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                      {cert.detail || '—'}
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-xs tabular-nums">
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#0284C7] dark:text-[#38BDF8] hover:underline"
                        >
                          Vérifier
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">{cert.year || 'CV'}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
