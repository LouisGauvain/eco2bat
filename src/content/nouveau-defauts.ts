import type { Contenus } from './nouveau-contenu';

/** Contenu d'origine de la nouvelle version : affiché tant que le gérant n'a pas enregistré la page. */
export const defauts: Contenus = {
  accueil: {
    seo: {
      titre: 'Économies d’eau et d’énergie, Bouches-du-Rhône',
      description:
        'DPE, audit énergétique, infiltrométrie, conseil en économie d’eau et d’électricité. À La Ciotat, dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard.',
    },
    maison: {
      depart: {
        titre: 'Voyez par où s’échappe votre énergie.',
        texte: 'Promenez la caméra thermique sur la maison et cliquez sur les points qu’elle révèle.',
        bouton: 'Demander une visite',
      },
      chaleur: {
        titre: 'Voici par où la chaleur s’échappe.',
        texte:
          'En jaune et orange, ce qui est chaud : la maison perd sa chaleur par les fenêtres, le toit, le plancher et la porte. En violet, ce qui reste froid.',
      },
      toiture: {
        titre: 'On regarde sous les tuiles.',
        texte:
          'Le toit est-il isolé ? Nous dressons l’état des lieux de l’existant, puis les améliorations possibles.',
      },
      interieur: {
        titre: 'On entre chez vous.',
        texte:
          'Radiateurs, ballon d’eau chaude, réseau d’eau : nous recensons ce qui est en place, puis nous modélisons le logement.',
      },
      porte: {
        titre: 'On cherche les fuites d’air.',
        texte:
          'L’essai porte soufflante met la maison sous pression. L’air passe alors par chaque défaut, et on les repère un à un.',
      },
    },
    besoin: {
      titre: 'De quoi \navez-vous besoin ?',
      liste: [
        {
          page: 'renovation',
          titre: 'Rénovation énergétique',
          texte: 'Vous achetez, ou vous préparez des travaux.',
          reponse: 'Avant des travaux, on regarde l’existant, vos besoins et ce qui est possible.',
          photo: {
            url: '/nouveau/lien-renovation.webp',
          },
          exemple: 'Je prépare des travaux',
        },
        {
          page: 'dpe',
          titre: 'DPE',
          texte: 'Vous vendez ou vous louez un logement.',
          reponse: 'Pour vendre ou louer un logement, il vous faut un DPE.',
          photo: {
            url: '/nouveau/lien-dpe.webp',
          },
          exemple: 'Je loue mon appartement',
        },
        {
          page: 'audit',
          titre: 'Audit énergétique',
          texte: 'Vous vendez une maison classée E, F ou G.',
          reponse: 'Pour vendre une maison classée E, F ou G, il faut un audit énergétique.',
          photo: {
            url: '/nouveau/lien-audit.webp',
          },
          exemple: 'Je vends ma maison classée F',
        },
        {
          page: 'mesures',
          titre: 'Mesures physiques',
          texte: 'Vous voulez compléter un diagnostic par des mesures sur place.',
          reponse: 'On vient mesurer sur place, pour compléter le diagnostic.',
          photo: {
            url: '/nouveau/lien-mesures.webp',
          },
          exemple: 'Il y a des courants d’air',
        },
        {
          page: 'rt2012',
          titre: 'Contrôles RT2012',
          texte: 'Le chantier de votre maison neuve est terminé.',
          reponse: 'Une maison individuelle neuve doit être contrôlée une fois le chantier terminé.',
          photo: {
            url: '/nouveau/client-chantier.webp',
          },
          exemple: 'Ma maison neuve est terminée',
        },
        {
          page: 'eauEnergie',
          titre: 'Économies d’eau et d’énergie',
          texte: 'Vous gérez les bâtiments d’une collectivité ou un site touristique.',
          reponse:
            'Nous réalisons des diagnostics eau et énergie pour les collectivités et les sites touristiques.',
          photo: {
            url: '/nouveau/vue-mairie.webp',
          },
          exemple: 'Je gère un camping',
        },
        {
          page: 'quiSommesNous',
          titre: 'Qui sommes-nous',
          texte: 'Vous voulez savoir à qui vous aurez affaire.',
          reponse: 'Pierre-Yves Venaille, ingénieur Arts et Métiers, a fondé ECO2BAT en 2008.',
          photo: {
            url: '/nouveau/pierre-yves.jpg',
          },
          exemple: '',
        },
      ],
    },
    sections: [],
  },
  quiSommesNous: {
    seo: {
      titre: 'Qui sommes-nous',
      description:
        'Pierre-Yves Venaille, ingénieur Arts et Métiers, a fondé ECO2BAT en 2008. Nos clients, nos partenaires et les parcs que nous accompagnons.',
    },
    tete: {
      photo: {
        url: '/nouveau/pierre-yves.jpg',
        alt: 'Pierre-Yves Venaille, fondateur d’ECO2BAT',
      },
      portrait: {
        url: '/nouveau/pierre-yves-rond.webp',
      },
      titre: 'Vous aurez affaire à une personne, du premier appel au rapport.',
      nom: 'Pierre-Yves Venaille',
      fonction: 'Ingénieur Arts et Métiers, fondateur d’ECO2BAT en 2008',
    },
    questions: {
      liste: [
        {
          question: 'DPE ou audit énergétique : que me faut-il ?',
          reponse:
            'Le DPE est exigé pour toute vente ou mise en location. Pour vendre une maison classée E, F ou G, un audit énergétique est en plus obligatoire. L’audit est aussi la bonne base pour un projet de travaux.',
        },
        {
          question: 'Montez-vous les dossiers MaPrimeRénov’ ?',
          reponse:
            'Non. Le montage des demandes de financement d’une maison individuelle est assuré par un prestataire Mon Accompagnateur Rénov’ agréé. Nous réalisons en revanche l’audit énergétique exigé par ces dispositifs.',
        },
        {
          question: 'Le DPE est-il obligatoire pour mon immeuble collectif ?',
          reponse:
            'Selon leur nombre de lots, les immeubles de logements collectifs de plus de 10 ans doivent pouvoir présenter un DPE, et l’actualiser tous les 10 ans.',
        },
        {
          question: 'Intervenez-vous sur les bâtiments tertiaires ?',
          reponse:
            'Oui. ECO2BAT dispose des certifications DPE et audit énergétique pour les maisons individuelles, les immeubles collectifs et les bâtiments tertiaires.',
        },
      ],
    },
    pros: {
      titre: 'Nous travaillons aussi avec les professionnels.',
      liste: [
        {
          nom: 'Copropriétés',
          texte:
            'Le DPE de l’immeuble, son audit énergétique et les travaux à prévoir, pour les syndics et les conseils syndicaux.',
          photo: {
            url: '/nouveau/client-copro.webp',
          },
          pages: ['dpe', 'audit', 'renovation'],
        },
        {
          nom: 'Hôtels, campings, gîtes',
          texte: 'Où partent l’eau et l’énergie, et comment en consommer moins.',
          photo: {
            url: '/nouveau/client-tourisme.webp',
          },
          pages: ['eauEnergie'],
        },
        {
          nom: 'Architectes, artisans',
          texte: 'L’étanchéité à l’air contrôlée avant la fin du chantier.',
          photo: {
            url: '/nouveau/client-chantier.webp',
          },
          pages: ['rt2012', 'mesures'],
        },
        {
          nom: 'Notaires, experts',
          texte: 'Le DPE et l’audit pour une vente, des mesures sur place pour une expertise judiciaire.',
          photo: {
            url: '/nouveau/client-notaire.webp',
          },
          pages: ['dpe', 'audit', 'mesures'],
        },
      ],
    },
    parcs: {
      titre: 'Douze parcs accompagnés, des Pyrénées au Queyras.',
      texte:
        'Depuis La Ciotat, nous travaillons aussi avec des mairies, des syndicats mixtes et des établissements publics de bassin.',
      liste: [
        {
          id: 'pyr',
          logo: {
            url: '/references/pnr-pyrenees-catalanes.jpg',
          },
        },
        {
          id: 'nar',
          logo: {
            url: '/references/pnr-narbonnaise.jpg',
          },
        },
        {
          id: 'cev',
          logo: {
            url: '/references/parc-national-cevennes.png',
          },
        },
        {
          id: 'cam',
          logo: {
            url: '/references/pnr-camargue.jpg',
          },
        },
        {
          id: 'alp',
          logo: {
            url: '/references/pnr-alpilles.png',
          },
        },
        {
          id: 'lub',
          logo: {
            url: '/references/pnr-luberon.jpg',
          },
        },
        {
          id: 'ven',
          logo: {
            url: '/references/pnr-mont-ventoux.png',
          },
        },
        {
          id: 'bar',
          logo: {
            url: '/references/pnr-baronnies-provencales.png',
          },
        },
        {
          id: 'bau',
          logo: {
            url: '/references/pnr-sainte-baume.png',
          },
        },
        {
          id: 'ver',
          logo: {
            url: '/references/pnr-verdon.jpg',
          },
        },
        {
          id: 'aza',
          logo: {
            url: '/references/pnr-prealpes-azur.png',
          },
        },
        {
          id: 'que',
          logo: {
            url: '/references/pnr-queyras.png',
          },
        },
      ],
    },
    partenaires: {
      titre: 'Nous travaillons avec',
      liste: [
        {
          nom: 'SAVEnergie',
          href: 'https://www.savenergie.com/',
          logo: {
            url: '/partenaires/savenergie.png',
          },
          taille: 'moyen',
        },
        {
          nom: 'Solair & Associés',
          href: 'https://www.entreprise-solair.com/',
          logo: {
            url: '/partenaires/solair.png',
          },
          taille: 'petit',
        },
        {
          nom: 'Ekosud',
          href: 'https://ekosud.fr/',
          logo: {
            url: '/partenaires/ekosud.png',
          },
          taille: 'grand',
        },
        {
          nom: 'APZ-i Diagnostics',
          href: 'https://apzidiagnostics.com/',
          logo: {
            url: '/partenaires/apzi-diagnostics.png',
          },
          taille: 'grand',
        },
        {
          nom: 'Idem',
          href: '',
          logo: {
            url: '',
          },
          taille: 'moyen',
        },
        {
          nom: 'Indyen',
          href: '',
          logo: {
            url: '',
          },
          taille: 'moyen',
        },
      ],
    },
    sections: [],
  },
  dpe: {
    seo: {
      titre: 'DPE à La Ciotat et dans les Bouches-du-Rhône',
      description:
        'DPE pour vendre ou louer un logement, DPE collectif d’immeuble. À La Ciotat et dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard.',
    },
    tete: {
      photo: {
        url: '/nouveau/raison-vendre.webp',
        alt: 'Un diagnostiqueur, tablette et mètre laser en main, devant une maison en pierre',
        miroir: true,
      },
      titre: 'Diagnostic de performance énergétique',
      chapeau:
        'Le DPE est exigé pour vendre ou louer un logement. C’est aussi un outil précieux pour mesurer l’efficacité d’une rénovation.',
      bouton: 'Demander un DPE',
    },
    etapes: {
      titre: 'Ce que comprend un DPE',
      liste: [
        {
          titre: 'Nous recensons',
          texte: 'Les isolations et les équipements thermiques en place.',
          photo: {
            url: '/nouveau/dpe-1.webp',
          },
        },
        {
          titre: 'Nous modélisons',
          texte: 'L’état thermique du logement, tel qu’il est aujourd’hui.',
          photo: {
            url: '/nouveau/dpe-2.webp',
          },
        },
        {
          titre: 'Nous proposons',
          texte: 'Des travaux de rénovation, avec le calcul de leur efficacité par rapport à l’état initial.',
          photo: {
            url: '/nouveau/dpe-3.webp',
          },
        },
        {
          titre: 'Nous vous remettons',
          texte: 'Un compte rendu au format PDF.',
          photo: {
            url: '/nouveau/dpe-4.webp',
          },
        },
      ],
    },
    focus: {
      photo: {
        url: '/nouveau/dpe-immeuble.webp',
      },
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
          lien: {
            page: '',
            texte: '',
          },
        },
        {
          titre: 'Pour le tertiaire',
          texte:
            'Le DPE est basé sur des factures d’énergie. Ce n’est pas un outil adapté pour mener un projet de rénovation : préférez',
          lien: {
            page: 'audit',
            texte: 'l’audit énergétique',
          },
        },
      ],
    },
    zone: {
      titre: 'Où nous intervenons',
      blocs: [
        {
          titre: 'Bouches-du-Rhône et départements voisins',
          texte:
            'Basés à La Ciotat, nous réalisons des DPE dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard.',
          lien: {
            page: '',
            texte: '',
          },
        },
      ],
    },
    liens: {
      titre: 'Au-delà du DPE',
      liste: [
        {
          page: 'audit',
          photo: {
            url: '/nouveau/lien-audit.webp',
          },
          titre: 'Audit énergétique',
          texte:
            'Obligatoire en plus du DPE pour vendre une maison individuelle ou un immeuble en monopropriété classé E, F ou G.',
        },
        {
          page: 'renovation',
          photo: {
            url: '/nouveau/lien-renovation.webp',
          },
          titre: 'Rénovation énergétique',
          texte: 'Le DPE mesure l’existant, le conseil en rénovation ordonne les travaux.',
        },
        {
          page: 'mesures',
          photo: {
            url: '/nouveau/lien-mesures.webp',
          },
          titre: 'Mesures physiques',
          texte: 'Quand le calcul réglementaire s’éloigne du réel, la mesure sur site tranche.',
        },
      ],
    },
    sources: {
      titre: '',
      note: '',
      liste: [],
    },
    sections: [],
  },
  audit: {
    seo: {
      titre: 'Audit énergétique dans les Bouches-du-Rhône',
      description:
        'Audit énergétique pour vendre une maison classée E, F ou G ou financer des travaux. À La Ciotat et dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard.',
    },
    tete: {
      photo: {
        url: '/nouveau/tete-audit.webp',
        alt: 'Une maison à l’infrarouge, avant et après travaux',
        cadrage: '62% 60%',
      },
      titre: 'Audit énergétique',
      chapeau:
        'Les maisons individuelles et les immeubles en monopropriété classés E, F ou G ne peuvent plus être vendus sans un audit énergétique.',
      bouton: 'Demander un audit',
    },
    etapes: {
      titre: 'Trois situations qui appellent un audit',
      liste: [
        {
          titre: 'Vendre',
          texte:
            'L’audit réglementaire (AER) est obligatoire pour vendre une maison individuelle ou un immeuble en monopropriété classé E, F ou G.',
          photo: {
            url: '/nouveau/vue-visite.webp',
          },
        },
        {
          titre: 'Financer',
          texte: 'L’audit volontaire est exigé par les dispositifs actuels : MaPrimeRénov’, CEE, éco-PTZ…',
          photo: {
            url: '/nouveau/dpe-4.webp',
          },
        },
        {
          titre: 'Rénover',
          texte: 'Il est pertinent avant de lancer des travaux de rénovation énergétique.',
          photo: {
            url: '/nouveau/vue-isolant.webp',
          },
        },
      ],
    },
    focus: {
      photo: {
        url: '/nouveau/dpe-immeuble.webp',
      },
      titre: 'DPE et audit, deux certifications distinctes',
      textes: [
        'La méthode de calcul (3CL) est la même pour le DPE et pour l’audit, mais les compétences certifiées sont différentes.',
        'ECO2BAT dispose des deux certifications, pour les maisons individuelles, les immeubles collectifs et les bâtiments tertiaires.',
      ],
    },
    limites: {
      titre: '',
      blocs: [],
    },
    zone: {
      titre: 'Où nous intervenons',
      blocs: [
        {
          titre: 'Bouches-du-Rhône et départements voisins',
          texte:
            'Basés à La Ciotat, nous réalisons des audits énergétiques, réglementaires ou volontaires, dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard.',
          lien: {
            page: '',
            texte: '',
          },
        },
      ],
    },
    liens: {
      titre: 'Avant ou après l’audit',
      liste: [
        {
          page: 'dpe',
          photo: {
            url: '/nouveau/lien-dpe.webp',
          },
          titre: 'DPE',
          texte: 'Même méthode de calcul, mais une autre finalité : il est exigé pour vendre ou louer.',
        },
        {
          page: 'renovation',
          photo: {
            url: '/nouveau/lien-renovation.webp',
          },
          titre: 'Rénovation énergétique',
          texte: 'L’audit chiffre les scénarios, le conseil vous aide à ordonner les travaux et à les mener.',
        },
        {
          page: 'mesures',
          photo: {
            url: '/nouveau/lien-mesures.webp',
          },
          titre: 'Mesures physiques',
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
    sections: [],
  },
  renovation: {
    seo: {
      titre: 'Rénovation énergétique, Bouches-du-Rhône',
      description:
        'Conseil en rénovation énergétique : état des lieux, priorités et travaux. À La Ciotat et dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard.',
    },
    tete: {
      photo: {
        url: '/nouveau/raison-renover.webp',
        alt: 'Pose d’un isolant sous une toiture ancienne',
        cadrage: '50% 40%',
        miroir: true,
      },
      titre: 'Rénovation énergétique',
      chapeau:
        'Agir dans l’urgence ne permet pas de réfléchir sereinement. Rénover, c’est prendre le temps de regarder l’existant, les besoins et les opportunités de travaux.',
      bouton: 'Parler de votre projet',
    },
    etapes: {
      titre: 'Les bons moments pour y penser',
      liste: [
        {
          titre: 'À l’achat du bien',
          texte: 'Pour connaître son état et prévoir les travaux utiles.',
          photo: {
            url: '/nouveau/vue-visite.webp',
          },
        },
        {
          titre: 'Lors d’un aménagement',
          texte: 'Quand vous refaites l’intérieur.',
          photo: {
            url: '/nouveau/dpe-1.webp',
          },
        },
        {
          titre: 'Au ravalement',
          texte: 'Ou au moment de refaire l’étanchéité.',
          photo: {
            url: '/nouveau/vue-facade.webp',
          },
        },
        {
          titre: 'Quand la chaudière vieillit',
          texte: 'Avant de devoir la changer dans l’urgence.',
          photo: {
            url: '/nouveau/dpe-2.webp',
          },
        },
      ],
    },
    focus: {
      photo: {
        url: '/nouveau/vue-matin.webp',
      },
      titre: 'Le bâti d’abord, les équipements ensuite',
      textes: [
        'On commence par le bâti : l’isolation, l’étanchéité à l’air, l’inertie. Puis viennent le chauffage, l’eau chaude et la ventilation.',
        'Pour compléter l’inventaire, il est pertinent d’analyser ou de mesurer les consommations par usage.',
      ],
    },
    limites: {
      titre: '',
      blocs: [],
    },
    zone: {
      titre: 'Où nous intervenons',
      blocs: [
        {
          titre: 'Bouches-du-Rhône et départements voisins',
          texte:
            'Basés à La Ciotat, nous vous conseillons sur votre rénovation énergétique dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard.',
          lien: {
            page: '',
            texte: '',
          },
        },
      ],
    },
    liens: {
      titre: 'Nos missions prennent plusieurs formes',
      liste: [
        {
          page: 'parler',
          photo: {
            url: '/nouveau/client-chantier.webp',
          },
          titre: 'Conseil simple',
          texte: 'Un diagnostic de terrain, sans calcul réglementaire, pour ordonner les priorités.',
        },
        {
          page: 'dpe',
          photo: {
            url: '/nouveau/lien-dpe.webp',
          },
          titre: 'DPE',
          texte: 'Exigé pour vendre ou louer, et point de départ pour mesurer une rénovation.',
        },
        {
          page: 'audit',
          photo: {
            url: '/nouveau/lien-audit.webp',
          },
          titre: 'Audit énergétique',
          texte:
            'Obligatoire pour certaines ventes, volontaire pour préparer des travaux et leurs financements.',
        },
        {
          page: 'mesures',
          photo: {
            url: '/nouveau/lien-mesures.webp',
          },
          titre: 'Mesures physiques',
          texte: 'Thermographie, perméabilité à l’air, enregistrement des consommations.',
        },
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
        {
          href: 'https://www.ademe.fr/',
          titre: 'Ademe',
          texte: 'Les guides et données de référence.',
        },
      ],
    },
    sections: [],
  },
  mesures: {
    seo: {
      titre: 'Infiltrométrie et thermographie, Bouches-du-Rhône',
      description:
        'Infiltrométrie (porte soufflante), caméra thermique et suivi des consommations dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard.',
    },
    tete: {
      photo: {
        url: '/nouveau/raison-chantier.webp',
        alt: 'Un technicien règle une porte soufflante',
        cadrage: '60% 45%',
      },
      titre: 'Mesures physiques du bâtiment',
      chapeau: 'L’instrumentation d’un bâtiment permet de compléter un diagnostic de terrain.',
      bouton: 'Demander une mesure',
    },
    etapes: {
      titre: 'Ce que nous pouvons mesurer',
      liste: [
        {
          titre: 'La chaleur',
          texte:
            'Dans certaines conditions, la caméra infrarouge montre l’homogénéité d’une isolation et les déperditions thermiques.',
          photo: {
            url: '/nouveau/dpe-2.webp',
          },
        },
        {
          titre: 'L’air',
          texte:
            'La porte soufflante donne le niveau d’étanchéité à l’air du bâti, et révèle les défauts d’isolation dès que le bâti est soumis au vent.',
          photo: {
            url: '/nouveau/vue-porte.webp',
          },
        },
        {
          titre: 'L’électricité',
          texte:
            'Quand un compteur alimente plusieurs usages, l’enregistrement montre le poids de chacun et les éventuels usages permanents.',
          photo: {
            url: '/nouveau/dpe-1.webp',
          },
        },
        {
          titre: 'Température et humidité',
          texte:
            'Leur enregistrement permet en général de vérifier l’efficacité d’une régulation de chauffage.',
          photo: {
            url: '/nouveau/vue-nuit.webp',
          },
        },
      ],
    },
    focus: {
      photo: {
        url: '/nouveau/vue-visite.webp',
      },
      titre: 'Définir l’objectif avant de mesurer',
      textes: [
        'Avant une campagne de mesure, il faut bien définir l’objectif recherché et les conditions d’essai nécessaires.',
      ],
    },
    limites: {
      titre: '',
      blocs: [],
    },
    zone: {
      titre: 'Où nous intervenons',
      blocs: [
        {
          titre: 'Infiltrométrie',
          texte:
            'Basés à La Ciotat, nous réalisons des tests d’infiltrométrie à la porte soufflante dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard. Pour une maison neuve, le test fait partie des',
          lien: {
            page: 'rt2012',
            texte: 'contrôles RT2012',
          },
        },
        {
          titre: 'Consommations d’eau et d’électricité',
          texte:
            'Dans les mêmes départements, nous mesurons les consommations d’un bâtiment. Pour une collectivité ou un site touristique, voyez notre',
          lien: {
            page: 'eauEnergie',
            texte: 'conseil en économie d’eau et d’énergie',
          },
        },
      ],
    },
    liens: {
      titre: 'À quoi servent ces mesures',
      liste: [
        {
          page: 'rt2012',
          photo: {
            url: '/nouveau/client-chantier.webp',
          },
          titre: 'Contrôles RT2012',
          texte: 'L’essai porte soufflante dans son cadre réglementaire, pour une construction neuve.',
        },
        {
          page: 'renovation',
          photo: {
            url: '/nouveau/lien-renovation.webp',
          },
          titre: 'Rénovation énergétique',
          texte: 'La mesure complète le diagnostic de terrain et fiabilise les priorités de travaux.',
        },
        {
          page: 'audit',
          photo: {
            url: '/nouveau/lien-audit.webp',
          },
          titre: 'Audit énergétique',
          texte: 'L’instrumentation confirme sur site les hypothèses du calcul réglementaire.',
        },
      ],
    },
    sources: {
      titre: '',
      note: '',
      liste: [],
    },
    sections: [],
  },
  rt2012: {
    seo: {
      titre: 'Test RT2012 et infiltrométrie, Bouches-du-Rhône',
      description:
        'Test d’infiltrométrie et attestation RT2012 de fin de chantier pour maison neuve : Bouches-du-Rhône, Var, Vaucluse et Gard.',
    },
    tete: {
      photo: {
        url: '/nouveau/tete-chantier.webp',
        alt: 'Un architecte et un artisan lisent un plan sur un chantier',
        cadrage: '50% 40%',
      },
      titre: 'Contrôles RT2012 de fin de chantier',
      chapeau:
        'Pour une maison individuelle neuve, le maître d’ouvrage doit faire contrôler le chantier terminé. La référence est l’étude thermique du permis de construire.',
      bouton: 'Demander un contrôle',
    },
    etapes: {
      titre: 'Deux vérifications en fin de chantier',
      liste: [
        {
          titre: 'L’étanchéité à l’air',
          texte:
            'Le niveau de perméabilité à l’air de la maison, par un essai porte soufflante (infiltrométrie).',
          photo: {
            url: '/nouveau/vue-porte.webp',
          },
        },
        {
          titre: 'Isolants et équipements',
          texte: 'La cohérence de leurs performances avec ce qui était prévu.',
          photo: {
            url: '/nouveau/vue-isolant.webp',
          },
        },
      ],
    },
    focus: {
      photo: {
        url: '/nouveau/dpe-4.webp',
      },
      titre: 'L’attestation demandée par la mairie',
      textes: [
        'Le contrôle permet de rédiger « l’attestation du respect de la réglementation thermique à l’achèvement des travaux ».',
        'La mairie la demande pour la déclaration d’achèvement des travaux.',
      ],
    },
    limites: {
      titre: '',
      blocs: [],
    },
    zone: {
      titre: 'Où nous intervenons',
      blocs: [
        {
          titre: 'Bouches-du-Rhône et départements voisins',
          texte:
            'Basés à La Ciotat, nous réalisons l’infiltrométrie et l’attestation de fin de chantier dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard. Pour un bâtiment existant, voyez nos',
          lien: {
            page: 'mesures',
            texte: 'mesures physiques',
          },
        },
      ],
    },
    liens: {
      titre: 'Autour du contrôle',
      liste: [
        {
          page: 'mesures',
          photo: {
            url: '/nouveau/lien-mesures.webp',
          },
          titre: 'Mesures physiques',
          texte:
            'La porte soufflante et la caméra infrarouge, hors obligation réglementaire, sur un bâti existant.',
        },
        {
          page: 'dpe',
          photo: {
            url: '/nouveau/lien-dpe.webp',
          },
          titre: 'DPE',
          texte: 'Le DPE neuf, établi à la livraison du logement.',
        },
      ],
    },
    sources: {
      titre: 'Les textes de référence',
      note: '',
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
    sections: [],
  },
  eauEnergie: {
    seo: {
      titre: 'Économies d’eau et d’électricité, Bouches-du-Rhône',
      description:
        'Conseil en économie d’eau et d’électricité pour collectivités et sites touristiques : Bouches-du-Rhône, Var, Vaucluse et Gard.',
    },
    tete: {
      photo: {
        url: '/nouveau/raison-patrimoine.webp',
        alt: 'Mairie de village provençal, sur une place avec une fontaine',
        cadrage: '50% 45%',
      },
      titre: 'Économies d’eau et d’énergie',
      chapeau:
        'Vous gérez un patrimoine et voulez faire des économies, mais par où commencer ? Depuis 2008, nous réalisons des diagnostics eau et énergie pour les collectivités et les établissements touristiques.',
      bouton: 'Parler de votre patrimoine',
    },
    etapes: {
      titre: 'Assistance à maîtrise d’ouvrage : les étapes de l’étude',
      liste: [
        {
          titre: 'Analyser',
          texte: 'Les données de facturation.',
          photo: {
            url: '/nouveau/dpe-4.webp',
          },
        },
        {
          titre: 'Identifier',
          texte: 'Les compteurs d’eau et d’énergie sensibles, à l’échelle de votre patrimoine.',
          photo: {
            url: '/nouveau/vue-mairie.webp',
          },
        },
        {
          titre: 'Visiter',
          texte: 'Les sites, rencontrer les usagers et caractériser les consommations.',
          photo: {
            url: '/nouveau/vue-visite.webp',
          },
        },
        {
          titre: 'Préconiser',
          texte: 'Des actions de gestion, de pratiques et d’équipements, avec les gains chiffrés.',
          photo: {
            url: '/nouveau/vue-isolant.webp',
          },
        },
        {
          titre: 'Vérifier',
          texte: 'La mise en œuvre et l’efficacité.',
          photo: {
            url: '/nouveau/vue-matin.webp',
          },
        },
      ],
    },
    focus: {
      photo: {
        url: '/nouveau/grand-hotel.webp',
      },
      titre: 'Une rémunération liée aux économies',
      textes: [
        'Dans certains cas, nous pouvons proposer un accompagnement rémunéré en partie sur les économies d’énergie.',
      ],
    },
    limites: {
      titre: '',
      blocs: [],
    },
    zone: {
      titre: 'Où nous intervenons',
      blocs: [
        {
          titre: 'Bouches-du-Rhône et départements voisins',
          texte:
            'Basés à La Ciotat, nous conseillons les collectivités et les sites touristiques sur leurs économies d’eau et d’électricité dans les Bouches-du-Rhône, le Var, le Vaucluse et le Gard.',
          lien: {
            page: '',
            texte: '',
          },
        },
        {
          titre: 'Ailleurs en France',
          texte: 'Nous accompagnons aussi des parcs naturels, des Pyrénées au Queyras.',
          lien: {
            page: '',
            texte: '',
          },
        },
      ],
    },
    liens: {
      titre: 'Les outils de la mission',
      liste: [
        {
          page: 'mesures',
          photo: {
            url: '/nouveau/lien-mesures.webp',
          },
          titre: 'Mesures physiques',
          texte:
            'Enregistrement des consommations, thermographie, perméabilité à l’air : caractériser avant de préconiser.',
        },
        {
          page: 'renovation',
          photo: {
            url: '/nouveau/lien-renovation.webp',
          },
          titre: 'Rénovation énergétique',
          texte: 'Pour le patrimoine bâti, le même raisonnement : le bâti d’abord, les équipements ensuite.',
        },
      ],
    },
    sources: {
      titre: 'Ressources sur l’eau et l’énergie',
      note: '',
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
    sections: [],
  },
  commun: {
    fin: {
      photo: {
        url: '/nouveau/nuit.webp',
      },
      titre: 'Parlons de votre bâtiment.',
      nom: 'Pierre-Yves Venaille',
      texte: 'Nous vous conseillerons sur les missions adaptées à votre situation et à votre patrimoine.',
      bouton: 'Écrire à Pierre-Yves',
    },
  },
};
