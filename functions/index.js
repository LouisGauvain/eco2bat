import { createHash } from 'node:crypto';

import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { defineSecret } from 'firebase-functions/params';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import nodemailer from 'nodemailer';

import { COMPANY, SITE_URL, formatPhone, managerEmail, resetEmail, visitorEmail } from './emails.js';

initializeApp();

/**
 * Publication du site depuis le back-office.
 *
 * Le site est un export statique : mettre en ligne une modification, c'est
 * relancer le build. Le workflow GitHub `publish.yml` s'en charge ; il faut un
 * jeton GitHub pour le déclencher, et ce jeton ne peut pas vivre dans le
 * navigateur. Ces deux fonctions sont donc le seul code serveur du projet :
 * elles vérifient que l'appelant est connecté, puis parlent à GitHub.
 *
 * Jeton : fine-grained token limité au dépôt, permission « Actions » en
 * lecture et écriture, enregistré avec
 *   firebase functions:secrets:set GITHUB_TOKEN
 */

const GITHUB_TOKEN = defineSecret('GITHUB_TOKEN');

const REPO = 'LouisGauvain/eco2bat';
const WORKFLOW = 'publish.yml';
const BRANCH = 'main';

const options = {
  region: 'europe-west1',
  secrets: [GITHUB_TOKEN],
  // Un seul gérant : inutile de laisser la fonction se multiplier.
  maxInstances: 1,
};

function requireAuth(request) {
  // Aucune inscription n'est ouverte : être connecté vaut « c'est le gérant »,
  // exactement comme dans `firestore.rules`.
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Connexion requise pour publier le site.');
  }
}

async function github(path, init = {}) {
  const response = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${GITHUB_TOKEN.value()}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });

  if (!response.ok) {
    console.error('[publish] GitHub a refusé la requête', response.status, await response.text());
    throw new HttpsError('internal', 'GitHub a refusé la demande de publication.');
  }
  return response;
}

export const publishSite = onCall(options, async (request) => {
  requireAuth(request);

  await github(`/actions/workflows/${WORKFLOW}/dispatches`, {
    method: 'POST',
    body: JSON.stringify({ ref: BRANCH }),
  });

  console.info('[publish] publication demandée par', request.auth.token.email ?? request.auth.uid);
  return { ok: true };
});

export const publishStatus = onCall(options, async (request) => {
  requireAuth(request);

  const response = await github(`/actions/workflows/${WORKFLOW}/runs?per_page=1&branch=${BRANCH}`);
  const { workflow_runs: runs = [] } = await response.json();
  const run = runs[0];
  if (!run) return { run: null };

  // Étapes du job, pour afficher l'avancement dans le back-office. Tant que
  // GitHub n'a pas attribué de serveur, la liste est vide.
  const jobsResponse = await github(`/actions/runs/${run.id}/jobs`);
  const { jobs = [] } = await jobsResponse.json();
  const steps = (jobs[0]?.steps ?? []).map((step) => ({
    name: step.name,
    status: step.status,
    conclusion: step.conclusion,
  }));

  return {
    run: {
      status: run.status,
      conclusion: run.conclusion,
      createdAt: Date.parse(run.created_at),
      updatedAt: Date.parse(run.updated_at),
      url: run.html_url,
      steps,
    },
  };
});

/**
 * Email au gérant à chaque nouvelle demande de contact, et accusé de
 * réception au visiteur.
 *
 * Déclenchée par l'écriture de la demande dans Firestore : le formulaire ne
 * change pas, et si l'envoi échoue la demande reste visible dans le
 * back-office. Les emails partent en SMTP par la boîte Hostinger du domaine
 * (SPF et DKIM déjà en place) ; « Répondre » sur l'email au gérant écrit
 * directement au visiteur.
 *
 * Mot de passe de la boîte d'expédition (hPanel › Emails), enregistré avec
 *   firebase functions:secrets:set SMTP_PASSWORD
 */

const SMTP_PASSWORD = defineSecret('SMTP_PASSWORD');

const SMTP_USER = 'noreply@eco2bat.fr';
const SENDER = { name: 'Site ECO2BAT', address: SMTP_USER };
// Adresse de secours, si le back-office n'en donne aucune.
const MANAGER = { name: 'ECO2BAT', address: 'contact@eco2bat.fr' };

// Libellés repris de `src/lib/leads.ts` (les fonctions ne lisent pas le code
// du site) : à garder alignés.
const LABELS = {
  prestation: {
    renovation: 'Rénovation énergétique (conseil)',
    dpe: 'DPE',
    'audit-energetique': 'Audit énergétique logement',
    'mesure-physique': 'Mesure physique du bâtiment',
    'controle-rt2012': 'Contrôle RT2012 fin de chantier',
    'amo-eau-energie': 'AMO économies d’eau et d’énergie',
    autre: 'Je ne sais pas encore',
  },
  propertyType: {
    maison: 'Maison individuelle',
    appartement: 'Appartement',
    immeuble: 'Immeuble / copropriété',
    tertiaire: 'Local tertiaire',
    neuf: 'Construction neuve',
    patrimoine: 'Patrimoine de plusieurs bâtiments',
  },
  deadline: {
    urgent: 'Sous 15 jours',
    mois: 'Dans le mois',
    trimestre: 'Dans les trois mois',
    renseignement: 'Je me renseigne',
  },
};

const label = (kind, value) => LABELS[kind][value] ?? value;

function smtp() {
  return nodemailer.createTransport({
    host: 'smtp.hostinger.com',
    port: 465,
    secure: true,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD.value() },
  });
}

/**
 * Adresses réglées dans le back-office (Entreprise › Contact) :
 * - `contact` : l'adresse affichée sur le site, en réponse à l'accusé de
 *   réception ;
 * - `inbox` : où arrivent les nouvelles demandes. Rangée à part, dans
 *   `settings/notifications`, car elle n'est pas publique ; vide, c'est
 *   l'adresse affichée.
 */
async function leadAddresses() {
  const db = getFirestore();
  const [company, notifications] = await Promise.all([
    db.doc('settings/company').get().catch(() => null),
    db.doc('settings/notifications').get().catch(() => null),
  ]);
  const displayed = company?.get('contact.email') || MANAGER.address;
  const inbox = notifications?.get('leadEmail') || displayed;
  return {
    contact: { name: MANAGER.name, address: displayed },
    inbox: { name: MANAGER.name, address: inbox },
  };
}

// ─── Protection de l'accusé de réception ─────────────────────────────────────
//
// L'accusé part à l'adresse tapée dans le formulaire et reprend le texte saisi.
// Un robot pourrait s'en servir pour faire envoyer, au nom d'ECO2BAT, un
// message de son choix à des inconnus. Deux parades, sans effet pour un vrai
// visiteur ; le gérant, lui, reçoit toujours la demande complète.

/** Vrai si le texte contient un lien, adresses email mises à part. */
function hasLink(text) {
  if (!text) return false;
  const withoutEmails = String(text).replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, ' ');
  return /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|fr|eu|io|co|me|ru|cn|xyz|info|biz|top|site|online|shop|app|link|ly|click|store)\b/i.test(
    withoutEmails,
  );
}

/** 1. Le texte saisi qui contient un lien n'est pas repris dans l'accusé. */
function withoutLinks(lead) {
  return {
    ...lead,
    name: hasLink(lead.name) ? '' : lead.name,
    city: hasLink(lead.city) ? '' : lead.city,
    message: hasLink(lead.message) ? '' : lead.message,
  };
}

const ACK_LIMITS = { perAddressPerDay: 2, perHour: 20 };

/**
 * 2. Nombre d'accusés limité, par adresse et par jour, et en tout par heure.
 * Compteurs dans `mailQuota` (fermée au public par `firestore.rules`), avec
 * l'adresse hachée : on n'y garde pas d'email en clair. `expireAt` permet de
 * les faire supprimer par une règle TTL de Firestore.
 * En cas d'erreur, l'accusé ne part pas : c'est un confort, pas une nécessité.
 */
async function ackAllowed(email) {
  const db = getFirestore();
  const now = new Date();
  const iso = now.toISOString();
  const address = createHash('sha256').update(String(email).trim().toLowerCase()).digest('hex').slice(0, 32);
  const perAddress = db.doc(`mailQuota/ack-${address}-${iso.slice(0, 10)}`);
  const perHour = db.doc(`mailQuota/ack-all-${iso.slice(0, 13)}`);
  const expireAt = new Date(now.getTime() + 2 * 24 * 3600 * 1000);

  try {
    return await db.runTransaction(async (tx) => {
      const [a, h] = await Promise.all([tx.get(perAddress), tx.get(perHour)]);
      const sentToAddress = a.get('count') ?? 0;
      const sentThisHour = h.get('count') ?? 0;
      if (sentToAddress >= ACK_LIMITS.perAddressPerDay || sentThisHour >= ACK_LIMITS.perHour) return false;
      tx.set(perAddress, { count: sentToAddress + 1, expireAt });
      tx.set(perHour, { count: sentThisHour + 1, expireAt });
      return true;
    });
  } catch (error) {
    console.error('[leads] compteur d’envois illisible, accusé non envoyé', error);
    return false;
  }
}

export const notifyNewLead = onDocumentCreated(
  { document: 'leads/{leadId}', region: 'europe-west1', secrets: [SMTP_PASSWORD], maxInstances: 1 },
  async (event) => {
    const lead = event.data?.data();
    if (!lead) return;

    const prestation = label('prestation', lead.prestation);
    const propertyType = label('propertyType', lead.propertyType);
    const deadline = label('deadline', lead.deadline);
    const receivedAt = (lead.createdAt?.toDate?.() ?? new Date()).toLocaleString('fr-FR', {
      timeZone: 'Europe/Paris',
      dateStyle: 'full',
      timeStyle: 'short',
    });

    const { inbox, contact } = await leadAddresses();
    const transport = smtp();
    const send = (success, message) =>
      transport
        .sendMail({ from: SENDER, ...message })
        .then(() => console.info(`[leads] ${success}`, event.params.leadId))
        .catch((error) => console.error(`[leads] échec de l’envoi (${success})`, event.params.leadId, error));

    // Saisie par le gérant lui-même depuis le back-office : inutile de le
    // prévenir, seul le récapitulatif part à la personne.
    const fromAdmin = lead.source === 'admin';

    // Saisie depuis le back-office (réservée au gérant par `firestore.rules`) :
    // aucune protection à appliquer.
    const ack = fromAdmin ? lead : withoutLinks(lead);
    const sendAck = fromAdmin || (await ackAllowed(lead.email));
    if (!sendAck) console.warn('[leads] limite atteinte, accusé non envoyé', event.params.leadId);

    // Les deux envois sont indépendants : l'échec de l'un n'empêche pas l'autre.
    await Promise.all([
      !fromAdmin && send('gérant prévenu', {
        to: inbox,
        replyTo: { name: lead.name, address: lead.email },
        subject: `Nouvelle demande — ${prestation} · ${propertyType} · ${lead.city}`,
        html: managerEmail({ lead, prestation, propertyType, deadline, receivedAt }),
        text: [
          `Nouvelle demande de ${lead.name}`,
          '',
          `Prestation : ${prestation}`,
          `Type de bien : ${propertyType}`,
          `Commune : ${lead.city}`,
          `Échéance : ${deadline}`,
          `Email : ${lead.email}`,
          lead.phone ? `Téléphone : ${formatPhone(lead.phone).display}` : null,
          lead.message ? `\nMessage :\n${lead.message}` : null,
          '',
          `Reçue le ${receivedAt}.`,
          `Back-office : ${SITE_URL}/admin/`,
        ]
          .filter((line) => line !== null)
          .join('\n'),
      }),
      sendAck && send('accusé de réception envoyé', {
        to: lead.email,
        replyTo: contact,
        subject: fromAdmin ? 'Récapitulatif de votre demande — ECO2BAT' : 'Votre demande a bien été reçue — ECO2BAT',
        html: visitorEmail({ lead: ack, prestation, propertyType, deadline, fromAdmin }),
        text: [
          ack.name ? `Bonjour ${ack.name},` : 'Bonjour,',
          '',
          fromAdmin
            ? 'Suite à notre échange, voici le récapitulatif de votre demande. Nous revenons vers vous rapidement.'
            : 'Nous avons bien reçu votre demande et nous vous recontactons rapidement.',
          '',
          'Récapitulatif de votre demande',
          `Prestation : ${prestation}`,
          `Type de bien : ${propertyType}`,
          ack.city ? `Commune : ${ack.city}` : null,
          `Échéance : ${deadline}`,
          `Email : ${lead.email}`,
          lead.phone ? `Téléphone : ${formatPhone(lead.phone).display}` : null,
          ack.message ? `\nVotre message :\n${ack.message}` : null,
          '',
          `Besoin d’une réponse plus rapide ? Appelez-nous au ${COMPANY.phone.display}.`,
          'Vous pouvez aussi répondre directement à cet email.',
          '',
          'L’équipe ECO2BAT',
          SITE_URL,
        ]
          .filter((line) => line !== null)
          .join('\n'),
      }),
    ]);
  },
);

/**
 * Mot de passe oublié du back-office.
 *
 * Firebase génère le lien (code à usage unique, valable une heure), mais
 * l'email part par la boîte Hostinger, comme les demandes de contact, et le
 * lien mène à notre page `/admin/mot-de-passe/` au lieu de la page Firebase.
 *
 * Appelable sans être connecté (c'est le principe). La réponse est toujours la
 * même, que l'adresse ait un compte ou non : on ne révèle pas qui est gérant.
 * Seuls les comptes existants reçoivent un email.
 */
export const sendPasswordReset = onCall(
  { region: 'europe-west1', secrets: [SMTP_PASSWORD], maxInstances: 1 },
  async (request) => {
    const email = String(request.data?.email ?? '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new HttpsError('invalid-argument', 'Adresse e-mail invalide.');
    }

    // En développement, le lien ramène sur le `next dev` local.
    const origin = /^http:\/\/localhost:\d+$/.test(request.data?.origin ?? '')
      ? request.data.origin
      : SITE_URL;

    let firebaseLink;
    try {
      firebaseLink = await getAuth().generatePasswordResetLink(email);
    } catch (error) {
      if (error?.code === 'auth/user-not-found' || error?.code === 'auth/email-not-found') {
        console.info('[reset] adresse sans compte, rien envoyé');
        return { ok: true };
      }
      console.error('[reset] Firebase n’a pas généré le lien', error);
      throw new HttpsError('internal', 'Impossible de préparer le lien.');
    }

    const oobCode = new URL(firebaseLink).searchParams.get('oobCode');
    const link = `${origin}/admin/mot-de-passe/?oobCode=${encodeURIComponent(oobCode)}`;

    try {
      await smtp().sendMail({
        from: SENDER,
        to: email,
        subject: 'Réinitialiser votre mot de passe — ECO2BAT',
        html: resetEmail(link),
        text: [
          'Bonjour,',
          '',
          'Pour choisir un nouveau mot de passe pour l’administration du site, ouvrez ce lien :',
          link,
          '',
          'Le lien est valable une heure et ne sert qu’une fois.',
          'Si vous n’êtes pas à l’origine de cette demande, ignorez cet email : votre mot de passe reste inchangé.',
          '',
          'Site ECO2BAT',
        ].join('\n'),
      });
    } catch (error) {
      console.error('[reset] échec de l’envoi', error);
      throw new HttpsError('internal', 'L’email n’a pas pu être envoyé.');
    }

    console.info('[reset] lien envoyé');
    return { ok: true };
  },
);
