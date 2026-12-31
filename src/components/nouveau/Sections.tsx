import { hrefDe, type Bloc, type Section, type Vignette } from '@/content/nouveau-contenu';

import { Photo } from './Photo';

const colonnes: Record<number, string> = { 2: 'deux', 3: 'trois', 4: 'quatre' };

/** Titre à gauche, paragraphes à droite. */
export function Textes({ id, titre, blocs }: { id?: string; titre: string; blocs: Bloc[] }) {
  return (
    <section className="lim" id={id}>
      <div className="wrap">
        <h2>{titre}</h2>
        <div>
          {blocs.flatMap((bloc, i) => [
            <h3 key={i}>{bloc.titre}</h3>,
            <p key={`${i}-texte`}>
              {bloc.texte}
              {bloc.lien.page && bloc.lien.texte && (
                <>
                  {' '}
                  <a href={hrefDe(bloc.lien.page)}>{bloc.lien.texte}</a>.
                </>
              )}
            </p>,
          ])}
        </div>
      </div>
    </section>
  );
}

/** Deux à quatre photos côte à côte, chacune avec un titre, un texte et parfois un lien. */
export function Vignettes({ id, titre, liste }: { id?: string; titre: string; liste: Vignette[] }) {
  return (
    <section className={`cli liens ${colonnes[liste.length] ?? ''}`} id={id}>
      <div className="wrap">
        <h2>{titre}</h2>
        <ul>
          {liste.map((vignette, i) => (
            <li key={i}>
              <a href={hrefDe(vignette.page)}>
                <Photo
                  photo={vignette.photo}
                  sizes="(max-width: 1000px) 50vw, 400px"
                  width={800}
                  height={1000}
                  loading="lazy"
                />
                <div>
                  <h3>{vignette.titre}</h3>
                  <p>{vignette.texte}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PhotoTexte({
  photo,
  titre,
  textes,
  cote,
}: Omit<Extract<Section, { type: 'photoTexte' }>, 'type'>) {
  return (
    <section className={cote === 'droite' ? 'imm inverse' : 'imm'} data-nuit>
      <Photo photo={photo} sizes="(max-width: 860px) 100vw, 44vw" loading="lazy" />
      <div>
        <h2>{titre}</h2>
        {textes.map((texte, i) => (
          <p key={i}>{texte}</p>
        ))}
      </div>
    </section>
  );
}

/** Sections ajoutées par le gérant ; leurs modèles sont décrits dans `content/nouveau-champs.ts`. */
export function Sections({ sections }: { sections: Section[] }) {
  return sections.map((section, i) => {
    switch (section.type) {
      case 'photoTexte':
        return <PhotoTexte key={i} {...section} />;
      case 'textes':
        return <Textes key={i} titre={section.titre} blocs={section.blocs} />;
      case 'questions':
        return (
          <section key={i} className="lim faq">
            <div className="wrap">
              <h2>{section.titre}</h2>
              <div>
                {section.liste.map(({ question, reponse }, k) => (
                  <details key={k}>
                    <summary>{question}</summary>
                    <p>{reponse}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      case 'photo':
        return (
          <figure key={i} className="grande" data-nuit>
            <Photo photo={section.photo} loading="lazy" />
            {section.legende && (
              <figcaption>
                <div className="wrap">{section.legende}</div>
              </figcaption>
            )}
          </figure>
        );
      case 'vignettes':
        return <Vignettes key={i} titre={section.titre} liste={section.liste} />;
    }
  });
}
