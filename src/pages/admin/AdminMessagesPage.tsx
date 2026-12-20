import React, { useEffect, useState } from 'react';
import { ConfirmDeleteButton } from '../../components/ConfirmDeleteButton';
import {
  deleteContactMessage,
  fetchContactMessagesAdmin,
  updateMessageStatus,
} from '../../services/firestoreService';
import { ContactMessage, MessageStatus } from '../../types/models';

export function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setMessages(await fetchContactMessagesAdmin());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleStatus = async (id: string, status: MessageStatus) => {
    await updateMessageStatus(id, status);
    await load();
  };

  const handleDelete = async (id: string) => {
    await deleteContactMessage(id);
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Messages de contact</h1>
        <p className="text-sm text-slate-500 mt-1">
          Demandes de consulting et collaborations enregistrées depuis le formulaire public (accès strictement réservé à l’administrateur).
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Chargement…</p>
      ) : messages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">
          Aucun message reçu pour le moment.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <article
              key={m.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] p-6 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-500">
                    {m.category} · {m.email}
                    {m.organization ? ` · ${m.organization}` : ''}
                  </p>
                  <h2 className="font-display text-lg font-semibold mt-1">{m.subject}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">De : {m.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={m.status}
                    onChange={(e) => void handleStatus(m.id, e.target.value as MessageStatus)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#080D19]"
                  >
                    <option value="new">Nouveau</option>
                    <option value="read">Lu</option>
                    <option value="replied">Répondu</option>
                    <option value="archived">Archivé</option>
                  </select>
                  <ConfirmDeleteButton
                    onConfirm={() => handleDelete(m.id)}
                    ariaLabel={`Supprimer le message de ${m.name}`}
                  />
                </div>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                {m.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
