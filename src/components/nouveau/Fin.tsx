'use client';

import type { ContenuCommun } from '@/content/nouveau-contenu';
import { useContenu } from '@/lib/nouveau-live';

import { Photo } from './Photo';
import { Pied } from './Pied';
import { Telephone } from './Telephone';

/** Dernier écran, identique sur toutes les pages : photo, invitation à prendre contact et pied de page. */
export function Fin({ commun }: { commun: ContenuCommun }) {
  const { fin } = useContenu('commun', commun);
  return (
    <div className="bout" id="parler" data-nuit>
      <section className="fin">
        <Photo photo={fin.photo} loading="lazy" />
        <div className="wrap">
          <h2>{fin.titre}</h2>
          <span className="nom">{fin.nom}</span>
          <Telephone className="tel" />
          <p>{fin.texte}</p>
          {/* `#contact` ouvre le formulaire (ContactWidget). */}
          <a className="btn" href="#contact">
            {fin.bouton}
          </a>
        </div>
      </section>
      <Pied />
    </div>
  );
}
