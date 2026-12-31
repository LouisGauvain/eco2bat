'use client';

import { Fragment } from 'react';

import { adresses } from '@/content/nouveau';
import type { ContenuAccueil, ContenuCommun } from '@/content/nouveau-contenu';
import { useContenu } from '@/lib/nouveau-live';

import { Animations } from './Animations';
import { Fin } from './Fin';
import { Pastilles } from './Pastilles';
import { Photo } from './Photo';
import { Sections } from './Sections';

/** Points de la maison, révélés par la caméra. `scene` : rang du texte affiché et de l'animation jouée (`animations/visite.js`). */
const points = [
  { scene: 2, nom: 'Toiture' },
  { scene: 1, nom: 'Fenêtres' },
  { scene: 3, nom: 'Intérieur' },
  { scene: 4, nom: 'Porte d’entrée' },
];

/**
 * Accueil de la nouvelle version : la maison, sa caméra thermique qui révèle les points à
 * cliquer, le sommaire des pages (`animations/demande.js`), et le même dernier écran que les autres pages. Les légendes sont ajoutées par `animations/visite.js`.
 */
export function Accueil({ contenu, commun }: { contenu: ContenuAccueil; commun: ContenuCommun }) {
  const { maison, besoin, sections } = useContenu('accueil', contenu);
  const exemples = besoin.liste.filter(({ exemple }) => exemple);

  return (
    <>
      <section className="view" id="view" data-nuit>
        <div className="pic" id="pic">
          <picture>
            <source media="(max-width:600px)" srcSet="/nouveau/nuit-m.webp" />
            <img
              id="base"
              src="/nouveau/nuit.webp"
              alt="Maison provençale ancienne à la tombée de la nuit"
              fetchPriority="high"
            />
          </picture>
          <canvas id="c" aria-hidden="true"></canvas>
          <div id="labs" aria-hidden="true"></div>
          <div className="lens off" id="lens" aria-hidden="true">
            <i className="t" id="t" style={{ fontStyle: 'normal' }}></i>
            <i className="x"></i>
            <i className="s"></i>
            <span className="cap off" id="cap"></span>
          </div>
          <div className="pts" id="pts" role="group" aria-label="Où nous intervenons dans la maison">
            {points.map(({ scene, nom }) => (
              <button key={scene} type="button" data-scene={scene} aria-pressed={false}>
                <i></i>
                <span>{nom}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="txt" id="x1">
          <h1>{maison.depart.titre}</h1>
          <p className="souris">{maison.depart.texte}</p>
          <p className="doigt">
            <b id="dit">Votre maison sous la caméra thermique</b>
            Touchez un point pour voir ce qui se passe.
          </p>
          <a className="btn" href="#parler">
            {maison.depart.bouton}
          </a>
        </div>
        <div className="txt off">
          <h2>{maison.chaleur.titre}</h2>
          <p>{maison.chaleur.texte}</p>
          <a className="go" href={adresses.mesures}>
            Mesures physiques du bâtiment
          </a>
        </div>
        <div className="txt off">
          <h2>{maison.toiture.titre}</h2>
          <p>{maison.toiture.texte}</p>
          <a className="go" href={adresses.renovation}>
            Rénovation énergétique
          </a>
        </div>
        <div className="txt off">
          <h2>{maison.interieur.titre}</h2>
          <p>{maison.interieur.texte}</p>
          <a className="go" href={adresses.dpe}>
            DPE
          </a>
          <a className="go" href={adresses.audit}>
            Audit énergétique
          </a>
        </div>
        <div className="txt off">
          <h2>{maison.porte.titre}</h2>
          <p>{maison.porte.texte}</p>
          <a className="go" href={adresses.rt2012}>
            Contrôles RT2012
          </a>
        </div>
      </section>
      <section className="besoin" id="besoin">
        <div className="wrap">
          <h2>
            {besoin.titre.split('\n').map((ligne, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {ligne}
              </Fragment>
            ))}
          </h2>
          <div className="dem">
            <form>
              <input
                type="text"
                aria-label="Décrivez votre besoin"
                placeholder="J’ai froid chez moi"
                autoComplete="off"
              />
              <button aria-label="Trouver la bonne page">
                <svg
                  viewBox="0 0 22 22"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    d="M3 11h16M12.5 4.5 19 11l-6.5 6.5"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </form>
            <p className="rep" aria-live="polite">
              Ou choisissez votre situation&nbsp;:
            </p>
            <div className="choix">
              {exemples.map(({ page, exemple }) => (
                <button key={page} type="button" aria-pressed={false}>
                  {exemple}
                </button>
              ))}
            </div>
          </div>
          <ul className="bandes">
            {besoin.liste.map(({ page, titre, texte, photo, reponse }, i) => (
              <li key={page} className={i === 0 ? 'on' : undefined} data-page={page} data-reponse={reponse}>
                <a href={adresses[page]}>
                  <Photo photo={photo} sizes="540px" loading="lazy" />
                  <b aria-hidden="true">{titre}</b>
                  <div>
                    <h3>{titre}</h3>
                    <p>{texte}</p>
                    <span>Voir la page</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
          <Pastilles nombre={besoin.liste.length} />
        </div>
      </section>
      <Sections sections={sections} />
      <Fin commun={commun} />
      <Animations page="accueil" />
    </>
  );
}
