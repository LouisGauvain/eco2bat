/* eslint-disable @next/next/no-img-element -- images déjà dimensionnées, servies telles quelles */
import { Pied } from './Pied';
import { Telephone } from './Telephone';

/** Dernier écran : photo, invitation à prendre contact et pied de page. */
export function Fin({ titre, texte, bouton }: { titre: string; texte: string; bouton: string }) {
  return (
    <div className="bout" id="parler" data-nuit>
      <section className="fin">
        <img src="/nouveau/nuit.webp" alt="" loading="lazy" />
        <div className="wrap">
          <h2 className={titre.startsWith('«') ? 'long' : undefined}>{titre}</h2>
          <Telephone className="tel" />
          <p>{texte}</p>
          {/* `#contact` ouvre le formulaire (ContactWidget). */}
          <a className="btn" href="#contact">
            {bouton}
          </a>
        </div>
      </section>
      <Pied />
    </div>
  );
}
