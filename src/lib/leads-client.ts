'use client';

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

import { collections, getDb } from './firebase/client';
import type { Lead, LeadInput, LeadStatus } from './leads';

/**
 * Accès aux demandes de contact depuis le navigateur.
 *
 * Ce que chaque appel a le droit de faire est décidé par `firestore.rules` :
 * le dépôt est public, tout le reste exige d'être authentifié. Une erreur `permission-denied` ici signifie
 * que les règles ont refusé — pas qu'il y a un bug côté client.
 */

function toIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  // `serverTimestamp()` est null le temps que l'écriture revienne du serveur.
  return new Date().toISOString();
}

// Le dépôt d'une demande depuis le formulaire public vit dans `public-store` :
// il ne doit pas embarquer le SDK complet chez chaque visiteur.

/** Liste des demandes, les plus récentes d'abord. Réservé au back-office. */
export async function listLeads(): Promise<Lead[]> {
  const snapshot = await getDocs(
    query(
      collection(getDb(), collections.leads),
      orderBy('createdAt', 'desc'),
      limit(300),
    ),
  );

  return snapshot.docs.map((entry) => {
    const data = entry.data();
    return {
      id: entry.id,
      name: data.name,
      email: data.email,
      phone: data.phone ?? '',
      prestation: data.prestation,
      propertyType: data.propertyType,
      city: data.city,
      deadline: data.deadline,
      message: data.message ?? '',
      newsletter: data.newsletter === true,
      status: (data.status ?? 'nouveau') as LeadStatus,
      note: data.note ?? '',
      createdAt: toIso(data.createdAt),
      updatedAt: data.updatedAt ? toIso(data.updatedAt) : undefined,
      consentAt: toIso(data.consentAt),
    } satisfies Lead;
  });
}

export interface NewsletterContact {
  email: string;
  name: string;
  city: string;
  /** Date de la demande où l'accord a été donné (la plus récente). */
  consentAt: string;
}

/**
 * Personnes ayant accepté les actualités, une ligne par e-mail.
 *
 * Pas de `orderBy` dans la requête : avec le filtre, il exigerait un index
 * composite. Le tri se fait ici, le volume est faible.
 */
export async function listNewsletterContacts(): Promise<NewsletterContact[]> {
  // Inscrits dont la demande existe encore, plus ceux conservés après la
  // suppression de leur demande (voir `deleteLead`).
  const [fromLeads, kept] = await Promise.all([
    getDocs(query(collection(getDb(), collections.leads), where('newsletter', '==', true))),
    getDocs(collection(getDb(), collections.newsletter)),
  ]);

  const byEmail = new Map<string, NewsletterContact>();
  for (const entry of [...fromLeads.docs, ...kept.docs]) {
    const data = entry.data();
    const email = String(data.email ?? '').trim().toLowerCase();
    if (!email) continue;
    const contact: NewsletterContact = {
      email,
      name: data.name ?? '',
      city: data.city ?? '',
      consentAt: toIso(data.consentAt ?? data.createdAt),
    };
    const known = byEmail.get(email);
    if (!known || known.consentAt < contact.consentAt) byEmail.set(email, contact);
  }

  return [...byEmail.values()].sort((a, b) => b.consentAt.localeCompare(a.consentAt));
}

/**
 * Retire une personne de la newsletter : supprime sa fiche conservée et
 * décoche l'accord sur toutes ses demandes encore présentes.
 */
export async function removeNewsletterContact(email: string): Promise<void> {
  const db = getDb();
  const target = email.trim().toLowerCase();
  const leads = await getDocs(
    query(collection(db, collections.leads), where('newsletter', '==', true)),
  );

  const batch = writeBatch(db);
  batch.delete(doc(db, collections.newsletter, target));
  for (const entry of leads.docs) {
    if (String(entry.data().email ?? '').trim().toLowerCase() === target) {
      batch.update(entry.ref, { newsletter: false, updatedAt: serverTimestamp() });
    }
  }
  await batch.commit();
}

/**
 * Demande saisie depuis le back-office (prise au téléphone, sur un salon…).
 *
 * Même chemin qu'une demande du site : la fonction `notifyNewLead` envoie le
 * récapitulatif à la personne. `source: 'admin'` lui évite de prévenir le
 * gérant d'une demande qu'il vient lui-même de saisir.
 */
export async function createLeadFromAdmin(input: LeadInput): Promise<string> {
  const { consent, ...data } = input;
  void consent;

  const created = await addDoc(collection(getDb(), collections.leads), {
    ...data,
    phone: data.phone || null,
    message: data.message || null,
    status: 'nouveau' satisfies LeadStatus,
    source: 'admin',
    createdAt: serverTimestamp(),
    consentAt: serverTimestamp(),
  });

  return created.id;
}

export async function updateLead(
  id: string,
  patch: { status?: LeadStatus; note?: string },
): Promise<void> {
  await updateDoc(doc(getDb(), collections.leads, id), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Supprime une demande. Si la personne avait accepté la newsletter, son
 * inscription est d'abord recopiée dans `newsletter` (une fiche par e-mail),
 * pour ne pas disparaître avec la demande.
 */
export async function deleteLead(id: string): Promise<void> {
  const db = getDb();
  const leadRef = doc(db, collections.leads, id);
  const snapshot = await getDoc(leadRef);
  const data = snapshot.data();
  const email = String(data?.email ?? '').trim().toLowerCase();

  const batch = writeBatch(db);
  if (data?.newsletter === true && email) {
    batch.set(doc(db, collections.newsletter, email), {
      email,
      name: data.name ?? '',
      city: data.city ?? '',
      consentAt: data.consentAt ?? data.createdAt ?? serverTimestamp(),
    });
  }
  batch.delete(leadRef);
  await batch.commit();
}
