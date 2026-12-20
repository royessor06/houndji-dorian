import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { contactMessageSchema, safeUrl } from '../lib/validation';
import { submitContactMessage } from '../services/firestoreService';
import { CONTACT_CATEGORIES } from '../types/models';

export function ContactPage() {
  const { t } = useLanguage();
  const { settings } = useSiteData();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [category, setCategory] = useState<string>(CONTACT_CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot spam trap
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsed = contactMessageSchema.safeParse({
      name,
      email,
      organization,
      category,
      subject,
      message,
      website,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Veuillez vérifier les champs saisis.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: parsed.data.name,
        email: parsed.data.email,
        organization: parsed.data.organization,
        category: parsed.data.category,
        subject: parsed.data.subject,
        message: parsed.data.message,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setOrganization('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setFormError(
        err instanceof Error
          ? 'L’enregistrement du message a échoué. Veuillez réessayer ou utiliser l’adresse e-mail directe.'
          : 'Erreur inattendue lors de l’envoi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const linkedin = safeUrl(settings.linkedinUrl);
  const github = safeUrl(settings.githubUrl);
  const xUrl = safeUrl(settings.xUrl);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
      <SeoHead
        title={`${t.sections.contactTitle} — ${settings.siteName}`}
        description={t.sections.contactSubtitle}
      />

      <header className="max-w-3xl mb-12">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          {t.sections.contactTitle}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
          {t.sections.contactSubtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Verified Contact Info */}
        <aside className="lg:col-span-4 space-y-8">
          <div className="space-y-5 pb-8 border-b border-slate-200 dark:border-slate-800">
            {settings.contactEmail && (
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">E-mail professionnel</p>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="font-mono text-sm text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#0284C7] dark:hover:text-[#38BDF8]"
                  >
                    {settings.contactEmail}
                  </a>
                </div>
              </div>
            )}
            {settings.showPhonePublicly && settings.contactPhone && (
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] mt-1 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Téléphone</p>
                  <p className="font-mono text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                    {settings.contactPhone}
                  </p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Localisation</p>
                <p className="text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                  {settings.locationLabel}
                </p>
              </div>
            </div>
          </div>

          {(linkedin || github || xUrl) && (
            <div className="space-y-3 pb-8 border-b border-slate-200 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Liens professionnels</p>
              <div className="flex flex-col space-y-2 text-sm">
                {linkedin && (
                  <a href={linkedin} target="_blank" rel="noreferrer" className="hover:text-[#0284C7] dark:hover:text-[#38BDF8]">
                    LinkedIn
                  </a>
                )}
                {github && (
                  <a href={github} target="_blank" rel="noreferrer" className="hover:text-[#0284C7] dark:hover:text-[#38BDF8]">
                    GitHub
                  </a>
                )}
                {xUrl && (
                  <a href={xUrl} target="_blank" rel="noreferrer" className="hover:text-[#0284C7] dark:hover:text-[#38BDF8]">
                    X / Twitter
                  </a>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Domaines d’intervention</p>
            <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
              {CONTACT_CATEGORIES.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Form backed by real Firestore persistence */}
        <div className="lg:col-span-8">
          {submitted ? (
            <div className="rounded-xl border border-[#0D9488]/40 bg-white dark:bg-[#0E1525] p-8 sm:p-10 space-y-4">
              <CheckCircle2 className="w-7 h-7 text-[#0D9488] dark:text-[#14B8A6]" />
              <h2 className="font-display text-2xl font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {t.contactForm.successTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                {t.contactForm.successBody}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 inline-flex px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Envoyer un autre message
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 sm:p-8 space-y-5"
              noValidate
            >
              {/* Hidden honeypot */}
              <div className="hidden" aria-hidden="true">
                <label>
                  Ne pas remplir
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.contactForm.name} *
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19] focus:outline-none focus:ring-2 focus:ring-[#0284C7] dark:focus:ring-[#38BDF8]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.contactForm.email} *
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19] focus:outline-none focus:ring-2 focus:ring-[#0284C7] dark:focus:ring-[#38BDF8]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.contactForm.organization}
                  </span>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19] focus:outline-none focus:ring-2 focus:ring-[#0284C7] dark:focus:ring-[#38BDF8]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.contactForm.category} *
                  </span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19] focus:outline-none focus:ring-2 focus:ring-[#0284C7] dark:focus:ring-[#38BDF8]"
                  >
                    {CONTACT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.contactForm.subject} *
                </span>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19] focus:outline-none focus:ring-2 focus:ring-[#0284C7] dark:focus:ring-[#38BDF8]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.contactForm.message} *
                </span>
                <textarea
                  required
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19] focus:outline-none focus:ring-2 focus:ring-[#0284C7] dark:focus:ring-[#38BDF8]"
                />
              </label>

              {formError && (
                <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
                  {formError}
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Enregistrement direct et chiffré dans la base Firestore privée.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {submitting ? t.contactForm.submitting : t.contactForm.submit}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
