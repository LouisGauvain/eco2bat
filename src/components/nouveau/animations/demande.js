/**
 * « De quoi avez-vous besoin ? » : le visiteur écrit sa situation ou en choisit une, et la
 * bande de la bonne page s'ouvre. Simple repérage de mots, dans le navigateur : rien n'est envoyé.
 * `mots` : début de mot (mot entier jusqu'à 3 lettres) → poids ; `phrases` : expressions → poids.
 */
const INDICES = {
  renovation: {
    mots: {
      travaux: 3,
      renov: 3,
      isol: 3,
      chauff: 2,
      chauffe: 3,
      chaudiere: 3,
      radiateur: 2,
      fenetre: 2,
      vitrage: 2,
      toit: 2,
      comble: 3,
      froid: 2,
      facture: 2,
      econom: 1,
      aides: 2,
      prime: 2,
      maprime: 3,
      ravalement: 3,
      achet: 2,
      achat: 2,
      pompe: 2,
      refaire: 2,
      amelior: 2,
    },
  },
  dpe: {
    mots: {
      dpe: 5,
      diagnostic: 2,
      loue: 3,
      louer: 3,
      locat: 3,
      vend: 2,
      vente: 2,
      appart: 1,
      immeuble: 1,
      copro: 1,
      etiquette: 2,
    },
  },
  audit: {
    mots: { audit: 5, passoire: 4 },
    phrases: [[/\b(classe\w*|etiquette|lettre|dpe|en) (en )?[efg]\b/, 6]],
  },
  mesures: {
    mots: {
      mesur: 4,
      infiltr: 4,
      camera: 4,
      infrarouge: 4,
      thermographi: 4,
      soufflante: 4,
      etanche: 3,
      humid: 3,
    },
    phrases: [[/(courant|fuite|entree)s? d.?air/, 5]],
  },
  rt2012: {
    mots: { rt2012: 6, neuf: 3, neuve: 4, constru: 4, chantier: 3, attestation: 3, permis: 3 },
  },
  eauEnergie: {
    mots: {
      eau: 3,
      maire: 5,
      mairie: 5,
      commune: 4,
      collectiv: 5,
      hotel: 5,
      camping: 5,
      gite: 4,
      touris: 5,
      ecole: 4,
      patrimoine: 4,
      public: 4,
    },
  },
  quiSommesNous: {
    mots: { pierre: 4, venaille: 5, parcours: 3, experience: 3 },
    phrases: [[/\bqui (etes|est|sommes)|(etes|est) qui/, 6]],
  },
};

const simplifier = (texte) =>
  texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/rt ?2012/g, 'rt2012');

/** Clé de la page qui répond le mieux au texte, ou `null` si rien n'est reconnu. */
export function trouver(texte) {
  const t = simplifier(texte);
  const mots = t.split(/[^a-z0-9]+/);
  let choix = null,
    max = 1;
  for (const [page, { mots: poids, phrases = [] }] of Object.entries(INDICES)) {
    let n = 0;
    for (const [debut, p] of Object.entries(poids))
      if (mots.some((m) => (debut.length < 4 ? m === debut : m.startsWith(debut)))) n += p;
    for (const [phrase, p] of phrases) if (phrase.test(t)) n += p;
    if (n > max) [choix, max] = [page, n];
  }
  return choix;
}

export function demande() {
  const zone = document.getElementById('besoin'),
    champ = zone.querySelector('input'),
    reponse = zone.querySelector('.rep'),
    choix = [...zone.querySelectorAll('.choix button')],
    bandes = zone.querySelector('.bandes'),
    lignes = [...bandes.children],
    invite = reponse.textContent;
  const ouvrir = (ligne) => lignes.forEach((l) => l.classList.toggle('on', l === ligne));
  // téléphone : les bandes sont des cartes à faire glisser
  const doux = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cartes = () => getComputedStyle(bandes).overflowX === 'auto';
  const montrer = (l) => {
    if (cartes())
      bandes.scrollTo({ left: l.offsetLeft - lignes[0].offsetLeft, behavior: doux ? 'smooth' : 'instant' });
  };
  lignes.forEach((l) => {
    l.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      bandes.classList.remove('choisi');
      ouvrir(l);
    });
    // au doigt, toucher une bande fermée l'ouvre ; la toucher ouverte mène à la page
    let fermee = false;
    l.addEventListener('pointerdown', (e) => {
      fermee = e.pointerType !== 'mouse' && !l.classList.contains('on') && !cartes();
    });
    l.addEventListener('click', (e) => {
      if (!fermee) return;
      fermee = false;
      e.preventDefault();
      bandes.classList.remove('choisi');
      ouvrir(l);
    });
    l.addEventListener('focusin', () => ouvrir(l));
  });

  const lien = (href, texte) => {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = texte;
    return a;
  };
  const repondre = () => {
    const texte = champ.value.trim();
    choix.forEach((b) => b.setAttribute('aria-pressed', b.textContent === texte));
    if (!texte) return void (reponse.textContent = invite);
    const page = trouver(texte),
      ligne = lignes.find((l) => l.dataset.page === page);
    if (ligne) {
      bandes.classList.add('choisi');
      ouvrir(ligne);
      montrer(ligne);
      reponse.replaceChildren(
        `${ligne.dataset.reponse} `,
        lien(ligne.querySelector('a').href, 'Voir la page'),
      );
    } else {
      const tel = document.querySelector('.bar .num');
      reponse.replaceChildren(
        'Dites-nous-en un peu plus, ou appelez-nous au ',
        lien(tel.href, tel.textContent),
        '.',
      );
    }
  };
  zone.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    repondre();
    // au doigt, le clavier se referme pour laisser voir la réponse
    if (matchMedia('(pointer: coarse)').matches) champ.blur();
  });
  champ.addEventListener('input', () => {
    if (!champ.value) repondre();
  });
  choix.forEach((b) =>
    b.addEventListener('click', () => {
      champ.value = b.textContent;
      repondre();
    }),
  );

  // des exemples s'écrivent tout seuls dans le champ, quand il est vide et à l'écran
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const exemples = ['J’ai froid chez moi', 'Je vends une passoire thermique', 'Je veux changer mes fenêtres'];
  let n = 0,
    c = 0,
    minuteur;
  const ecrire = () => {
    const t = exemples[n];
    champ.placeholder = t.slice(0, c) || '\u00a0';
    if (c++ < t.length) return void (minuteur = setTimeout(ecrire, 48));
    c = 0;
    n = (n + 1) % exemples.length;
    minuteur = setTimeout(ecrire, 2400);
  };
  new IntersectionObserver(([e]) => {
    clearTimeout(minuteur);
    if (e.isIntersecting) ecrire();
  }).observe(champ);
}
