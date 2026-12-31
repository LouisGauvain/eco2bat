import { commun } from './commun';
import { demande } from './demande';
import { visite } from './visite';

/** Accueil : visite de la maison, puis « De quoi avez-vous besoin ? ». */
export function accueil() {
  commun();
  visite();
  demande();
}
