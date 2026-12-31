import { Fragment } from 'react';

import type { ContenuCommun } from '@/content/nouveau-contenu';
import type { SeedPage } from '@/content/types';

import { Animations } from './Animations';
import { Barre } from './Barre';
import { Fin } from './Fin';

/** Courriels et site de la CNIL cliquables dans le texte. */
function Texte({ children }: { children: string }) {
  return children.split(/([\w.-]+@[\w-]+\.\w+|cnil\.fr)/).map((bout, i) =>
    i % 2 ? (
      <a key={i} href={bout.includes('@') ? `mailto:${bout}` : `https://www.${bout}/`}>
        {bout}
      </a>
    ) : (
      <Fragment key={i}>{bout}</Fragment>
    ),
  );
}

/** Liste : en deux colonnes quand chaque ligne est de la forme « Intitulé : valeur ». */
function Liste({ lignes }: { lignes: string[] }) {
  if (!lignes.every((ligne) => ligne.includes(' : ')))
    return (
      <ul>
        {lignes.map((ligne) => (
          <li key={ligne}>
            <Texte>{ligne}</Texte>
          </li>
        ))}
      </ul>
    );
  return (
    <dl>
      {lignes.map((ligne) => {
        const [intitule, ...valeur] = ligne.split(' : ');
        return (
          <div key={ligne}>
            <dt>{intitule}</dt>
            <dd>
              <Texte>{valeur.join(' : ')}</Texte>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** Mentions légales et politique de confidentialité ; textes dans `src/content/pages/legal.ts`. */
export function PageLegale({ page, commun }: { page: SeedPage; commun: ContenuCommun }) {
  return (
    <div className="nv">
      <Barre active="legal" />
      <main>
        <article className="jur">
          <div className="wrap">
            <h1>{page.title}</h1>
            {page.blocks.map(
              (bloc) =>
                bloc.type === 'section' && (
                  <section key={bloc.title}>
                    <h2>{bloc.title}</h2>
                    <div>
                      {bloc.body.map((element, i) => {
                        if (typeof element === 'string')
                          return (
                            <p key={i}>
                              <Texte>{element}</Texte>
                            </p>
                          );
                        return 'list' in element ? <Liste key={i} lignes={element.list} /> : null;
                      })}
                    </div>
                  </section>
                ),
            )}
          </div>
        </article>
        <Fin commun={commun} />
      </main>
      <Animations page="simple" />
    </div>
  );
}
