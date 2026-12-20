import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  INITIAL_CERTIFICATIONS,
  INITIAL_EXPERIENCES,
  INITIAL_PROFILE,
  INITIAL_SETTINGS,
  INITIAL_SKILLS,
} from '../data/cvData';
import { auth, db, handleFirestoreError, OperationType, storage } from '../lib/firebase';
import { makeSafeId } from '../lib/validation';
import {
  ActivityLog,
  ArticleItem,
  CertificationItem,
  ContactMessage,
  DatasetConfig,
  ExperienceItem,
  MediaAsset,
  MediaFolder,
  MessageStatus,
  ProfileConfig,
  ProjectItem,
  SiteSettings,
  SkillGroup,
} from '../types/models';

// ------------------------------------------------------------
// Activity Logger
// ------------------------------------------------------------
export async function logAdminActivity(action: string, entityType: string, entityId = ''): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const id = makeSafeId('act');
  try {
    await setDoc(doc(db, 'activityLogs', id), {
      action: action.slice(0, 220),
      entityType: entityType.slice(0, 60),
      entityId: entityId.slice(0, 140),
      actorUid: user.uid,
      actorEmail: (user.email || '').slice(0, 200),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    // Do not break the primary admin workflow if logging encounters an issue
    console.warn('Activity log skipped:', err);
  }
}

// ------------------------------------------------------------
// Site Config (Profile & Settings)
// ------------------------------------------------------------
export async function fetchProfile(): Promise<ProfileConfig> {
  const path = 'siteConfig/profile';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'profile'));
    if (snap.exists()) {
      return { ...INITIAL_PROFILE, ...(snap.data() as Partial<ProfileConfig>) };
    }
    return INITIAL_PROFILE;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveProfile(data: Omit<ProfileConfig, 'updatedAt' | 'updatedBy'>): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const path = 'siteConfig/profile';
  try {
    await setDoc(doc(db, 'siteConfig', 'profile'), {
      ...data,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    await logAdminActivity('Profil professionnel mis à jour', 'profile', 'profile');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchSettings(): Promise<SiteSettings> {
  const path = 'siteConfig/settings';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'settings'));
    if (snap.exists()) {
      return { ...INITIAL_SETTINGS, ...(snap.data() as Partial<SiteSettings>) };
    }
    return INITIAL_SETTINGS;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSettings(data: Omit<SiteSettings, 'updatedAt' | 'updatedBy'>): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const path = 'siteConfig/settings';
  try {
    await setDoc(doc(db, 'siteConfig', 'settings'), {
      ...data,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    await logAdminActivity('Paramètres du site mis à jour', 'settings', 'settings');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ------------------------------------------------------------
// Experiences / Education / Leadership
// ------------------------------------------------------------
export async function fetchExperiences(): Promise<ExperienceItem[]> {
  const path = 'experiences';
  try {
    const q = query(
      collection(db, path),
      where('kind', 'in', ['education', 'experience', 'leadership']),
      limit(50)
    );
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_EXPERIENCES;
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ExperienceItem, 'id'>) }));
    return rows.sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveExperience(
  item: Omit<ExperienceItem, 'createdAt' | 'updatedAt' | 'updatedBy'>,
  isNew: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const id = item.id || makeSafeId('exp');
  const path = `experiences/${id}`;
  const { id: _ignore, ...payload } = item;
  try {
    if (isNew) {
      await setDoc(doc(db, 'experiences', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      await logAdminActivity(`Ajout parcours : ${item.roleFr}`, 'experience', id);
    } else {
      const { createdAt: _c, updatedAt: _u, updatedBy: _b, ...updatable } = payload as ExperienceItem;
      await updateDoc(doc(db, 'experiences', id), {
        ...updatable,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      await logAdminActivity(`Modification parcours : ${item.roleFr}`, 'experience', id);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteExperience(id: string): Promise<void> {
  const path = `experiences/${id}`;
  try {
    await deleteDoc(doc(db, 'experiences', id));
    await logAdminActivity('Suppression élément parcours', 'experience', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------
// Skills
// ------------------------------------------------------------
export async function fetchSkills(): Promise<SkillGroup[]> {
  const path = 'skills';
  try {
    const q = query(collection(db, path), where('order', '>=', 0), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_SKILLS;
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SkillGroup, 'id'>) }))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSkillGroup(
  item: Omit<SkillGroup, 'createdAt' | 'updatedAt' | 'updatedBy'>,
  isNew: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const id = item.id || makeSafeId('skill');
  const path = `skills/${id}`;
  const { id: _ignore, ...payload } = item;
  try {
    if (isNew) {
      await setDoc(doc(db, 'skills', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      await logAdminActivity(`Ajout groupe de compétences : ${item.categoryFr}`, 'skill', id);
    } else {
      const { createdAt: _c, updatedAt: _u, updatedBy: _b, ...updatable } = payload as SkillGroup;
      await updateDoc(doc(db, 'skills', id), {
        ...updatable,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      await logAdminActivity(`Modification compétences : ${item.categoryFr}`, 'skill', id);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteSkillGroup(id: string): Promise<void> {
  const path = `skills/${id}`;
  try {
    await deleteDoc(doc(db, 'skills', id));
    await logAdminActivity('Suppression groupe compétences', 'skill', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------
// Certifications
// ------------------------------------------------------------
export async function fetchCertifications(): Promise<CertificationItem[]> {
  const path = 'certifications';
  try {
    const q = query(collection(db, path), where('order', '>=', 0), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) return INITIAL_CERTIFICATIONS;
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<CertificationItem, 'id'>) }))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCertification(
  item: Omit<CertificationItem, 'createdAt' | 'updatedAt' | 'updatedBy'>,
  isNew: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const id = item.id || makeSafeId('cert');
  const path = `certifications/${id}`;
  const { id: _ignore, ...payload } = item;
  try {
    if (isNew) {
      await setDoc(doc(db, 'certifications', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      await logAdminActivity(`Ajout certification : ${item.title}`, 'certification', id);
    } else {
      const { createdAt: _c, updatedAt: _u, updatedBy: _b, ...updatable } = payload as CertificationItem;
      await updateDoc(doc(db, 'certifications', id), {
        ...updatable,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
      await logAdminActivity(`Modification certification : ${item.title}`, 'certification', id);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCertification(id: string): Promise<void> {
  const path = `certifications/${id}`;
  try {
    await deleteDoc(doc(db, 'certifications', id));
    await logAdminActivity('Suppression certification', 'certification', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Explicit one-click seed from CV into Firestore (only triggered by admin button!)
export async function seedCVDataToFirestore(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  try {
    // Detect existing documents so re-running initialization uses `update`
    // and preserves immutable `createdAt` timestamps enforced by firestore.rules.
    const [profileSnap, expSnap, skillSnap, certSnap] = await Promise.all([
      getDoc(doc(db, 'siteConfig', 'profile')),
      getDocs(
        query(
          collection(db, 'experiences'),
          where('kind', 'in', ['education', 'experience', 'leadership']),
          limit(50)
        )
      ),
      getDocs(query(collection(db, 'skills'), where('order', '>=', 0), limit(50))),
      getDocs(query(collection(db, 'certifications'), where('order', '>=', 0), limit(50))),
    ]);

    const existingExpIds = new Set(expSnap.docs.map((d) => d.id));
    const existingSkillIds = new Set(skillSnap.docs.map((d) => d.id));
    const existingCertIds = new Set(certSnap.docs.map((d) => d.id));

    const existingProfile = profileSnap.exists()
      ? (profileSnap.data() as Partial<ProfileConfig>)
      : null;

    const batch = writeBatch(db);
    batch.set(doc(db, 'siteConfig', 'profile'), {
      ...INITIAL_PROFILE,
      ...(existingProfile?.portraitUrl ? { portraitUrl: existingProfile.portraitUrl } : {}),
      ...(existingProfile?.cvUrl ? { cvUrl: existingProfile.cvUrl } : {}),
      ...(existingProfile?.cvLabel ? { cvLabel: existingProfile.cvLabel } : {}),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(doc(db, 'siteConfig', 'settings'), {
      ...INITIAL_SETTINGS,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    for (const exp of INITIAL_EXPERIENCES) {
      const { id, ...rest } = exp;
      const expRef = doc(db, 'experiences', id);
      if (existingExpIds.has(id)) {
        batch.update(expRef, {
          ...rest,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      } else {
        batch.set(expRef, {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      }
    }
    for (const skill of INITIAL_SKILLS) {
      const { id, ...rest } = skill;
      const skillRef = doc(db, 'skills', id);
      if (existingSkillIds.has(id)) {
        batch.update(skillRef, {
          ...rest,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      } else {
        batch.set(skillRef, {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      }
    }
    for (const cert of INITIAL_CERTIFICATIONS) {
      const { id, ...rest } = cert;
      const certRef = doc(db, 'certifications', id);
      if (existingCertIds.has(id)) {
        batch.update(certRef, {
          ...rest,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      } else {
        batch.set(certRef, {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      }
    }
    await batch.commit();
    await logAdminActivity('Initialisation complète des données du CV dans Firestore', 'profile', 'cv-seed');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-cv-seed');
  }
}

// ------------------------------------------------------------
// Projects (NO fake projects — empty until admin adds real ones)
// ------------------------------------------------------------
export async function fetchPublishedProjects(): Promise<ProjectItem[]> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllProjectsAdmin(): Promise<ProjectItem[]> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) }))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchProjectBySlug(slug: string): Promise<ProjectItem | null> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      where('slug', '==', slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...(d.data() as Omit<ProjectItem, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProject(
  project: Omit<ProjectItem, 'id' | 'authorUid' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const id = existingId || makeSafeId('proj');
  const path = `projects/${id}`;
  try {
    if (!existingId) {
      await setDoc(doc(db, 'projects', id), {
        ...project,
        authorUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(`Projet créé : ${project.title}`, 'project', id);
    } else {
      await updateDoc(doc(db, 'projects', id), {
        ...project,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(`Projet modifié : ${project.title}`, 'project', id);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
    await logAdminActivity('Projet supprimé', 'project', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------
// Blog Articles (NO fake articles — empty until admin writes real ones)
// ------------------------------------------------------------
export async function fetchPublishedArticles(): Promise<ArticleItem[]> {
  const path = 'articles';
  try {
    const q = query(collection(db, path), where('status', '==', 'published'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ArticleItem, 'id'>) }))
      .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllArticlesAdmin(): Promise<ArticleItem[]> {
  const path = 'articles';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ArticleItem, 'id'>) }))
      .sort((a, b) => (b.publishedAt || b.slug).localeCompare(a.publishedAt || a.slug));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchArticleBySlug(slug: string): Promise<ArticleItem | null> {
  const path = 'articles';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      where('slug', '==', slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...(d.data() as Omit<ArticleItem, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveArticle(
  article: Omit<ArticleItem, 'id' | 'authorUid' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const id = existingId || makeSafeId('art');
  const path = `articles/${id}`;
  try {
    if (!existingId) {
      await setDoc(doc(db, 'articles', id), {
        ...article,
        authorUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(`Article créé : ${article.title}`, 'article', id);
    } else {
      await updateDoc(doc(db, 'articles', id), {
        ...article,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(`Article modifié : ${article.title}`, 'article', id);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteArticle(id: string): Promise<void> {
  const path = `articles/${id}`;
  try {
    await deleteDoc(doc(db, 'articles', id));
    await logAdminActivity('Article supprimé', 'article', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------
// Data Lab Datasets
// ------------------------------------------------------------
export async function fetchPublicDatasets(): Promise<DatasetConfig[]> {
  const path = 'datasets';
  try {
    const q = query(collection(db, path), where('visibility', '==', 'public'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DatasetConfig, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchDatasetByIdPublic(id: string): Promise<DatasetConfig | null> {
  const path = `datasets/${id}`;
  try {
    const snap = await getDoc(doc(db, 'datasets', id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<DatasetConfig, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllDatasetsAdmin(): Promise<DatasetConfig[]> {
  const path = 'datasets';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DatasetConfig, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDataset(
  dataset: Omit<DatasetConfig, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const id = existingId || makeSafeId('ds');
  const path = `datasets/${id}`;
  // Firestore document size guard: cap stored rows at 250
  const boundedRows = dataset.rows.slice(0, 250);
  const payload = { ...dataset, rows: boundedRows };
  try {
    if (!existingId) {
      await setDoc(doc(db, 'datasets', id), {
        ...payload,
        ownerUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(`Jeu de données créé : ${dataset.title}`, 'dataset', id);
    } else {
      await updateDoc(doc(db, 'datasets', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(`Jeu de données modifié : ${dataset.title}`, 'dataset', id);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteDataset(id: string): Promise<void> {
  const path = `datasets/${id}`;
  try {
    await deleteDoc(doc(db, 'datasets', id));
    await logAdminActivity('Jeu de données supprimé', 'dataset', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------
// Media Library (Firebase Storage + Firestore metadata)
// ------------------------------------------------------------
export async function fetchMediaAssets(): Promise<MediaAsset[]> {
  const path = 'media';
  try {
    const q = query(
      collection(db, path),
      where('folder', 'in', ['images', 'documents', 'portraits', 'projets', 'blog']),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaAsset, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function uploadMediaFile(
  file: File,
  folder: MediaFolder,
  altText = ''
): Promise<MediaAsset> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const maxBytes = 20 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('La taille du fichier dépasse la limite de 20 Mo.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  const storagePath = `uploads/${folder}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file, { contentType: file.type || 'application/octet-stream' });
  const url = await getDownloadURL(storageRef);

  const id = makeSafeId('med');
  const assetData = {
    name: file.name.slice(0, 180),
    url,
    storagePath,
    mimeType: (file.type || 'application/octet-stream').slice(0, 120),
    sizeBytes: file.size,
    folder,
    altText: altText.slice(0, 240),
    uploadedBy: uid,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'media', id), assetData);
    await logAdminActivity(`Fichier téléversé : ${file.name}`, 'media', id);
    return { id, ...assetData };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `media/${id}`);
  }
}

export async function registerExternalMedia(
  name: string,
  url: string,
  folder: MediaFolder,
  mimeType: string,
  altText = ''
): Promise<MediaAsset> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentification requise.');
  const id = makeSafeId('med');
  const assetData = {
    name: name.slice(0, 180),
    url: url.slice(0, 800),
    storagePath: '',
    mimeType: mimeType.slice(0, 120),
    sizeBytes: 0,
    folder,
    altText: altText.slice(0, 240),
    uploadedBy: uid,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'media', id), assetData);
    await logAdminActivity(`Ressource externe enregistrée : ${name}`, 'media', id);
    return { id, ...assetData };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `media/${id}`);
  }
}

export async function deleteMediaAsset(asset: MediaAsset): Promise<void> {
  const path = `media/${asset.id}`;
  if (asset.storagePath) {
    try {
      await deleteObject(ref(storage, asset.storagePath));
    } catch (err) {
      console.warn('Storage object removal skipped:', err);
    }
  }
  try {
    await deleteDoc(doc(db, 'media', asset.id));
    await logAdminActivity(`Média supprimé : ${asset.name}`, 'media', asset.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------
// Contact Messages (Public CREATE only; Admin READ/UPDATE/DELETE)
// ------------------------------------------------------------
export async function submitContactMessage(payload: {
  name: string;
  email: string;
  organization?: string;
  category: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = makeSafeId('msg');
  const path = `contactMessages/${id}`;
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: payload.name.trim().slice(0, 140),
      email: payload.email.trim().slice(0, 200),
      organization: (payload.organization || '').trim().slice(0, 160),
      category: payload.category.trim().slice(0, 100),
      subject: payload.subject.trim().slice(0, 200),
      message: payload.message.trim().slice(0, 4000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchContactMessagesAdmin(): Promise<ContactMessage[]> {
  const path = 'contactMessages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMessageStatus(id: string, status: MessageStatus): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status });
    await logAdminActivity(`Statut message mis à jour : ${status}`, 'message', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessage(id: string): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await deleteDoc(doc(db, 'contactMessages', id));
    await logAdminActivity('Message de contact supprimé', 'message', id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------
// Activity Logs
// ------------------------------------------------------------
export async function fetchActivityLogs(): Promise<ActivityLog[]> {
  const path = 'activityLogs';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLog, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
