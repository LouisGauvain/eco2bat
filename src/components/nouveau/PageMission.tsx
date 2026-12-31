'use client';

import type { CSSProperties } from 'react';

import type { CleMission } from '@/content/nouveau';
import type { ContenuCommun, ContenuMission } from '@/content/nouveau-contenu';
import { useContenu } from '@/lib/nouveau-live';

import { Animations } from './Animations';
import { Fin } from './Fin';
import { Pastilles } from './Pastilles';
import { Photo } from './Photo';
import { PhotoTexte, Sections, Textes, Vignettes } from './Sections';

/** Page d'une mission ; tout son contenu se modifie depuis le site (`content/nouveau-contenu.ts`). */
export function PageMission({
  cle,
  contenu,
  commun,
}: {
  cle: CleMission;
  contenu: ContenuMission;
  commun: ContenuCommun;
}) {
  const m = useContenu(cle, contenu);

  return (
    <>
      <section className="tete" data-nuit>
        <Photo
          photo={m.tete.photo}
          style={m.tete.photo.miroir ? undefined : { transform: 'none' }}
          fetchPriority="high"
        />
        <div className="wrap">
          <h1>{m.tete.titre}</h1>
          <p>{m.tete.chapeau}</p>
          <a className="btn" href="#parler">
            {m.tete.bouton}
          </a>
        </div>
      </section>

      <section className="pas" id="etapes" style={{ '--n': m.etapes.liste.length } as CSSProperties}>
        <div className="fix">
          <div className="liste">
            <h2>{m.etapes.titre}</h2>
            <ol id="pas">
              {m.etapes.liste.map((etape, i) => (
                <li key={i}>
                  <h3>
                    <button type="button">{etape.titre}</button>
                  </h3>
                  <div>
                    <p>{etape.texte}</p>
                  </div>
                  {/* téléphone : chaque étape est une carte, avec sa photo */}
                  <Photo className="photo" photo={etape.photo} sizes="300px" loading="lazy" />
                </li>
              ))}
            </ol>
            <Pastilles nombre={m.etapes.liste.length} />
          </div>
          <div className="vues" id="vues">
            {m.etapes.liste.map((etape, i) => (
              <Photo key={i} photo={etape.photo} sizes="(max-width: 860px) 100vw, 46vw" loading="lazy" />
            ))}
          </div>
        </div>
      </section>

      <PhotoTexte {...m.focus} cote="gauche" />

      {m.limites.blocs.length > 0 && <Textes id="limites" {...m.limites} />}
      {m.zone.blocs.length > 0 && <Textes id="zone" {...m.zone} />}

      <Vignettes id="liens" {...m.liens} />

      {m.sources.liste.length > 0 && (
        <section className="lim" id="sources">
          <div className="wrap">
            <h2>{m.sources.titre}</h2>
            <div>
              {m.sources.note && <p>{m.sources.note}</p>}
              <ul className="sou">
                {m.sources.liste.map((source, i) => (
                  <li key={i}>
                    <a href={source.href}>
                      <b>{source.titre}</b>
                      <span>{source.texte}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <Sections sections={m.sections} />
      <Fin commun={commun} />
      <Animations page="mission" />
    </>
  );
}
