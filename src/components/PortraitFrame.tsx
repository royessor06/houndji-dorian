import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { safeUrl } from '../lib/validation';

interface PortraitFrameProps {
  portraitUrl?: string;
  fullName: string;
}

export function PortraitFrame({ portraitUrl, fullName }: PortraitFrameProps) {
  const { t } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);
  const validUrl = safeUrl(portraitUrl);

  if (validUrl && !imgFailed) {
    return (
      <div className="aspect-[4/5] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#0E1525]">
        <img
          src={validUrl}
          alt={fullName}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="aspect-[4/5] w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] scientific-grid flex flex-col items-center justify-center p-8 text-center">
      <div className="w-24 h-24 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center mb-6 bg-slate-50 dark:bg-[#080D19]">
        <span className="font-display text-3xl font-semibold tracking-tight text-[#0284C7] dark:text-[#38BDF8]">
          RD
        </span>
      </div>
      <p className="font-display text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
        {t.sections.portraitPlaceholderTitle}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-[240px] mt-2">
        {t.sections.portraitPlaceholderSub}
      </p>
    </div>
  );
}
