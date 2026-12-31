/* eslint-disable @next/next/no-img-element -- images déjà dimensionnées, servies telles quelles */
import { adresses, menu, type CleMission } from '@/content/nouveau';

import { Telephone } from './Telephone';

/** Barre du haut, fixe et translucide. `active` : la page affichée, rien sur l'accueil. */
export function Barre({ active }: { active?: CleMission | 'quiSommesNous' | 'contact' | 'legal' }) {
  return (
    <>
      <header
        className={
          active === 'quiSommesNous' || active === 'contact' || active === 'legal' ? 'bar' : 'bar nuit'
        }
      >
        <div className="wrap">
          <a
            className="logo"
            href={active ? adresses.accueil : '#'}
            aria-label={active ? 'ECO2BAT, accueil' : 'ECO2BAT, haut de page'}
          >
            <img src="/logo.svg" alt="" />
          </a>
          <nav aria-label="Menu principal">
            {menu.map(({ cle, court }) => (
              <a key={cle} href={adresses[cle]} aria-current={cle === active ? 'page' : undefined}>
                {court}
              </a>
            ))}
            <a href={adresses.quiSommesNous} aria-current={active === 'quiSommesNous' ? 'page' : undefined}>
              Qui sommes-nous
            </a>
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
              <div className="missions">
                {menu.map(({ cle, mobile, pour }) => (
                  <a key={cle} href={adresses[cle]} aria-current={cle === active ? 'page' : undefined}>
                    <img src={`/nouveau/menu/${cle}.webp`} alt="" loading="lazy" />
                    <b>{mobile}</b>
                    <span>{pour}</span>
                  </a>
                ))}
              </div>
              <a
                className="qui"
                href={adresses.quiSommesNous}
                aria-current={active === 'quiSommesNous' ? 'page' : undefined}
              >
                Qui sommes-nous
              </a>
              <div className="agir">
                <Telephone />
                <a href="#parler">Demander une visite</a>
              </div>
            </nav>
          </details>
        </div>
      </header>
      {/* téléphone : remplace le bouton du haut et la bulle de contact */}
      {active !== 'contact' && (
        <nav className="bas" aria-label="Nous joindre">
          <Telephone texte="Appeler" />
          <a href="#parler">Demander une visite</a>
        </nav>
      )}
    </>
  );
}
