import React from 'react';
import { Link } from 'react-router-dom';
import { Download, ArrowRight } from 'lucide-react';
import { PortraitFrame } from '../components/PortraitFrame';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { safeUrl } from '../lib/validation';

export function AboutPage() {
  const { lang, t } = useLanguage();
  const { profile, settings } = useSiteData();

  const bio = (lang === 'fr' ? profile.bioFr : profile.bioEn || profile.bioFr)
    .split('\n\n')
    .filter(Boolean);
  const highlights = lang === 'fr' ? profile.highlightsFr : profile.highlightsEn;
  const cvHref = safeUrl(profile.cvUrl) || '/assets/aistudio/CV_HOUNDJI_Ronel_Dorian_66f9cd2e.pdf';

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
      <SeoHead
        title={`${t.sections.aboutTitle} — ${settings.siteName}`}
        description={lang === 'fr' ? profile.heroSummaryFr : profile.heroSummaryEn}
      />

      <div className="max-w-3xl mb-12">
        <p className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] mb-3">
          {lang === 'fr' ? profile.distinctionFr : profile.distinctionEn}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {t.sections.aboutTitle}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          {t.sections.aboutSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Authentic Replaceable Portrait Slot */}
        <div className="lg:col-span-4 space-y-6">
          <PortraitFrame portraitUrl={profile.portraitUrl} fullName={profile.fullName} />
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-sm">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Nom complet</p>
              <p className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">{profile.fullName}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Localisation</p>
              <p className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">{profile.location}</p>
            </div>
            <div className="pt-2 flex flex-col gap-2">
              <a
                href={cvHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <Download className="w-4 h-4" />
                {t.actions.downloadCv}
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                {t.actions.contactMe}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Biography & Key Highlights */}
        <div className="lg:col-span-8 space-y-12">
          <div className="space-y-5 max-w-[68ch]">
            {bio.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-base text-slate-700 dark:text-slate-300 leading-[1.75]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="pt-8 border-t border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-5">
              {t.sections.highlightsTitle}
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              {highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pb-3 border-b border-slate-200/70 dark:border-slate-800/70"
                >
                  <span className="font-mono text-xs text-[#0284C7] dark:text-[#38BDF8] mr-2 tabular-nums">
                    0{idx + 1}.
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 pt-8 border-t border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-4">
                {t.sections.languagesTitle}
              </h2>
              <div className="space-y-3">
                {profile.languages.map((language, idx) => (
                  <div
                    key={idx}
                    className="flex items-baseline justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800/70 text-sm"
                  >
                    <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                      {lang === 'fr' ? language.nameFr : language.nameEn}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'fr' ? language.levelFr : language.levelEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-4">
                {t.sections.interestsTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {lang === 'fr' ? profile.interestsFr : profile.interestsEn}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
