'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ConfirmDialog } from './ConfirmDialog';
import { useIsAdmin } from './EditOverlay';
import { Formulaire } from './FormulaireNouveau';
import { Toast } from './Toast';
import { adresses } from '@/content/nouveau';
import { champsDe, lire, probleme, type Objet } from '@/content/nouveau-champs';
import type { ClePage, Contenus } from '@/content/nouveau-contenu';
import { poserContenu } from '@/lib/nouveau-live';
import { enregistrerContenu, lireContenu } from '@/lib/nouveau-store';

/**
 * Modification de la nouvelle version depuis le site lui-même : la barre du
 * gérant ouvre un panneau, et la page suit la saisie. Même fonctionnement que
 * sur le site actuel (`EditOverlay`), avec les champs de `nouveau-champs.ts`.
 */

type Textes = Partial<Record<ClePage, Objet>>;

export function EditeurNouveau() {
  const isAdmin = useIsAdmin();
  const chemin = usePathname().replace(/\/?$/, '/');
  const trouvee = (Object.keys(adresses) as (keyof typeof adresses)[]).find((cle) => adresses[cle] === chemin);
  // Contact et pages légales : seul le dernier écran, commun à tout le site, se modifie.
  const page = trouvee && trouvee !== 'contact' ? trouvee : null;

  const [enregistre, setEnregistre] = useState<Textes | null>(null);
  const [brouillon, setBrouillon] = useState<Textes>({});
  const [ouvert, setOuvert] = useState(false);
  const [masque, setMasque] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState<{ texte: string; erreur?: boolean }>({ texte: '' });

  useEffect(() => setMasque(localStorage.getItem(MASQUE) === '1'), []);
  function basculerMasque(valeur: boolean) {
    setMasque(valeur);
    localStorage.setItem(MASQUE, valeur ? '1' : '0');
  }

  useEffect(() => {
    if (!isAdmin) return;
    let actif = true;
    const cles: ClePage[] = page ? [page, 'commun'] : ['commun'];
    Promise.all(cles.map(async (cle) => [cle, await lireContenu(cle)] as const))
      .then((lus) => {
        if (!actif) return;
        const textes = Object.fromEntries(lus) as Textes;
        setEnregistre(textes);
        setBrouillon(textes);
      })
      .catch((cause) => {
        console.error('[nouveau] lecture impossible', cause);
        if (actif) setMessage({ texte: 'Contenu illisible. Rechargez la page.', erreur: true });
      });
    return () => {
      actif = false;
    };
  }, [isAdmin, page]);

  // La page affiche la saisie en cours ou, panneau fermé, la dernière version enregistrée.
  useEffect(() => {
    if (!isAdmin || !enregistre) return;
    const textes = ouvert ? brouillon : enregistre;
    poserContenu(
      Object.fromEntries(
        Object.entries(textes).map(([cle, valeur]) => [cle, lire(champsDe(cle as ClePage), valeur, valeur)]),
      ) as Partial<Contenus>,
    );
  }, [isAdmin, enregistre, brouillon, ouvert]);
  useEffect(() => () => poserContenu({}), []);

  const changees = (Object.keys(brouillon) as ClePage[]).filter(
    (cle) => JSON.stringify(brouillon[cle]) !== JSON.stringify(enregistre?.[cle]),
  );
  const modifie = changees.length > 0;

  // Popup « modifications non enregistrées » : `vers` est la page demandée, vide pour fermer le panneau.
  const [sortie, setSortie] = useState<{ vers: string } | null>(null);
  const sortieChoisie = useRef(false);

  // Un lien cliqué changerait de page et perdrait la saisie : la popup s'ouvre d'abord. Fermer l'onglet ou
  // recharger ne peut être retenu que par le message du navigateur lui-même.
  useEffect(() => {
    if (!ouvert || !modifie) return;
    const lien = (event: MouseEvent) => {
      const a = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
      if (!a || a.target === '_blank' || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const { protocol, pathname, origin, href } = a;
      if (!protocol.startsWith('http') || (origin === location.origin && pathname === location.pathname)) return;
      event.preventDefault();
      event.stopPropagation();
      setSortie({ vers: href });
    };
    const prevenir = (event: BeforeUnloadEvent) => {
      if (!sortieChoisie.current) event.preventDefault();
    };
    document.addEventListener('click', lien, true);
    window.addEventListener('beforeunload', prevenir);
    return () => {
      document.removeEventListener('click', lien, true);
      window.removeEventListener('beforeunload', prevenir);
    };
  }, [ouvert, modifie]);

  // Le panneau pousse la page plutôt que de la recouvrir ; sa largeur change, les animations se recalent.
  useEffect(() => {
    document.body.classList.toggle('lg:pr-[32rem]', ouvert);
    window.dispatchEvent(new Event('resize'));
    return () => document.body.classList.remove('lg:pr-[32rem]');
  }, [ouvert]);

  const modifier = useCallback(
    (cle: ClePage, valeur: Objet) => setBrouillon((avant) => ({ ...avant, [cle]: valeur })),
    [],
  );

  function abandonner() {
    if (sortie?.vers) {
      sortieChoisie.current = true;
      location.assign(sortie.vers);
      return;
    }
    if (enregistre) setBrouillon(enregistre);
    setSortie(null);
    setOuvert(false);
  }

  async function enregistrer() {
    const prets: Textes = {};
    for (const cle of changees) {
      const champs = champsDe(cle);
      const valeur = lire(champs, brouillon[cle], enregistre?.[cle]);
      const erreur = probleme(champs, valeur);
      if (erreur) {
        // Texte vidé d'abord : la même erreur deux fois de suite se réaffiche.
        setMessage({ texte: '' });
        requestAnimationFrame(() => setMessage({ texte: erreur, erreur: true }));
        return;
      }
      prets[cle] = valeur;
    }
    setEnvoi(true);
    setMessage({ texte: '' });
    try {
      for (const cle of changees) await enregistrerContenu(cle, prets[cle] as Objet);
      setEnregistre((avant) => ({ ...avant, ...prets }));
      setBrouillon((avant) => ({ ...avant, ...prets }));
      setMessage({ texte: 'Enregistré. Cliquez « Publier » dans le back-office pour mettre en ligne.' });
    } catch (cause) {
      console.error('[nouveau] enregistrement impossible', cause);
      setMessage({ texte: 'Enregistrement impossible. Vérifiez votre connexion.', erreur: true });
    } finally {
      setEnvoi(false);
    }
  }

  if (!isAdmin) return null;

  if (masque && !ouvert) {
    return (
      <button
        type="button"
        onClick={() => basculerMasque(false)}
        title="Afficher la barre d’administration"
        className="fixed bottom-4 left-[4.25rem] z-50 flex h-11 items-center rounded-full border border-ink-700 bg-ink-900 px-4 text-xs font-semibold text-ink-100 shadow-md hover:bg-ink-800 print:hidden"
      >
        Admin
      </button>
    );
  }

  return (
    <>
      <Toast message={message.texte} tone={message.erreur ? 'error' : 'success'} />

      <ConfirmDialog
        open={sortie !== null}
        title={sortie?.vers ? 'Quitter sans enregistrer ?' : 'Fermer sans enregistrer ?'}
        message="Vos modifications seront perdues."
        confirmLabel={sortie?.vers ? 'Quitter' : 'Fermer'}
        cancelLabel="Continuer à modifier"
        danger
        onConfirm={abandonner}
        onCancel={() => setSortie(null)}
      />

      {!ouvert && (
        <div className="fixed inset-x-0 bottom-0 z-50 flex flex-wrap items-center gap-3 border-t border-ink-700 bg-ink-900 px-6 py-2 text-sm text-ink-100 print:hidden">
          <span className="font-medium">Mode administrateur</span>
          <button
            type="button"
            disabled={!enregistre}
            onClick={() => setOuvert(true)}
            className="rounded-md bg-leaf-600 px-3 py-1.5 font-semibold text-white hover:bg-leaf-700 disabled:bg-ink-600"
          >
            {page ? 'Modifier cette page' : 'Modifier le dernier écran'}
          </button>
          <Link href="/admin/" className="ml-auto text-ink-300 underline underline-offset-4 hover:text-white">
            Back-office
          </Link>
          <button
            type="button"
            onClick={() => basculerMasque(true)}
            className="rounded-md border border-ink-600 px-2.5 py-1 text-ink-300 hover:bg-ink-800 hover:text-white"
          >
            Masquer
          </button>
        </div>
      )}

      {ouvert && (
        <aside
          aria-label="Modification de la page"
          className="fixed inset-y-0 right-0 z-[55] flex w-full flex-col border-l border-ink-200 bg-white text-ink-900 shadow-xl lg:w-[32rem]"
        >
          <header className="flex items-center gap-2 border-b border-ink-100 px-5 py-3">
            <h2 className="font-display text-lg">Modifier la page</h2>
            <button
              type="button"
              onClick={() => (modifie ? setSortie({ vers: '' }) : setOuvert(false))}
              className="ml-auto rounded-md border border-ink-200 px-3 py-1.5 text-sm text-ink-600 hover:bg-ink-50"
            >
              Fermer
            </button>
            <button
              type="button"
              disabled={!modifie || envoi}
              onClick={() => void enregistrer()}
              className="rounded-md bg-leaf-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-leaf-700 disabled:bg-ink-200 disabled:text-ink-500"
            >
              {envoi ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
            {page && (
              <Formulaire
                champs={champsDe(page)}
                valeur={brouillon[page] ?? {}}
                onChange={(valeur) => modifier(page, valeur)}
              />
            )}
            <Formulaire
              champs={champsDe('commun')}
              valeur={brouillon.commun ?? {}}
              onChange={(valeur) => modifier('commun', valeur)}
            />
          </div>
        </aside>
      )}
    </>
  );
}

/** La même mémoire que sur le site actuel : masquée ici, masquée partout. */
const MASQUE = 'eco2bat:admin-bar-hidden';
