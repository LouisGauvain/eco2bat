'use client';

/* eslint-disable @next/next/no-img-element -- images déjà dimensionnées, servies telles quelles */
import { useEffect, useState, type CSSProperties } from 'react';

import { adresses, menu } from '@/content/nouveau';
import type { ContenuCommun, ContenuQui, Parc } from '@/content/nouveau-contenu';
import { useContenu } from '@/lib/nouveau-live';

import { Animations } from './Animations';
import { Fin } from './Fin';
import { Pastilles } from './Pastilles';
import { Photo } from './Photo';
import { Sections } from './Sections';
import { Telephone } from './Telephone';

/** Dimensions de `france.webp` et place de La Ciotat : le repère des contours de `parcs.json`. */
const carte = { largeur: 2710, hauteur: 2608, ciotat: [1970, 2144] };

/**
 * « Qui sommes-nous » : la personne et ses réponses, les clients, le territoire, les partenaires.
 * `animations/qui-sommes-nous.js` ouvre les questions et cadre la carte.
 */
export function QuiSommesNous({
  contenu,
  commun,
  contours,
}: {
  contenu: ContenuQui;
  commun: ContenuCommun;
  /** Contours des parcs publiés. */
  contours: Record<string, Parc>;
}) {
  const { tete, questions, pros, parcs, partenaires, sections } = useContenu('quiSommesNous', contenu);

  // Le gérant ajoute un parc : son contour vient du catalogue complet, chargé à ce moment-là.
  const [catalogue, setCatalogue] = useState(contours);
  const manque = parcs.liste.some(({ id }) => id && !catalogue[id]);
  useEffect(() => {
    if (manque) void import('@/content/parcs.json').then((m) => setCatalogue(m.default));
  }, [manque]);
  const affiches = parcs.liste.flatMap(({ id, logo }) => {
    const parc = catalogue[id];
    return parc ? [{ id, logo, parc }] : [];
  });

  return (
    <>
      <section className="py" id="py">
        <div className="pin">
          <Photo photo={tete.photo} sizes="(max-width: 860px) 100vw, 44vw" fetchPriority="high" />
          <div className="tx">
            <h1>{tete.titre}</h1>
            <p className="sig">
              <Photo photo={tete.portrait} sizes="84px" width={240} height={240} loading="lazy" />
              {tete.nom}
              <span>{tete.fonction}</span>
            </p>
            <div className="qs" id="qs">
              {questions.liste.map(({ question, reponse }, i) => (
                <div key={i}>
                  <h2>
                    <button aria-expanded="false" aria-controls={`r${i}`}>
                      {question}
                    </button>
                  </h2>
                  <div className="a" id={`r${i}`}>
                    <p>{reponse}</p>
                  </div>
                </div>
              ))}
              <aside>
                Une autre question&nbsp;? <Telephone />
              </aside>
            </div>
          </div>
        </div>
      </section>
      <section
        className="pros"
        id="pros"
        style={
          {
            '--colonnes': pros.liste.length > 4 ? Math.ceil(pros.liste.length / 2) : pros.liste.length,
            '--rangs': pros.liste.length > 4 ? 2 : 1,
          } as CSSProperties
        }
        data-nuit
      >
        <h2>{pros.titre}</h2>
        <div className="cartes">
          {pros.liste.map(({ nom, texte, photo, pages }, i) => (
            <article key={i}>
              <Photo photo={photo} sizes="(max-width: 640px) 100vw, 50vw" loading="lazy" />
              <div className="ct">
                <h3>{nom}</h3>
                <div className="plus">
                  <div>
                    <p>{texte}</p>
                    {pages.map((cle) => (
                      <a key={cle} href={adresses[cle]}>
                        {menu.find((m) => m.cle === cle)?.court}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
        <Pastilles nombre={pros.liste.length} />
      </section>
      <section
        className="terr"
        id="terr"
        style={
          {
            '--colonnes': Math.min(12, Math.max(6, affiches.length)),
            '--rangs-plus': Math.max(0, Math.ceil(affiches.length / 12) - 1),
            '--rangs-plus-mobile': Math.max(0, Math.ceil(affiches.length / 6) - 2),
          } as CSSProperties
        }
      >
        <div className="map" id="map">
          <div className="geo" id="geo">
            <img src="/nouveau/france.webp" alt="Carte de France en relief" loading="lazy" />
            <svg id="shapes" viewBox={`0 0 ${carte.largeur} ${carte.hauteur}`} aria-hidden="true">
              {affiches.map(({ id, parc }) => (
                <path key={id} data-i={id} fillRule="evenodd" d={parc.d} />
              ))}
            </svg>
          </div>
          <div id="names">
            {affiches.map(({ id, parc }) => (
              <span key={id} data-i={id} data-x={parc.x} data-y={parc.y}>
                {parc.n}
              </span>
            ))}
            <span className="home" data-x={carte.ciotat[0]} data-y={carte.ciotat[1]}>
              ECO2BAT, La Ciotat
            </span>
          </div>
        </div>
        <div className="wrap say">
          <h2>{parcs.titre}</h2>
          <p>{parcs.texte}</p>
          <button className="all" id="all">
            Voir toute la France
          </button>
        </div>
        <div className="wrap">
          <ul className="logos" id="logos">
            {affiches.map(({ id, logo, parc }) => (
              <li key={id} data-i={id}>
                <button>
                  {logo.url ? (
                    <Photo
                      photo={{
                        ...logo,
                        alt: `${parc.nat ? 'Parc national' : 'Parc naturel régional'} : ${parc.n}`,
                      }}
                      sizes="100px"
                      loading="lazy"
                    />
                  ) : (
                    <b>{parc.n}</b>
                  )}
                </button>
              </li>
            ))}
          </ul>
          <p className="src">Contours des parcs&nbsp;: IGN et INPN. Relief&nbsp;: Terrain Tiles.</p>
        </div>
      </section>
      {partenaires.liste.length > 0 && (
        <section className="part" id="partenaires" aria-label="Partenaires">
          <div className="wrap">
            <p>{partenaires.titre}</p>
            {partenaires.liste.map(({ nom, href, logo, taille }, i) => {
              const marque = logo.url ? (
                <Photo
                  photo={{ ...logo, alt: nom }}
                  sizes="260px"
                  className={taille === 'grand' ? 'r' : undefined}
                  style={taille === 'petit' ? { height: '44px' } : undefined}
                />
              ) : (
                <b>{nom}</b>
              );
              return href ? (
                <a key={i} href={href}>
                  {marque}
                </a>
              ) : (
                <span key={i}>{marque}</span>
              );
            })}
          </div>
        </section>
      )}
      <Sections sections={sections} />
      <Fin commun={commun} />
      <Animations page="qui-sommes-nous" />
    </>
  );
}
