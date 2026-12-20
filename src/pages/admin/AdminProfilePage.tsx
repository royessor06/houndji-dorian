import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import {
  deleteCertification,
  deleteExperience,
  deleteSkillGroup,
  saveCertification,
  saveExperience,
  saveProfile,
  saveSkillGroup,
  uploadMediaFile,
} from '../../services/firestoreService';
import {
  CertificationItem,
  ExperienceItem,
  ExperienceKind,
  ProfileConfig,
  SkillGroup,
} from '../../types/models';

type ProfileTab = 'bio' | 'experiences' | 'skills' | 'certs';

export function AdminProfilePage() {
  const { profile, experiences, skills, certifications, refreshSiteData } = useSiteData();
  const [tab, setTab] = useState<ProfileTab>('bio');
  const [form, setForm] = useState<ProfileConfig>(profile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Experience quick form
  const [expEdit, setExpEdit] = useState<ExperienceItem | null>(null);
  const [expIsNew, setExpIsNew] = useState(false);

  // Skill quick form
  const [skillEdit, setSkillEdit] = useState<SkillGroup | null>(null);
  const [skillIsNew, setSkillIsNew] = useState(false);

  // Certification quick form
  const [certEdit, setCertEdit] = useState<CertificationItem | null>(null);
  const [certIsNew, setCertIsNew] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const { updatedAt: _u, updatedBy: _b, ...clean } = form;
      await saveProfile(clean);
      await refreshSiteData();
      setFeedback('Profil enregistré avec succès.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (file: File, target: 'portrait' | 'cv') => {
    setUploading(true);
    setFeedback(null);
    try {
      const asset = await uploadMediaFile(file, target === 'cv' ? 'documents' : 'portraits', file.name);
      setForm((prev) => ({
        ...prev,
        ...(target === 'portrait' ? { portraitUrl: asset.url } : { cvUrl: asset.url, cvLabel: file.name }),
      }));
      setFeedback('Fichier téléversé. Pensez à cliquer sur « Enregistrer le profil ».');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Erreur de téléversement.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveExp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expEdit) return;
    const cleaned: ExperienceItem = {
      ...expEdit,
      bulletsFr: expEdit.bulletsFr.map((s) => s.trim()).filter(Boolean),
      bulletsEn: (expEdit.bulletsEn || []).map((s) => s.trim()).filter(Boolean),
    };
    await saveExperience(cleaned, expIsNew);
    setExpEdit(null);
    await refreshSiteData();
    setFeedback('Élément du parcours enregistré.');
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillEdit) return;
    await saveSkillGroup(skillEdit, skillIsNew);
    setSkillEdit(null);
    await refreshSiteData();
    setFeedback('Groupe de compétences enregistré.');
  };

  const handleSaveCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certEdit) return;
    await saveCertification(certEdit, certIsNew);
    setCertEdit(null);
    await refreshSiteData();
    setFeedback('Certification enregistrée.');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Profil &amp; CV</h1>
        <p className="text-sm text-slate-500 mt-1">
          Mettez à jour la biographie, le portrait authentique, le CV PDF, le parcours, les compétences et les certifications.
        </p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 dark:border-slate-800 pb-2">
        {([
          ['bio', 'Biographie & CV'],
          ['experiences', 'Parcours'],
          ['skills', 'Compétences'],
          ['certs', 'Certifications'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap ${
              tab === id
                ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#080D19]'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="rounded-lg border border-[#0D9488]/40 bg-[#0D9488]/10 px-4 py-3 text-sm text-[#0D9488] dark:text-[#14B8A6]">
          {feedback}
        </div>
      )}

      {/* TAB: BIO & CV */}
      {tab === 'bio' && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="text-xs font-medium">Nom complet</span>
              <input type="text" value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Localisation</span>
              <input type="text" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Titre professionnel (FR)</span>
              <input type="text" value={form.titleFr} onChange={(e) => setForm((p) => ({ ...p, titleFr: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
            </label>
            <label className="space-y-1">
              <span className="text-xs font-medium">Distinction (FR)</span>
              <input type="text" value={form.distinctionFr} onChange={(e) => setForm((p) => ({ ...p, distinctionFr: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium">Accroche principale (FR)</span>
            <input type="text" value={form.headlineFr} onChange={(e) => setForm((p) => ({ ...p, headlineFr: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium">Biographie complète (FR)</span>
            <textarea rows={6} value={form.bioFr} onChange={(e) => setForm((p) => ({ ...p, bioFr: e.target.value }))} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium">Points clés du profil (FR, un par ligne)</span>
              <textarea
                rows={4}
                value={(form.highlightsFr || []).join('\n')}
                onChange={(e) => setForm((p) => ({ ...p, highlightsFr: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium">Points clés du profil (EN, un par ligne)</span>
              <textarea
                rows={4}
                value={(form.highlightsEn || []).join('\n')}
                onChange={(e) => setForm((p) => ({ ...p, highlightsEn: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <span className="text-xs font-medium">Portrait authentique (URL ou téléversement)</span>
              <div className="flex gap-2">
                <input type="text" value={form.portraitUrl} onChange={(e) => setForm((p) => ({ ...p, portraitUrl: e.target.value }))} className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
                <label className="inline-flex items-center px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFileUpload(f, 'portrait'); }} />
                </label>
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-medium">CV téléchargeable PDF</span>
              <div className="flex gap-2">
                <input type="text" value={form.cvUrl} onChange={(e) => setForm((p) => ({ ...p, cvUrl: e.target.value }))} className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
                <label className="inline-flex items-center px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <input type="file" accept="application/pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFileUpload(f, 'cv'); }} />
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium disabled:opacity-50"
            >
              {saving ? 'Enregistrement…' : 'Enregistrer le profil'}
            </button>
          </div>
        </form>
      )}

      {/* TAB: EXPERIENCES */}
      {tab === 'experiences' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setExpIsNew(true);
                setExpEdit({
                  id: '',
                  kind: 'experience',
                  roleFr: '',
                  roleEn: '',
                  organization: '',
                  department: '',
                  location: '',
                  periodLabel: '',
                  summaryFr: '',
                  summaryEn: '',
                  bulletsFr: [],
                  bulletsEn: [],
                  distinction: '',
                  order: experiences.length + 1,
                });
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Ajouter une entrée
            </button>
          </div>

          {expEdit && (
            <form onSubmit={handleSaveExp} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <select value={expEdit.kind} onChange={(e) => setExpEdit({ ...expEdit, kind: e.target.value as ExperienceKind })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]">
                  <option value="education">Formation</option>
                  <option value="experience">Expérience</option>
                  <option value="leadership">Leadership</option>
                </select>
                <input required placeholder="Intitulé / rôle" value={expEdit.roleFr} onChange={(e) => setExpEdit({ ...expEdit, roleFr: e.target.value })} className="md:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input required placeholder="Organisation" value={expEdit.organization} onChange={(e) => setExpEdit({ ...expEdit, organization: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
                <input required placeholder="Période (ex. 2023 – 2026)" value={expEdit.periodLabel} onChange={(e) => setExpEdit({ ...expEdit, periodLabel: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
                <input placeholder="Lieu" value={expEdit.location} onChange={(e) => setExpEdit({ ...expEdit, location: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
              </div>
              <input
                placeholder="Distinction (optionnel, ex. Major de promotion 2026)"
                value={expEdit.distinction || ''}
                onChange={(e) => setExpEdit({ ...expEdit, distinction: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
              />
              <textarea rows={2} placeholder="Résumé" value={expEdit.summaryFr} onChange={(e) => setExpEdit({ ...expEdit, summaryFr: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <textarea
                  rows={4}
                  placeholder="Points détaillés FR (un par ligne)"
                  value={expEdit.bulletsFr.join('\n')}
                  onChange={(e) => setExpEdit({ ...expEdit, bulletsFr: e.target.value.split('\n') })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
                />
                <textarea
                  rows={4}
                  placeholder="Points détaillés EN (un par ligne)"
                  value={(expEdit.bulletsEn || []).join('\n')}
                  onChange={(e) => setExpEdit({ ...expEdit, bulletsEn: e.target.value.split('\n') })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setExpEdit(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700">Annuler</button>
                <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] font-medium">Enregistrer</button>
              </div>
            </form>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] divide-y divide-slate-200 dark:divide-slate-800">
            {experiences.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-500">{item.kind} · {item.periodLabel}</p>
                  <p className="font-medium text-sm">{item.roleFr}</p>
                  <p className="text-xs text-slate-500">{item.organization}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button type="button" onClick={() => { setExpIsNew(false); setExpEdit(item); }} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-4 h-4" /></button>
                  <button type="button" onClick={async () => { await deleteExperience(item.id); await refreshSiteData(); }} className="p-1.5 rounded text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: SKILLS */}
      {tab === 'skills' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setSkillIsNew(true);
                setSkillEdit({
                  id: '',
                  categoryFr: '',
                  categoryEn: '',
                  descriptionFr: '',
                  descriptionEn: '',
                  items: [],
                  order: skills.length + 1,
                });
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Ajouter un groupe
            </button>
          </div>

          {skillEdit && (
            <form onSubmit={handleSaveSkill} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-4">
              <input required placeholder="Nom de la catégorie" value={skillEdit.categoryFr} onChange={(e) => setSkillEdit({ ...skillEdit, categoryFr: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
              <input placeholder="Outils / compétences (séparés par des virgules)" value={skillEdit.items.join(', ')} onChange={(e) => setSkillEdit({ ...skillEdit, items: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSkillEdit(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700">Annuler</button>
                <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] font-medium">Enregistrer</button>
              </div>
            </form>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] divide-y divide-slate-200 dark:divide-slate-800">
            {skills.map((s) => (
              <div key={s.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-sm">{s.categoryFr}</p>
                  <p className="text-xs font-mono text-slate-500">{s.items.join(' · ')}</p>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => { setSkillIsNew(false); setSkillEdit(s); }} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-4 h-4" /></button>
                  <button type="button" onClick={async () => { await deleteSkillGroup(s.id); await refreshSiteData(); }} className="p-1.5 rounded text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CERTIFICATIONS */}
      {tab === 'certs' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setCertIsNew(true);
                setCertEdit({
                  id: '',
                  institution: '',
                  title: '',
                  detail: '',
                  year: '',
                  credentialUrl: '',
                  order: certifications.length + 1,
                });
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Ajouter une certification
            </button>
          </div>

          {certEdit && (
            <form onSubmit={handleSaveCert} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input required placeholder="Intitulé" value={certEdit.title} onChange={(e) => setCertEdit({ ...certEdit, title: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
                <input required placeholder="Institution" value={certEdit.institution} onChange={(e) => setCertEdit({ ...certEdit, institution: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input placeholder="Année (optionnel)" value={certEdit.year} onChange={(e) => setCertEdit({ ...certEdit, year: e.target.value })} className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
                <input type="url" placeholder="Lien de vérification (optionnel)" value={certEdit.credentialUrl} onChange={(e) => setCertEdit({ ...certEdit, credentialUrl: e.target.value })} className="px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setCertEdit(null)} className="px-4 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700">Annuler</button>
                <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] font-medium">Enregistrer</button>
              </div>
            </form>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] divide-y divide-slate-200 dark:divide-slate-800">
            {certifications.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-sm">{c.title}</p>
                  <p className="text-xs text-slate-500">{c.institution}</p>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => { setCertIsNew(false); setCertEdit(c); }} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="w-4 h-4" /></button>
                  <button type="button" onClick={async () => { await deleteCertification(c.id); await refreshSiteData(); }} className="p-1.5 rounded text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
