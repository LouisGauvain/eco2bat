/* eslint-disable @next/next/no-img-element -- images déjà dimensionnées, servies telles quelles */
import type { CSSProperties } from 'react';

import { adresses, missions, vignettes, type CleMission } from '@/content/nouveau';

import { Animations } from './Animations';
import { Fin } from './Fin';

const colonnes: Record<number, string> = { 2: 'deux', 3: 'trois', 4: 'quatre' };

/** Page d'une mission ; tout son contenu vient de `src/content/nouveau.ts`. */
export function PageMission({ cle }: { cle: CleMission }) {
  const m = missions[cle];
  const photo: CSSProperties = {
    ...(m.cadrage ? { objectPosition: m.cadrage } : {}),
    ...(m.miroir ? {} : { transform: 'none' }),
  };

  return (
    <>
      <section className="tete" data-nuit>
        <img src={m.image} alt={m.alt} style={photo} fetchPriority="high" />
        <div className="wrap">
          <h1>{m.titre}</h1>
          <p>{m.chapeau}</p>
          <a className="btn" href="#parler">
            {m.bouton}
          </a>
        </div>
      </section>

      <section className="pas" id="etapes" style={{ '--n': m.etapes.liste.length } as CSSProperties}>
        <div className="fix">
          <div className="liste">
            <h2>{m.etapes.titre}</h2>
            <ol id="pas">
              {m.etapes.liste.map((etape) => (
                <li key={etape.titre}>
                  <h3>
                    <button type="button">{etape.titre}</button>
                  </h3>
                  <div>
                    <p>{etape.texte}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="vues" id="vues">
            {m.etapes.liste.map((etape) => (
              <img key={etape.titre} src={etape.image} alt="" />
            ))}
          </div>
        </div>
      </section>

      <section className="imm" data-nuit>
        <img src={m.focus.image} alt="" loading="lazy" />
        <div>
          <h2>{m.focus.titre}</h2>
          {m.focus.textes.map((texte) => (
            <p key={texte}>{texte}</p>
          ))}
        </div>
      </section>

      {m.limites && (
        <section className="lim">
          <div className="wrap">
            <h2>{m.limites.titre}</h2>
            <div>
              {m.limites.blocs.flatMap((bloc) => [
                <h3 key={bloc.titre}>{bloc.titre}</h3>,
                <p key={`${bloc.titre}-texte`}>
                  {bloc.texte}
                  {bloc.lien && (
                    <>
                      {' '}
                      <a href={adresses[bloc.lien.page]}>{bloc.lien.texte}</a>.
                    </>
                  )}
                </p>,
              ])}
            </div>
          </div>
        </section>
      )}

      <section className={`cli liens ${colonnes[m.liens.liste.length] ?? ''}`}>
        <div className="wrap">
          <h2>{m.liens.titre}</h2>
          <ul>
            {m.liens.liste.map((lien) => {
              const vignette = 'page' in lien ? vignettes[lien.page] : lien;
              if (!vignette) return null;
              return (
                <li key={vignette.titre}>
                  <a href={'page' in lien ? adresses[lien.page] : lien.href}>
                    <img src={vignette.image} alt="" width={800} height={1000} loading="lazy" />
                    <div>
                      <h3>{vignette.titre}</h3>
                      <p>{lien.texte}</p>
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {m.sources && (
        <section className="lim">
          <div className="wrap">
            <h2>{m.sources.titre}</h2>
            <div>
              {m.sources.note && <p>{m.sources.note}</p>}
              <ul className="sou">
                {m.sources.liste.map((source) => (
                  <li key={source.href}>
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

      <Fin titre={m.fin.titre} texte={m.fin.texte} bouton={m.bouton} />
      <Animations page="mission" />
    </>
  );
}
