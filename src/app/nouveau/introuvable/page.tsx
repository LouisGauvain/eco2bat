import type { Metadata } from 'next';

import { Animations } from '@/components/nouveau/Animations';
import { Barre } from '@/components/nouveau/Barre';
import { Fin } from '@/components/nouveau/Fin';
import { adresses, menu } from '@/content/nouveau';
import { communPublie } from '@/lib/nouveau-source';

export const metadata: Metadata = {
  title: 'Page introuvable | ECO2BAT',
  robots: { index: false, follow: true },
};

/**
 * 404 du nouveau site. L'export statique ne produit qu'un seul `404.html`, celui du site actuel :
 * `firebase.json` affiche donc cette page pour toute adresse inconnue sous `/nouveau/`.
 * À la bascule, son contenu ira dans `src/app/not-found.tsx` et la règle disparaîtra.
 */
export default async function PageIntrouvable() {
  return (
    <div className="nv">
      <Barre active="legal" />
      <main>
        <section className="perdu">
          <div className="wrap">
            <div>
              <h1>Cette page n’existe pas</h1>
              <p>
                L’adresse est peut-être incomplète, ou la page a été déplacée. Choisissez une mission dans la
                liste, ou repartez de l’accueil.
              </p>
              <a className="btn" href={adresses.accueil}>
                Retour à l’accueil
              </a>
            </div>
            <ul className="sou">
              {menu.map(({ cle, mobile, pour }) => (
                <li key={cle}>
                  <a href={adresses[cle]}>
                    <b>{mobile}</b>
                    <span>{pour}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <Fin commun={await communPublie()} />
      </main>
      <Animations page="simple" />
    </div>
  );
}
