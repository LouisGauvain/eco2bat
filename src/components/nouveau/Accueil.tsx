/* eslint-disable @next/next/no-img-element -- images déjà dimensionnées, servies telles quelles */
import { adresses } from '@/content/nouveau';

import { Animations } from './Animations';
import { Fin } from './Fin';
import { Telephone } from './Telephone';

/**
 * Accueil de la nouvelle version : visite de la maison au défilement, puis les
 * sections. Les listes vides (étapes, légendes, carte, logos des parcs) sont
 * remplies par `animations/visite.js` et `animations/accueil.js`.
 */
export function Accueil() {
  return (
    <>
      <div className="stage" id="stage" data-nuit>
        <section className="view" id="view">
          <div className="pic" id="pic">
            <picture>
              <source media="(max-width:860px)" srcSet="/nouveau/nuit-m.webp" />
              <img
                id="base"
                src="/nouveau/nuit.webp"
                alt="Maison provençale ancienne à la tombée de la nuit"
                fetchPriority="high"
              />
            </picture>
            <canvas id="c" aria-hidden="true"></canvas>
          </div>
          <div className="txt" id="x1">
            <h1>Voyez par où s’échappe votre énergie.</h1>
            <p>
              Promenez la caméra thermique sur la maison. C’est l’un des instruments que nous utilisons sur
              site.
            </p>
            <a className="btn" href="#parler">
              Demander une visite
            </a>
          </div>
          <div className="txt off">
            <h2>L’infrarouge montre l’invisible.</h2>
            <p>
              Plus c’est clair, plus la chaleur s’échappe. C’est de là que nous partons pour classer les
              travaux utiles.
            </p>
            <a className="go" href={adresses.mesures}>
              Mesures physiques du bâtiment
            </a>
          </div>
          <div className="txt off">
            <h2>On commence par le toit.</h2>
            <p>
              Qu’y a-t-il sous les tuiles&nbsp;? Nous dressons l’état des lieux de l’existant, puis les
              améliorations possibles.
            </p>
            <a className="go" href={adresses.renovation}>
              Rénovation énergétique
            </a>
          </div>
          <div className="txt off">
            <h2>On entre chez vous.</h2>
            <p>
              Radiateurs, ballon d’eau chaude, réseau d’eau&nbsp;: nous recensons ce qui est en place, puis
              nous modélisons le logement.
            </p>
            <a className="go" href={adresses.dpe}>
              DPE et audit énergétique
            </a>
          </div>
          <div className="txt off">
            <h2>On cherche les fuites d’air.</h2>
            <p>
              L’essai porte soufflante met la maison sous pression. L’air passe alors par chaque défaut, et on
              les repère un à un.
            </p>
            <a className="go" href={adresses.rt2012}>
              Contrôles RT2012
            </a>
          </div>
          <div className="txt off">
            <h2>Et si on visitait la vôtre&nbsp;?</h2>
            <p>Une fois rénovée, repassez la caméra&nbsp;: la maison garde sa chaleur.</p>
            <a className="btn" href="#parler">
              Demander une visite
            </a>
          </div>
          <div id="labs" aria-hidden="true"></div>
          <div className="lens" id="lens">
            <i className="t" id="t" style={{ fontStyle: 'normal' }}></i>
            <i className="x"></i>
            <i className="s"></i>
            <span className="cap off" id="cap"></span>
          </div>
          <p className="cue" id="cue">
            Faites défiler pour entrer dans la maison
          </p>
          <nav className="rail" aria-label="Étapes de la visite">
            <ol className="wrap" id="rail"></ol>
          </nav>
        </section>
      </div>
      <section className="why" id="missions" data-nuit>
        <div className="hold">
          <div className="phs" id="phs">
            <div className="ph">
              <picture>
                <source media="(max-width:860px)" srcSet="/nouveau/raison-vendre-m.webp" />
                <img
                  src="/nouveau/raison-vendre.webp"
                  alt="Un diagnostiqueur, tablette et télémètre en main, devant une maison en pierre"
                  style={{ objectPosition: '44% 50%' }}
                  loading="lazy"
                />
              </picture>
            </div>
            <div className="ph">
              <picture>
                <source media="(max-width:860px)" srcSet="/nouveau/raison-renover-m.webp" />
                <img
                  src="/nouveau/raison-renover.webp"
                  alt="Pose d’un isolant entre les chevrons d’une charpente ancienne"
                  style={{ objectPosition: '47% 50%' }}
                  loading="lazy"
                />
              </picture>
            </div>
            <div className="ph">
              <picture>
                <source media="(max-width:860px)" srcSet="/nouveau/raison-chantier-m.webp" />
                <img
                  src="/nouveau/raison-chantier.webp"
                  alt="Essai de perméabilité à l’air : ventilateur installé dans une porte d’entrée"
                  style={{ objectPosition: '50% 50%' }}
                  loading="lazy"
                />
              </picture>
            </div>
            <div className="ph">
              <picture>
                <source media="(max-width:860px)" srcSet="/nouveau/raison-patrimoine-m.webp" />
                <img
                  src="/nouveau/raison-patrimoine.webp"
                  alt="Mairie de village provençal en pierre, platanes et fontaine"
                  style={{ objectPosition: '48% 50%' }}
                  loading="lazy"
                />
              </picture>
            </div>
          </div>
          <div className="col">
            <h2>Quatre raisons de nous appeler</h2>
            <ul id="why">
              <li className="on">
                <h3>
                  <button>Vendre ou louer</button>
                </h3>
                <div className="more">
                  <div>
                    <p>
                      Le DPE est exigé dans les deux cas. Selon la lettre obtenue, un audit énergétique s’y
                      ajoute.
                    </p>
                    <a href={adresses.dpe}>DPE</a>
                    <a href={adresses.audit}>Audit énergétique</a>
                  </div>
                </div>
              </li>
              <li>
                <h3>
                  <button>Rénover</button>
                </h3>
                <div className="more">
                  <div>
                    <p>État des lieux de l’existant, besoins d’améliorations et opportunités de travaux.</p>
                    <a href={adresses.renovation}>Rénovation énergétique</a>
                  </div>
                </div>
              </li>
              <li>
                <h3>
                  <button>Contrôler un chantier</button>
                </h3>
                <div className="more">
                  <div>
                    <p>
                      Mesure de perméabilité à l’air et attestation de respect de la réglementation thermique.
                    </p>
                    <a href={adresses.rt2012}>Contrôles RT2012</a>
                    <a href={adresses.mesures}>Mesures physiques</a>
                  </div>
                </div>
              </li>
              <li>
                <h3>
                  <button>Gérer un patrimoine</button>
                </h3>
                <div className="more">
                  <div>
                    <p>
                      Diagnostics eau et énergie pour les collectivités et les établissements touristiques.
                    </p>
                    <a href={adresses.eauEnergie}>AMO eau et énergie</a>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>
      <section className="cli">
        <div className="wrap">
          <h2>Nous travaillons aussi avec les professionnels.</h2>
          <ul>
            <li>
              <img src="/nouveau/client-copro.webp" alt="" width={800} height={1000} loading="lazy" />
              <div>
                <h3>Copropriétés</h3>
                <p>
                  Le DPE de l’immeuble, son audit énergétique et les travaux à prévoir, pour les syndics et
                  les conseils syndicaux.
                </p>
              </div>
            </li>
            <li>
              <img src="/nouveau/client-tourisme.webp" alt="" width={800} height={1000} loading="lazy" />
              <div>
                <h3>Hôtels, campings, gîtes</h3>
                <p>Où partent l’eau et l’énergie, et comment en consommer moins.</p>
              </div>
            </li>
            <li>
              <img src="/nouveau/client-chantier.webp" alt="" width={800} height={1000} loading="lazy" />
              <div>
                <h3>Architectes, artisans</h3>
                <p>L’étanchéité à l’air contrôlée avant la fin du chantier.</p>
              </div>
            </li>
            <li>
              <img src="/nouveau/client-notaire.webp" alt="" width={800} height={1000} loading="lazy" />
              <div>
                <h3>Notaires, experts</h3>
                <p>Le DPE et l’audit pour une vente, des mesures sur place pour une expertise judiciaire.</p>
              </div>
            </li>
          </ul>
        </div>
      </section>
      <section className="part" aria-label="Partenaires">
        <div className="wrap">
          <p>Nous travaillons avec</p>
          <a href="https://www.savenergie.com/">
            <img src="/partenaires/savenergie.png" alt="SAVEnergie" />
          </a>
          <a href="https://www.entreprise-solair.com/">
            <img src="/partenaires/solair.png" alt="Solair &amp; Associés" style={{ height: '44px' }} />
          </a>
          <a href="https://ekosud.fr/">
            <img className="r" src="/partenaires/ekosud.png" alt="Ekosud" />
          </a>
          <a href="https://apzidiagnostics.com/">
            <img className="r" src="/partenaires/apzi-diagnostics.png" alt="APZ-i Diagnostics" />
          </a>
          <b>Idem</b>
          <b>Indyen</b>
        </div>
      </section>
      <section className="duo" id="dpe" data-nuit>
        <div className="scene" id="scene">
          <img
            src="/nouveau/infrarouge-froid.webp"
            srcSet="/nouveau/infrarouge-froid-m.webp 1500w, /nouveau/infrarouge-froid.webp 2400w"
            sizes="142vw"
            alt="La même maison à l’infrarouge après travaux, froide en façade"
            loading="lazy"
            draggable={false}
          />
          <div className="hot">
            <img
              src="/nouveau/infrarouge.webp"
              srcSet="/nouveau/infrarouge-m.webp 1500w, /nouveau/infrarouge.webp 2400w"
              sizes="142vw"
              alt="Maison à l’infrarouge avant travaux : la chaleur s’échappe par le toit et les fenêtres"
              loading="lazy"
              draggable={false}
            />
          </div>
          <div
            className="cut"
            id="cut"
            role="slider"
            tabIndex={0}
            aria-label="Comparer avant et après travaux"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={50}
          >
            <span>Aujourd’hui</span>
            <i>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l-6 6 6 6M15 6l6 6-6 6"></path>
              </svg>
            </i>
            <span>Après travaux</span>
          </div>
        </div>
        <div className="wrap">
          <div>
            <h2>Le DPE mesure l’existant.</h2>
            <p>Il classe votre bien de A à G. Il est exigé pour vendre comme pour louer.</p>
            <a href={adresses.dpe}>Voir le DPE</a>
          </div>
          <div>
            <h2>L’audit chiffre les travaux.</h2>
            <p>Quels travaux, dans quel ordre, pour quel gain&nbsp;: il compare plusieurs scénarios.</p>
            <a href={adresses.audit}>Voir l’audit énergétique</a>
          </div>
        </div>
      </section>
      <section className="terr" id="terr">
        <div className="map" id="map">
          <div className="geo" id="geo">
            <img src="/nouveau/france.webp" alt="Carte de France en relief" loading="lazy" />
            <svg id="shapes" aria-hidden="true"></svg>
          </div>
          <div id="names"></div>
        </div>
        <div className="wrap say">
          <h2>Douze parcs accompagnés, des Pyrénées au Queyras.</h2>
          <p>
            Depuis La Ciotat, nous travaillons aussi avec des mairies, des syndicats mixtes et des
            établissements publics de bassin.
          </p>
          <button className="all" id="all">
            Voir toute la France
          </button>
        </div>
        <div className="wrap">
          <ul className="logos" id="logos"></ul>
          <p className="src">Contours des parcs&nbsp;: IGN et INPN. Relief&nbsp;: Terrain Tiles.</p>
        </div>
      </section>
      <section className="py" id="py">
        <div className="pin">
          <img src="/nouveau/pierre-yves.jpg" alt="Pierre-Yves Venaille, fondateur d’ECO2BAT" loading="lazy" />
          <div className="tx">
            <h2>Vous aurez affaire à une personne, du premier appel au rapport.</h2>
            <p className="sig">
              <img src="/nouveau/pierre-yves-rond.webp" alt="" width={240} height={240} loading="lazy" />
              Pierre-Yves Venaille<span>Ingénieur Arts et Métiers, fondateur d’ECO2BAT en 2008</span>
            </p>
            <div className="qs" id="qs">
              <div>
                <h3>
                  <button aria-expanded="false" aria-controls="r0">
                    DPE ou audit énergétique&nbsp;: que me faut-il&nbsp;?
                  </button>
                </h3>
                <div className="a" id="r0">
                  <p>
                    Le DPE est exigé pour toute vente ou mise en location. Pour vendre une maison classée E, F
                    ou G, un audit énergétique est en plus obligatoire. L’audit est aussi la bonne base pour
                    un projet de travaux.
                  </p>
                </div>
              </div>
              <div>
                <h3>
                  <button aria-expanded="false" aria-controls="r1">
                    Montez-vous les dossiers MaPrimeRénov’&nbsp;?
                  </button>
                </h3>
                <div className="a" id="r1">
                  <p>
                    Non. Le montage des demandes de financement d’une maison individuelle est assuré par un
                    prestataire Mon Accompagnateur Rénov’ agréé. Nous réalisons en revanche l’audit
                    énergétique exigé par ces dispositifs.
                  </p>
                </div>
              </div>
              <div>
                <h3>
                  <button aria-expanded="false" aria-controls="r2">
                    Le DPE est-il obligatoire pour mon immeuble collectif&nbsp;?
                  </button>
                </h3>
                <div className="a" id="r2">
                  <p>
                    Selon leur nombre de lots, les immeubles de logements collectifs de plus de 10 ans doivent
                    pouvoir présenter un DPE, et l’actualiser tous les 10 ans.
                  </p>
                </div>
              </div>
              <div>
                <h3>
                  <button aria-expanded="false" aria-controls="r3">
                    Intervenez-vous sur les bâtiments tertiaires&nbsp;?
                  </button>
                </h3>
                <div className="a" id="r3">
                  <p>
                    Oui. ECO2BAT dispose des certifications DPE et audit énergétique pour les maisons
                    individuelles, les immeubles collectifs et les bâtiments tertiaires.
                  </p>
                </div>
              </div>
              <aside>
                Une autre question&nbsp;? <Telephone />
              </aside>
            </div>
          </div>
        </div>
      </section>
      <Fin
        titre="Parlons de votre bâtiment."
        texte="Nous vous conseillerons sur les missions adaptées à votre situation et à votre patrimoine."
        bouton="Écrire à ECO2BAT"
      />
      <Animations page="accueil" />
    </>
  );
}
