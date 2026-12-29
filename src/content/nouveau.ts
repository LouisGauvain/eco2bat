/**
 * Nouvelle version du site, publiée à part sous `/nouveau/` : le site actuel
 * n'en dépend pas. Les adresses reprennent celles des pages actuelles, ce qui
 * permettra de basculer sans redirection.
 */
const racine = '/nouveau/';
export const adresses = {
  accueil: racine,
  renovation: `${racine}renovation-energetique/`,
  dpe: `${racine}dpe/`,
  audit: `${racine}audit-energetique/`,
  mesures: `${racine}mesure-physique-du-batiment/`,
  rt2012: `${racine}controles-rt2012/`,
  eauEnergie: `${racine}amo-economies-eau-energie/`,
} as const;

export type CleMission = Exclude<keyof typeof adresses, 'accueil'>;

/** Dernier segment de l'adresse d'une mission. */
export const segmentDe = (cle: CleMission) => adresses[cle].slice(racine.length, -1);

/** Menu : mot court (barre), intitulé du menu mobile, intitulé du pied de page. */
export const menu: { cle: CleMission; court: string; mobile: string; long: string }[] = [
  {
    cle: 'renovation',
    court: 'Rénovation',
    mobile: 'Rénovation énergétique',
    long: 'Rénovation énergétique',
  },
  { cle: 'dpe', court: 'DPE', mobile: 'DPE', long: 'Diagnostic de Performance Énergétique' },
  { cle: 'audit', court: 'Audit', mobile: 'Audit énergétique', long: 'Audit énergétique logement' },
  { cle: 'mesures', court: 'Mesures', mobile: 'Mesures physiques', long: 'Mesures physiques du bâtiment' },
  { cle: 'rt2012', court: 'RT2012', mobile: 'Contrôles RT2012', long: 'Contrôles RT2012 fin de chantier' },
  {
    cle: 'eauEnergie',
    court: 'Eau et énergie',
    mobile: 'AMO eau et énergie',
    long: 'AMO économies d’eau et d’énergie',
  },
];

type Etape = { titre: string; texte: string; image: string };
type LienMission =
  { page: CleMission; texte: string } | { href: string; image: string; titre: string; texte: string };

export type Mission = {
  titreSeo: string;
  image: string;
  alt: string;
  /** Point de la photo d'arrivée à garder visible (object-position). */
  cadrage?: string;
  /** Photo retournée, pour laisser la place au texte à gauche. */
  miroir?: boolean;
  titre: string;
  chapeau: string;
  bouton: string;
  etapes: { titre: string; liste: Etape[] };
  focus: { image: string; titre: string; textes: string[] };
  liens: { titre: string; liste: LienMission[] };
  limites?: {
    titre: string;
    blocs: { titre: string; texte: string; lien?: { page: CleMission; texte: string } }[];
  };
  sources?: { titre: string; note?: string; liste: { href: string; titre: string; texte: string }[] };
  fin: { titre: string; texte: string };
};

/** Vignettes et titres des liens d'une mission vers une autre. */
export const vignettes: Partial<Record<CleMission, { image: string; titre: string }>> = {
  dpe: { image: '/nouveau/lien-dpe.webp', titre: 'DPE' },
  audit: { image: '/nouveau/lien-audit.webp', titre: 'Audit énergétique' },
  renovation: { image: '/nouveau/lien-renovation.webp', titre: 'Rénovation énergétique' },
  mesures: { image: '/nouveau/lien-mesures.webp', titre: 'Mesures physiques' },
  rt2012: { image: '/nouveau/client-chantier.webp', titre: 'Contrôles RT2012' },
};

export const missions: Record<CleMission, Mission> = {
  dpe: {
    titreSeo: 'DPE à La Ciotat',
    image: '/nouveau/raison-vendre.webp',
    alt: 'Un diagnostiqueur, tablette et mètre laser en main, devant une maison en pierre',
    miroir: true,
    titre: 'Diagnostic de performance énergétique',
    chapeau:
      'Le DPE est exigé pour vendre ou louer un logement. C’est aussi un outil précieux pour mesurer l’efficacité d’une rénovation.',
    bouton: 'Demander un DPE',
    etapes: {
      titre: 'Ce que comprend un DPE',
      liste: [
        {
          titre: 'Nous recensons',
          texte: 'Les isolations et les équipements thermiques en place.',
          image: '/nouveau/dpe-1.webp',
        },
        {
          titre: 'Nous modélisons',
          texte: 'L’état thermique du logement, tel qu’il est aujourd’hui.',
          image: '/nouveau/dpe-2.webp',
        },
        {
          titre: 'Nous proposons',
          texte: 'Des travaux de rénovation, avec le calcul de leur efficacité par rapport à l’état initial.',
          image: '/nouveau/dpe-3.webp',
        },
        {
          titre: 'Nous vous remettons',
          texte: 'Un compte rendu au format PDF.',
          image: '/nouveau/dpe-4.webp',
        },
      ],
    },
    focus: {
      image: '/nouveau/dpe-immeuble.webp',
      titre: 'Un DPE collectif à actualiser tous les dix ans',
      textes: [
        'Selon leur nombre de lots, les immeubles de logements collectifs de plus de 10 ans doivent pouvoir présenter un DPE, et l’actualiser tous les 10 ans.',
        'L’objectif est d’inciter les propriétaires à mener une rénovation énergétique de leurs biens.',
      ],
    },
    limites: {
      titre: 'Ce que le calcul ne dit pas',
      blocs: [
        {
          titre: 'En immeuble collectif',
          texte:
            'La méthode de calcul imposée (3CL) ne permet pas toujours de modéliser le fonctionnement des occupants et des matériels en place. Les consommations et les dépenses calculées peuvent être assez éloignées de la situation réelle.',
        },
        {
          titre: 'Pour le tertiaire',
          texte:
            'Le DPE est basé sur des factures d’énergie. Ce n’est pas un outil adapté pour mener un projet de rénovation : préférez',
          lien: { page: 'audit', texte: 'l’audit énergétique' },
        },
      ],
    },
    liens: {
      titre: 'Au-delà du DPE',
      liste: [
        {
          page: 'audit',
          texte:
            'Obligatoire en plus du DPE pour vendre une maison individuelle ou un immeuble en monopropriété classé E, F ou G.',
        },
        {
          page: 'renovation',
          texte: 'Le DPE mesure l’existant, le conseil en rénovation ordonne les travaux.',
        },
        {
          page: 'mesures',
          texte: 'Quand le calcul réglementaire s’éloigne du réel, la mesure sur site tranche.',
        },
      ],
    },
    fin: {
      titre: 'Besoin d’un DPE ?',
      texte:
        'Nous répondons aux besoins réglementaires comme à vos démarches volontaires de rénovation énergétique.',
    },
  },
  audit: {
    titreSeo: 'Audit énergétique à La Ciotat',
    image: '/nouveau/tete-audit.webp',
    alt: 'Une maison à l’infrarouge, avant et après travaux',
    cadrage: '62% 60%',
    titre: 'Audit énergétique',
    chapeau:
      'Les maisons individuelles et les immeubles en monopropriété classés E, F ou G ne peuvent plus être vendus sans un audit énergétique.',
    bouton: 'Demander un audit',
    etapes: {
      titre: 'Trois situations qui appellent un audit',
      liste: [
        {
          titre: 'Vendre',
          texte:
            'L’audit réglementaire (AER) est obligatoire pour vendre une maison individuelle ou un immeuble en monopropriété classé E, F ou G.',
          image: '/nouveau/vue-visite.webp',
        },
        {
          titre: 'Financer',
          texte: 'L’audit volontaire est exigé par les dispositifs actuels : MaPrimeRénov’, CEE, éco-PTZ…',
          image: '/nouveau/dpe-4.webp',
        },
        {
          titre: 'Rénover',
          texte: 'Il est pertinent avant de lancer des travaux de rénovation énergétique.',
          image: '/nouveau/vue-isolant.webp',
        },
      ],
    },
    focus: {
      image: '/nouveau/dpe-immeuble.webp',
      titre: 'DPE et audit, deux certifications distinctes',
      textes: [
        'La méthode de calcul (3CL) est la même pour le DPE et pour l’audit, mais les compétences certifiées sont différentes.',
        'ECO2BAT dispose des deux certifications, pour les maisons individuelles, les immeubles collectifs et les bâtiments tertiaires.',
      ],
    },
    liens: {
      titre: 'Avant ou après l’audit',
      liste: [
        {
          page: 'dpe',
          texte: 'Même méthode de calcul, mais une autre finalité : il est exigé pour vendre ou louer.',
        },
        {
          page: 'renovation',
          texte: 'L’audit chiffre les scénarios, le conseil vous aide à ordonner les travaux et à les mener.',
        },
        {
          page: 'mesures',
          texte: 'Thermographie et perméabilité à l’air, pour vérifier sur site ce que le calcul suppose.',
        },
      ],
    },
    sources: {
      titre: 'Aides et textes de référence',
      note: 'Le montage des demandes de financement d’une maison individuelle est assuré par un prestataire Mon Accompagnateur Rénov’ (MAR) agréé : nous n’assurons pas cette mission.',
      liste: [
        {
          href: 'https://librairie.ademe.fr/',
          titre: 'Le guide des aides financières',
          texte: 'Le guide annuel de l’Ademe, condition par condition.',
        },
        {
          href: 'https://france-renov.gouv.fr/aides/simulation',
          titre: 'Simulateur d’aides France Rénov’',
          texte: 'Une estimation selon vos revenus et votre projet.',
        },
        {
          href: 'https://rt-re-batiment.developpement-durable.gouv.fr/audit-energetique-r630.html',
          titre: 'Audit énergétique réglementaire',
          texte: 'La réglementation, sur le portail RT-RE Bâtiment du ministère.',
        },
      ],
    },
    fin: {
      titre: 'Faisons le point ensemble.',
      texte: 'Sur votre situation, et sur votre projet de rénovation.',
    },
  },
  renovation: {
    titreSeo: 'Rénovation énergétique à La Ciotat',
    image: '/nouveau/raison-renover.webp',
    alt: 'Pose d’un isolant sous une toiture ancienne',
    cadrage: '50% 40%',
    miroir: true,
    titre: 'Rénovation énergétique',
    chapeau:
      'Agir dans l’urgence ne permet pas de réfléchir sereinement. Rénover, c’est prendre le temps de regarder l’existant, les besoins et les opportunités de travaux.',
    bouton: 'Parler de votre projet',
    etapes: {
      titre: 'Les bons moments pour y penser',
      liste: [
        {
          titre: 'À l’achat du bien',
          texte: 'Pour connaître son état et prévoir les travaux utiles.',
          image: '/nouveau/vue-visite.webp',
        },
        {
          titre: 'Lors d’un aménagement',
          texte: 'Quand vous refaites l’intérieur.',
          image: '/nouveau/dpe-1.webp',
        },
        {
          titre: 'Au ravalement',
          texte: 'Ou au moment de refaire l’étanchéité.',
          image: '/nouveau/vue-facade.webp',
        },
        {
          titre: 'Quand la chaudière vieillit',
          texte: 'Avant de devoir la changer dans l’urgence.',
          image: '/nouveau/dpe-2.webp',
        },
      ],
    },
    focus: {
      image: '/nouveau/vue-matin.webp',
      titre: 'Le bâti d’abord, les équipements ensuite',
      textes: [
        'On commence par le bâti : l’isolation, l’étanchéité à l’air, l’inertie. Puis viennent le chauffage, l’eau chaude et la ventilation.',
        'Pour compléter l’inventaire, il est pertinent d’analyser ou de mesurer les consommations par usage.',
      ],
    },
    liens: {
      titre: 'Nos missions prennent plusieurs formes',
      liste: [
        {
          href: '#parler',
          image: '/nouveau/client-chantier.webp',
          titre: 'Conseil simple',
          texte: 'Un diagnostic de terrain, sans calcul réglementaire, pour ordonner les priorités.',
        },
        { page: 'dpe', texte: 'Exigé pour vendre ou louer, et point de départ pour mesurer une rénovation.' },
        {
          page: 'audit',
          texte:
            'Obligatoire pour certaines ventes, volontaire pour préparer des travaux et leurs financements.',
        },
        { page: 'mesures', texte: 'Thermographie, perméabilité à l’air, enregistrement des consommations.' },
      ],
    },
    sources: {
      titre: 'Pour aller plus loin',
      note: 'Le montage des demandes de financement d’une maison individuelle est assuré par un prestataire Mon Accompagnateur Rénov’ (MAR) agréé : nous n’assurons pas cette mission. Nous faisons le point avec vous sur votre situation et votre projet.',
      liste: [
        {
          href: 'https://france-renov.gouv.fr/',
          titre: 'France Rénov’',
          texte: 'Le service public de la rénovation de l’habitat.',
        },
        {
          href: 'https://www.maprimerenov.gouv.fr/',
          titre: 'MaPrimeRénov’',
          texte: 'L’aide de l’État pour les travaux, y compris en copropriété.',
        },
        {
          href: 'https://www.anah.gouv.fr/',
          titre: 'Anah',
          texte: 'L’Agence nationale de l’habitat, gestionnaire des aides.',
        },
        {
          href: 'https://www.ecologie.gouv.fr/politiques-publiques/dispositif-certificats-deconomies-denergie',
          titre: 'Certificats d’économies d’énergie (CEE)',
          texte: 'Le dispositif expliqué par le ministère.',
        },
        { href: 'https://www.ademe.fr/', titre: 'Ademe', texte: 'Les guides et données de référence.' },
      ],
    },
    fin: {
      titre: 'Parlons de votre projet.',
      texte: 'Nous vous conseillerons sur les missions les plus adaptées.',
    },
  },
  mesures: {
    titreSeo: 'Mesures physiques du bâtiment',
    image: '/nouveau/raison-chantier.webp',
    alt: 'Un technicien règle une porte soufflante',
    cadrage: '60% 45%',
    titre: 'Mesures physiques du bâtiment',
    chapeau: 'L’instrumentation d’un bâtiment permet de compléter un diagnostic de terrain.',
    bouton: 'Demander une mesure',
    etapes: {
      titre: 'Ce que nous pouvons mesurer',
      liste: [
        {
          titre: 'La chaleur',
          texte:
            'Dans certaines conditions, la caméra infrarouge montre l’homogénéité d’une isolation et les déperditions thermiques.',
          image: '/nouveau/dpe-2.webp',
        },
        {
          titre: 'L’air',
          texte:
            'La porte soufflante donne le niveau d’étanchéité à l’air du bâti, et révèle les défauts d’isolation dès que le bâti est soumis au vent.',
          image: '/nouveau/vue-porte.webp',
        },
        {
          titre: 'L’électricité',
          texte:
            'Quand un compteur alimente plusieurs usages, l’enregistrement montre le poids de chacun et les éventuels usages permanents.',
          image: '/nouveau/dpe-1.webp',
        },
        {
          titre: 'Température et humidité',
          texte:
            'Leur enregistrement permet en général de vérifier l’efficacité d’une régulation de chauffage.',
          image: '/nouveau/vue-nuit.webp',
        },
      ],
    },
    focus: {
      image: '/nouveau/vue-visite.webp',
      titre: 'Définir l’objectif avant de mesurer',
      textes: [
        'Avant une campagne de mesure, il faut bien définir l’objectif recherché et les conditions d’essai nécessaires.',
      ],
    },
    liens: {
      titre: 'À quoi servent ces mesures',
      liste: [
        {
          page: 'rt2012',
          texte: 'L’essai porte soufflante dans son cadre réglementaire, pour une construction neuve.',
        },
        {
          page: 'renovation',
          texte: 'La mesure complète le diagnostic de terrain et fiabilise les priorités de travaux.',
        },
        {
          page: 'audit',
          texte: 'L’instrumentation confirme sur site les hypothèses du calcul réglementaire.',
        },
      ],
    },
    fin: {
      titre: 'Que faut‑il mesurer ?',
      texte:
        'Après une première visite, nous pourrons vous proposer une mesure adaptée, ou complémentaire à nos observations.',
    },
  },
  rt2012: {
    titreSeo: 'Contrôles RT2012 de fin de chantier',
    image: '/nouveau/tete-chantier.webp',
    alt: 'Un architecte et un artisan lisent un plan sur un chantier',
    cadrage: '50% 40%',
    titre: 'Contrôles RT2012 de fin de chantier',
    chapeau:
      'Pour une maison individuelle neuve, le maître d’ouvrage doit faire contrôler le chantier terminé. La référence est l’étude thermique du permis de construire.',
    bouton: 'Demander un contrôle',
    etapes: {
      titre: 'Deux vérifications en fin de chantier',
      liste: [
        {
          titre: 'L’étanchéité à l’air',
          texte:
            'Le niveau de perméabilité à l’air de la maison, par un essai porte soufflante (infiltrométrie).',
          image: '/nouveau/vue-porte.webp',
        },
        {
          titre: 'Isolants et équipements',
          texte: 'La cohérence de leurs performances avec ce qui était prévu.',
          image: '/nouveau/vue-isolant.webp',
        },
      ],
    },
    focus: {
      image: '/nouveau/dpe-4.webp',
      titre: 'L’attestation demandée par la mairie',
      textes: [
        'Le contrôle permet de rédiger « l’attestation du respect de la réglementation thermique à l’achèvement des travaux ».',
        'La mairie la demande pour la déclaration d’achèvement des travaux.',
      ],
    },
    liens: {
      titre: 'Autour du contrôle',
      liste: [
        {
          page: 'mesures',
          texte:
            'La porte soufflante et la caméra infrarouge, hors obligation réglementaire, sur un bâti existant.',
        },
        { page: 'dpe', texte: 'Le DPE neuf, établi à la livraison du logement.' },
      ],
    },
    sources: {
      titre: 'Les textes de référence',
      liste: [
        {
          href: 'https://rt-re-batiment.developpement-durable.gouv.fr/rt2012-r269.html',
          titre: 'Réglementation thermique 2012',
          texte: 'Textes, méthode de calcul et exigences.',
        },
        {
          href: 'https://rt-re-batiment.developpement-durable.gouv.fr/attestations-rt2012-r93.html',
          titre: 'Attestations RT2012',
          texte: 'Celles du permis de construire et de l’achèvement des travaux.',
        },
        {
          href: 'https://rt-re-batiment.developpement-durable.gouv.fr/re2020-r320.html',
          titre: 'RE2020',
          texte: 'La réglementation qui a succédé à la RT2012 dans le neuf.',
        },
      ],
    },
    fin: {
      titre: 'Parlons de votre chantier.',
      texte:
        'Anticipons les points délicats dès le début : maison individuelle, maisons groupées ou collectif.',
    },
  },
  eauEnergie: {
    titreSeo: 'AMO économies d’eau et d’énergie',
    image: '/nouveau/raison-patrimoine.webp',
    alt: 'Mairie de village provençal, sur une place avec une fontaine',
    cadrage: '50% 45%',
    titre: 'Économies d’eau et d’énergie',
    chapeau:
      'Vous gérez un patrimoine et voulez faire des économies, mais par où commencer ? Depuis 2008, nous réalisons des diagnostics eau et énergie pour les collectivités et les établissements touristiques.',
    bouton: 'Parler de votre patrimoine',
    etapes: {
      titre: 'Assistance à maîtrise d’ouvrage : les étapes de l’étude',
      liste: [
        { titre: 'Analyser', texte: 'Les données de facturation.', image: '/nouveau/dpe-4.webp' },
        {
          titre: 'Identifier',
          texte: 'Les compteurs d’eau et d’énergie sensibles, à l’échelle de votre patrimoine.',
          image: '/nouveau/vue-mairie.webp',
        },
        {
          titre: 'Visiter',
          texte: 'Les sites, rencontrer les usagers et caractériser les consommations.',
          image: '/nouveau/vue-visite.webp',
        },
        {
          titre: 'Préconiser',
          texte: 'Des actions de gestion, de pratiques et d’équipements, avec les gains chiffrés.',
          image: '/nouveau/vue-isolant.webp',
        },
        { titre: 'Vérifier', texte: 'La mise en œuvre et l’efficacité.', image: '/nouveau/vue-matin.webp' },
      ],
    },
    focus: {
      image: '/nouveau/grand-hotel.webp',
      titre: 'Une rémunération liée aux économies',
      textes: [
        'Dans certains cas, nous pouvons proposer un accompagnement rémunéré en partie sur les économies d’énergie.',
      ],
    },
    liens: {
      titre: 'Les outils de la mission',
      liste: [
        {
          page: 'mesures',
          texte:
            'Enregistrement des consommations, thermographie, perméabilité à l’air : caractériser avant de préconiser.',
        },
        {
          page: 'renovation',
          texte: 'Pour le patrimoine bâti, le même raisonnement : le bâti d’abord, les équipements ensuite.',
        },
      ],
    },
    sources: {
      titre: 'Ressources sur l’eau et l’énergie',
      liste: [
        {
          href: 'https://www.jeconomiseleau.org/',
          titre: 'J’économise l’eau',
          texte: 'Un guide pour les collectivités et les établissements.',
        },
        {
          href: 'https://www.eaufrance.fr/',
          titre: 'Eaufrance',
          texte: 'Les données et l’état des ressources en eau.',
        },
        {
          href: 'https://vigieau.gouv.fr/',
          titre: 'VigiEau',
          texte: 'Les restrictions d’usage de l’eau, commune par commune.',
        },
        {
          href: 'https://librairie.ademe.fr/',
          titre: 'Librairie de l’Ademe',
          texte: 'Les études de référence sur les économies d’eau et d’énergie.',
        },
      ],
    },
    fin: {
      titre: '« Faire avec vous, mais pas à votre place »',
      texte: 'Pour que la culture des économies soit la vôtre, parlons ensemble de votre patrimoine.',
    },
  },
};
