/* eslint-disable @next/next/no-img-element -- images déjà dimensionnées, servies telles quelles */
import { adresses, menu, type CleMission } from '@/content/nouveau';

import { Telephone } from './Telephone';

/** Barre du haut, fixe et translucide. `active` : la mission affichée. */
export function Barre({ active }: { active?: CleMission }) {
  return (
    <header className="bar nuit">
      <div className="wrap">
        <a className="logo" href={active ? adresses.accueil : '#'} aria-label={active ? 'ECO2BAT, accueil' : 'ECO2BAT, haut de page'}>
          <img src="/logo.svg" alt="ECO2BAT" />
        </a>
        <nav aria-label="Menu principal">
          {menu.map(({ cle, court }) => (
            <a key={cle} href={adresses[cle]} aria-current={cle === active ? 'page' : undefined}>
              {court}
            </a>
          ))}
        </nav>
        <Telephone className="num" />
        <a className="btn" href="#parler">
          Demander une visite
        </a>
        <details className="mob" id="mob">
          <summary aria-label="Menu">
            <i></i>
          </summary>
          <nav aria-label="Menu mobile">
            {menu.map(({ cle, mobile }) => (
              <a key={cle} href={adresses[cle]} aria-current={cle === active ? 'page' : undefined}>
                {mobile}
              </a>
            ))}
            <Telephone className="num" />
          </nav>
        </details>
      </div>
    </header>
  );
}
