'use client';

import { useEffect, useState } from 'react';

import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import {
  listNewsletterContacts,
  removeNewsletterContact,
  type NewsletterContact,
} from '@/lib/leads-client';

/**
 * Liste des personnes qui acceptent de recevoir les actualités, avec un
 * export CSV à importer dans l'outil d'envoi (Brevo, Mailchimp…).
 */
export function NewsletterList() {
  const [contacts, setContacts] = useState<NewsletterContact[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [toRemove, setToRemove] = useState<NewsletterContact | null>(null);

  function load() {
    return listNewsletterContacts()
      .then((list) => {
        setContacts(list);
        setState('ready');
      })
      .catch((error) => {
        console.error('[admin] lecture des abonnés impossible', error);
        setState('error');
      });
  }

  useEffect(() => {
    void load();
  }, []);

  async function remove(email: string) {
    setContacts((current) => current.filter((contact) => contact.email !== email));
    try {
      await removeNewsletterContact(email);
    } catch (error) {
      console.error('[admin] désinscription impossible', error);
      await load();
    }
  }

  if (state === 'loading') {
    return <p className="text-ink-400">Chargement des abonnés…</p>;
  }

  if (state === 'error') {
    return (
      <p className="rounded-md bg-red-50 p-4 text-sm text-red-900">
        La liste n’a pas pu être chargée. Vérifiez votre connexion, puis rechargez la page.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-600">
          <span className="font-semibold text-ink-900">{contacts.length}</span>{' '}
          {contacts.length > 1 ? 'personnes acceptent' : 'personne accepte'} de recevoir vos
          actualités.
        </p>
        <button
          type="button"
          disabled={contacts.length === 0}
          onClick={() => downloadCsv(contacts)}
          className="rounded-md bg-ink-700 px-4 py-2 text-sm font-medium text-white hover:bg-ink-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Exporter les e-mails (CSV)
        </button>
      </div>

      {contacts.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-ink-200 bg-white p-10 text-center text-ink-500">
          Personne n’a encore accepté de recevoir les actualités.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-ink-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ink-200 bg-ink-50 text-xs uppercase tracking-wide text-ink-400">
              <tr>
                <th className="px-4 py-3 font-semibold">E-mail</th>
                <th className="px-4 py-3 font-semibold">Nom</th>
                <th className="px-4 py-3 font-semibold">Commune</th>
                <th className="px-4 py-3 font-semibold">Accord donné le</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {contacts.map((contact) => (
                <tr key={contact.email}>
                  <td className="px-4 py-3">
                    <a href={`mailto:${contact.email}`} className="text-leaf-700 underline">
                      {contact.email}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-ink-800">{contact.name}</td>
                  <td className="px-4 py-3 text-ink-800">{contact.city}</td>
                  <td className="px-4 py-3 text-ink-600">{formatDate(contact.consentAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setToRemove(contact)}
                      className="whitespace-nowrap rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={toRemove !== null}
        title="Supprimer de la newsletter ?"
        message={
          <>
            <strong>{toRemove?.email}</strong> ne figurera plus dans la liste ni dans
            l’export. Ses demandes éventuelles sont conservées.
          </>
        }
        confirmLabel="Supprimer"
        danger
        onCancel={() => setToRemove(null)}
        onConfirm={() => {
          const email = toRemove?.email;
          setToRemove(null);
          if (email) void remove(email);
        }}
      />
    </div>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Une cellule CSV : entre guillemets, guillemets internes doublés. */
function cell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

/**
 * Séparateur « ; » et BOM UTF-8 : Excel en français ouvre le fichier
 * correctement, accents compris. Brevo et Mailchimp l'acceptent aussi.
 */
function downloadCsv(contacts: NewsletterContact[]) {
  const lines = [
    ['E-mail', 'Nom', 'Commune', 'Date d’accord'].map(cell).join(';'),
    ...contacts.map((contact) =>
      [contact.email, contact.name, contact.city, contact.consentAt.slice(0, 10)]
        .map(cell)
        .join(';'),
    ),
  ];
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `newsletter-eco2bat-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
