import React, { useEffect, useState } from 'react';
import { Check, Copy, FileText, Upload } from 'lucide-react';
import { ConfirmDeleteButton } from '../../components/ConfirmDeleteButton';
import {
  deleteMediaAsset,
  fetchMediaAssets,
  registerExternalMedia,
  uploadMediaFile,
} from '../../services/firestoreService';
import { MediaAsset, MediaFolder } from '../../types/models';

const FOLDERS: MediaFolder[] = ['images', 'portraits', 'projets', 'blog', 'documents'];

export function AdminMediaPage() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [folder, setFolder] = useState<MediaFolder>('images');
  const [filterFolder, setFilterFolder] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [extName, setExtName] = useState('');
  const [extUrl, setExtUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setAssets(await fetchMediaAssets());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      await uploadMediaFile(file, folder, file.name);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du téléversement.');
    } finally {
      setUploading(false);
    }
  };

  const handleRegisterExternal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extName.trim() || !extUrl.trim()) return;
    setError(null);
    try {
      await registerExternalMedia(
        extName.trim(),
        extUrl.trim(),
        folder,
        extUrl.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/url',
        extName.trim()
      );
      setExtName('');
      setExtUrl('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’enregistrer cette URL.');
    }
  };

  const handleCopy = async (asset: MediaAsset) => {
    await navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleDelete = async (asset: MediaAsset) => {
    await deleteMediaAsset(asset);
    await load();
  };

  const visible =
    filterFolder === 'all' ? assets : assets.filter((a) => a.folder === filterFolder);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Médiathèque</h1>
        <p className="text-sm text-slate-500 mt-1">
          Centralisez les images, portraits, visuels de projets et rapports PDF hébergés sur Firebase Storage.
        </p>
      </div>

      {/* Upload & External URL Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold">Téléverser un fichier</h2>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value as MediaFolder)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
            >
              {FOLDERS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] dark:bg-[#38BDF8] text-white dark:text-[#080D19] text-sm font-medium cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploading ? 'Téléversement…' : 'Choisir un fichier'}
              <input type="file" onChange={handleUpload} className="hidden" />
            </label>
          </div>
          <p className="text-xs text-slate-500">Images (PNG, JPG, WebP) ou documents PDF jusqu’à 20 Mo.</p>
        </div>

        <form
          onSubmit={handleRegisterExternal}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-3"
        >
          <h2 className="font-display text-base font-semibold">Ajouter une URL externe</h2>
          <input
            type="text"
            placeholder="Nom de la ressource"
            value={extName}
            onChange={(e) => setExtName(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
          />
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="https://..."
              value={extUrl}
              onChange={(e) => setExtUrl(e.target.value)}
              className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#080D19]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
            >
              Ajouter
            </button>
          </div>
        </form>
      </div>

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {/* Folder Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => setFilterFolder('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
            filterFolder === 'all'
              ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#080D19]'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
          }`}
        >
          Tous ({assets.length})
        </button>
        {FOLDERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilterFolder(f)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg ${
              filterFolder === f
                ? 'bg-[#0F172A] text-white dark:bg-[#F8FAFC] dark:text-[#080D19]'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Chargement…</p>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">
          Aucun média dans ce dossier.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((asset) => {
            const isImage = asset.mimeType.startsWith('image/');
            return (
              <div
                key={asset.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-slate-100 dark:bg-[#080D19] flex items-center justify-center overflow-hidden">
                  {isImage ? (
                    <img
                      src={asset.url}
                      alt={asset.altText || asset.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FileText className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm font-medium truncate">{asset.name}</p>
                    <p className="text-xs font-mono text-slate-500">
                      {asset.folder}
                      {asset.sizeBytes ? ` · ${(asset.sizeBytes / 1024).toFixed(0)} Ko` : ''}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                    <button
                      type="button"
                      onClick={() => void handleCopy(asset)}
                      className="inline-flex items-center gap-1 text-xs text-[#0284C7] dark:text-[#38BDF8]"
                    >
                      {copiedId === asset.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === asset.id ? 'Copié' : 'Copier URL'}
                    </button>
                    <ConfirmDeleteButton
                      onConfirm={() => handleDelete(asset)}
                      ariaLabel={`Supprimer ${asset.name}`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
