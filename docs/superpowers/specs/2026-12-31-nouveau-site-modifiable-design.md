# Nouvelle version du site modifiable par le client

**But.** Le gérant change seul textes et photos de `/nouveau/`, et ajoute des éléments, sans pouvoir casser le design.

**Approches envisagées.** (1) éléments ajoutés dans les sections existantes seulement ; (2) en plus, des sections
entières prises parmi des modèles ; (3) en plus, des pages entières. **Retenue : (2)** — souple, design protégé.

**Ce que voit le gérant.** Connecté, la barre « Modifier cette page » ouvre un panneau ; la page suit la saisie.
Enregistrer, puis « Publier » dans le back-office, comme sur le site actuel.

- Photos : remplacer (Cloudinary), recadrage automatique, clic sur la photo pour choisir le point à garder visible.
- Listes (étapes, questions, liens, sources, professionnels, partenaires) : ajouter, supprimer, déplacer, entre un
  minimum et un maximum.
- « Ajouter une section » : photo et texte, textes, questions, grande photo, vignettes ; placées avant l'écran de contact.
- Parcs : choisis dans la liste des 66 parcs de métropole ; le contour se place seul, le logo est à déposer.
- Dernier écran : commun à toutes les pages, modifiable depuis chacune.

**Hors de portée.** Photos et points de la maison de l'accueil (calés au pixel), textes légaux et de contact, menu,
création de pages, parcs d'outre-mer (hors de la carte), site actuel.

**Technique.** Un document `settings/nouveau-<page>` par page (règles Firestore déjà en place), lu au build. Sans
document, le contenu d'origine du dépôt s'affiche. Une description des champs (`nouveau-champs.ts`) sert à la fois
au formulaire et à la validation ; un document invalide arrête la publication.
