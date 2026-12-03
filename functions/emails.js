/**
 * Modèles des emails envoyés par les fonctions.
 *
 * Une même mise en page pour tous : logo en en-tête, coordonnées en pied. En
 * tableaux et styles en ligne, seule écriture que toutes les messageries
 * (Gmail, Outlook, Apple Mail) rendent pareil.
 *
 * Le logo est un PNG servi par le site (`public/email-logo.png`) : les
 * messageries n'affichent pas le SVG. Il apparaît une fois le site publié.
 */

export const SITE_URL = 'https://eco2bat.fr';

// Repris de `src/content/site.ts` : à garder aligné.
export const COMPANY = {
  name: 'ECO2BAT',
  phone: { display: '06 15 14 85 08', href: 'tel:+33615148508' },
  address: '297 chemin Notre-Dame de la Garde, 13600 La Ciotat',
};

const LOGO_URL = `${SITE_URL}/email-logo.png`;

const font = "'Source Sans 3', 'Segoe UI', Helvetica, Arial, sans-serif";
const serif = "'Source Serif 4', Georgia, 'Times New Roman', serif";

const color = {
  page: '#f6f5f2',
  card: '#fffdfa',
  edge: '#ebe7e0',
  rule: '#f0efec',
  ink: '#1c1917',
  body: '#44403c',
  muted: '#78716c',
  link: '#226b1f',
  button: '#2b8527',
};

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const e = escapeHtml;

/**
 * Numéro saisi librement dans le formulaire (« 0612345678 », « +33 6 12… »,
 * « 06.12.34.56.78 »). Un numéro français est affiché « 06 12 34 56 78 » et
 * appelé au format international ; tout autre est laissé tel que saisi.
 */
export function formatPhone(raw) {
  const digits = raw.replace(/[^\d+]/g, '').replace(/^00/, '+');
  const national = digits.startsWith('+33') ? `0${digits.slice(3).replace(/^0/, '')}` : digits;

  if (/^0[1-9]\d{8}$/.test(national)) {
    return {
      display: national.replace(/(\d{2})(?=\d)/g, '$1 '),
      href: `tel:+33${national.slice(1)}`,
    };
  }
  return { display: raw.trim(), href: `tel:${digits}` };
}

// ─── Briques ─────────────────────────────────────────────────────────────────

/** Bouton plein (action principale) ou contour (action secondaire). */
function button(href, text, { secondary = false, block = false } = {}) {
  const style = secondary
    ? `background:#ffffff;color:${color.ink};border:1px solid #d6d3d1;font-weight:600;padding:13px 22px;`
    : `background:${color.button};color:#ffffff;border:1px solid ${color.button};font-weight:700;padding:13px 22px;`;
  return `<a href="${e(href)}" style="display:${block ? 'block' : 'inline-block'};text-align:center;text-decoration:none;font-size:16px;border-radius:6px;${style}">${text}</a>`;
}

/** Petit titre de rubrique, en capitales. */
function eyebrow(text) {
  return `<p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${color.muted};">${text}</p>`;
}

/** Tableau libellé / valeur, qui s'empile sur mobile. Valeurs en HTML. */
function details(rows) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows
    .map(([name, value], index) => {
      const rule = index === rows.length - 1 ? '' : `border-bottom:1px solid ${color.rule};`;
      return `
    <tr>
      <td class="row-label" style="padding:12px 0;width:150px;vertical-align:top;color:${color.muted};font-size:15px;${rule}">${name}</td>
      <td class="row-value" style="padding:12px 0;font-size:15px;font-weight:600;color:${color.ink};word-break:break-word;${rule}">${value}</td>
    </tr>`;
    })
    .join('')}
  </table>`;
}

function pill(text, tone = 'neutral') {
  const tones = {
    neutral: 'color:#44403c;background:#f0efec;',
    green: 'color:#226b1f;background:#e2f1e0;',
    amber: 'color:#92400e;background:#fef3c7;',
  };
  return `<span style="display:inline-block;margin:0 4px 6px 0;font-size:13px;font-weight:700;border-radius:999px;padding:4px 12px;${tones[tone]}">${text}</span>`;
}

/**
 * Gabarit commun.
 * - `preheader` : la phrase que la messagerie montre sous l'objet ;
 * - `tag` : étiquette à droite du logo (« Nouvelle demande ») ;
 * - `note` : mention propre au mail, au-dessus des coordonnées.
 */
function layout({ title, preheader, tag = '', body, note = '' }) {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${e(title)}</title>
<style>
  @media (max-width: 600px) {
    .outer { padding: 12px 8px !important; }
    .px { padding-left: 20px !important; padding-right: 20px !important; }
    .btn-cell { display: block !important; width: 100% !important; padding: 0 0 10px !important; }
    .row-label { display: block !important; width: auto !important; padding: 12px 0 2px !important; border-bottom: 0 !important; }
    .row-value { display: block !important; padding: 0 0 12px !important; }
    .title { font-size: 26px !important; }
    .tag { display: none !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${color.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${color.page};">${e(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${color.page};">
<tr><td class="outer" align="center" style="padding:32px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${color.card};border:1px solid ${color.edge};border-radius:8px;font-family:${font};color:${color.ink};">
  <tr><td class="px" style="padding:22px 32px;border-bottom:1px solid ${color.edge};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="vertical-align:middle;">
        <a href="${SITE_URL}" style="text-decoration:none;"><img src="${LOGO_URL}" width="160" height="36" alt="ECO2BAT" style="display:block;width:160px;height:36px;border:0;outline:none;font-family:${font};font-size:22px;font-weight:700;color:#379e32;"></a>
      </td>
      ${tag ? `<td class="tag" align="right" style="vertical-align:middle;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${color.muted};">${tag}</td>` : ''}
    </tr></table>
  </td></tr>
${body}
  <tr><td class="px" style="padding:22px 32px;background:#fafaf9;border-top:1px solid ${color.edge};border-radius:0 0 8px 8px;font-size:13px;line-height:1.6;color:#57534e;">
    ${note ? `<p style="margin:0 0 12px;">${note}</p>` : ''}
    <p style="margin:0;color:${color.muted};">
      <strong style="color:#57534e;">${COMPANY.name}</strong> · Économies eau &amp; énergie<br>
      ${e(COMPANY.address)}<br>
      <a href="${COMPANY.phone.href}" style="color:${color.muted};">${COMPANY.phone.display}</a> · <a href="${SITE_URL}" style="color:${color.muted};">eco2bat.fr</a>
    </p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** Section du corps, avec ses marges. */
const section = (content, padding = '24px 32px 0') =>
  `  <tr><td class="px" style="padding:${padding};">${content}</td></tr>\n`;

const heading = (text) =>
  `<h1 class="title" style="margin:0 0 12px;font-family:${serif};font-weight:600;font-size:30px;line-height:1.2;color:${color.ink};">${text}</h1>`;

const paragraph = (text, style = '') =>
  `<p style="margin:0;font-size:16px;line-height:1.6;color:${color.body};${style}">${text}</p>`;

// ─── Emails ──────────────────────────────────────────────────────────────────

/** Nouvelle demande, pour le gérant. */
export function managerEmail({ lead, prestation, propertyType, deadline, receivedAt }) {
  const phone = lead.phone ? formatPhone(lead.phone) : null;
  const link = (href, text) => `<a href="${e(href)}" style="color:${color.link};">${e(text)}</a>`;

  const rows = [
    ['Prestation', e(prestation)],
    ['Type de bien', e(propertyType)],
    ['Commune', e(lead.city)],
    ['Échéance', e(deadline)],
    ['Email', link(`mailto:${lead.email}`, lead.email)],
    ...(phone ? [['Téléphone', link(phone.href, phone.display)]] : []),
    ['Newsletter', lead.newsletter ? 'Accepte de la recevoir' : 'Non'],
  ];

  const actions = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      ${phone ? `<td class="btn-cell" width="50%" style="padding-right:6px;">${button(phone.href, `Appeler ${e(phone.display)}`, { block: true })}</td>` : ''}
      <td class="btn-cell" width="50%" style="${phone ? 'padding-left:6px;' : ''}">${button(`mailto:${lead.email}`, 'Répondre par email', { secondary: !!phone, block: true })}</td>
    </tr></table>`;

  const body = [
    section(
      `${pill(e(deadline), lead.deadline === 'urgent' ? 'amber' : 'neutral')}${pill(e(prestation), 'green')}
    ${heading(e(lead.name))}
    ${paragraph(`${e(prestation)} · ${e(propertyType.toLowerCase())} à ${e(lead.city)}.`)}`,
      '30px 32px 0',
    ),
    section(actions, '22px 32px 0'),
    section(details(rows), '14px 32px 0'),
    lead.message
      ? section(
          `${eyebrow('Son message')}<div style="background:${color.page};border-radius:6px;padding:16px 20px;font-size:15px;line-height:1.6;color:#292524;white-space:pre-line;">${e(lead.message)}</div>`,
        )
      : '',
    section(
      `<a href="${SITE_URL}/admin/" style="color:${color.link};font-weight:700;font-size:15px;text-decoration:none;">Ouvrir la demande dans l’administration →</a>`,
      '26px 32px 30px',
    ),
  ].join('');

  return layout({
    title: 'Nouvelle demande',
    preheader: `${lead.name} · ${prestation} · ${lead.city} · ${deadline}`,
    tag: 'Nouvelle demande',
    body,
    note: `Reçue le ${e(receivedAt)} via le formulaire du site.<br>Répondre à cet email écrit directement à ${e(lead.name)}.`,
  });
}

/**
 * Accusé de réception, pour le visiteur, avec le récapitulatif complet de sa
 * demande. Ce mail part à l'adresse tapée dans le formulaire et reprend le
 * texte saisi : un robot pourrait s'en servir pour faire porter un message à un
 * tiers. Si cela arrive, retirer le message et le nom ci-dessous.
 */
export function visitorEmail({ lead, prestation, propertyType, deadline, fromAdmin = false }) {
  const phone = lead.phone ? formatPhone(lead.phone) : null;
  const rows = [
    ['Prestation', e(prestation)],
    ['Type de bien', e(propertyType)],
    ...(lead.city ? [['Commune', e(lead.city)]] : []),
    ['Échéance', e(deadline)],
    ['Email', e(lead.email)],
    ...(phone ? [['Téléphone', e(phone.display)]] : []),
  ];

  const hello = lead.name ? `Bonjour ${e(lead.name)},` : 'Bonjour,';
  const body = [
    section(
      fromAdmin
        ? `${heading('Le récapitulatif de votre demande')}
    ${paragraph(`${hello}<br>suite à notre échange, voici le récapitulatif de votre demande. Nous étudions votre projet et nous revenons vers vous rapidement.`)}`
        : `${heading('Votre demande est bien reçue')}
    ${paragraph(`${hello}<br>merci de nous avoir contactés. Nous étudions votre projet et nous vous recontactons rapidement.`)}`,
      '30px 32px 0',
    ),
    section(`${eyebrow('Récapitulatif de votre demande')}${details(rows)}`),
    lead.message
      ? section(
          `${eyebrow('Votre message')}<div style="background:${color.page};border-radius:6px;padding:16px 20px;font-size:15px;line-height:1.6;color:#292524;white-space:pre-line;">${e(lead.message)}</div>`,
        )
      : '',
    section(
      `${paragraph('Besoin d’une réponse plus rapide ?', 'font-size:15px;margin-bottom:14px;')}
    ${button(COMPANY.phone.href, `Appeler le ${COMPANY.phone.display}`)}`,
      '26px 32px 30px',
    ),
  ].join('');

  return layout({
    title: 'Demande reçue',
    preheader: 'Nous avons bien reçu votre demande et nous vous recontactons rapidement.',
    body,
    note: `Vous recevez cet email suite à votre demande ${fromAdmin ? 'auprès d’ECO2BAT' : 'sur eco2bat.fr'}. Une information à corriger ou à compléter ? Répondez simplement à cet email.`,
  });
}

/** Lien de réinitialisation du mot de passe du back-office. */
export function resetEmail(link) {
  const body = [
    section(
      `${heading('Nouveau mot de passe')}
    ${paragraph('Bonjour,<br>vous avez demandé à changer le mot de passe de l’administration du site. Cliquez sur le bouton pour en choisir un nouveau.')}`,
      '30px 32px 0',
    ),
    section(button(link, 'Choisir un nouveau mot de passe'), '24px 32px 0'),
    section(
      paragraph('Le lien est valable une heure et ne sert qu’une fois.', `font-size:14px;color:${color.muted};`),
      '16px 32px 30px',
    ),
  ].join('');

  return layout({
    title: 'Nouveau mot de passe',
    preheader: 'Le lien pour choisir un nouveau mot de passe, valable une heure.',
    tag: 'Administration',
    body,
    note: 'Vous n’êtes pas à l’origine de cette demande ? Ignorez cet email : votre mot de passe reste inchangé.',
  });
}
