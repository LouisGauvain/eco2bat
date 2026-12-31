'use client';

import { useEffect, useRef, useState } from 'react';

import { ConfirmDialog } from './ConfirmDialog';
import { AddButton, CheckboxField, Field, ItemControls, moved, removed, replaced, SelectField, TextField } from './fields';
import { menu } from '@/content/nouveau';
import { modeleDe, modeles, type Champ, type Objet } from '@/content/nouveau-champs';
import type { Parc, Photo } from '@/content/nouveau-contenu';
import { imageUrl, uploadImage } from '@/lib/cloudinary';

/** Formulaire construit d'après la description des champs (`content/nouveau-champs.ts`). */
export function Formulaire({
  champs,
  valeur,
  onChange,
}: {
  champs: Champ[];
  valeur: Objet;
  onChange: (valeur: Objet) => void;
}) {
  return champs.map((champ) => (
    <Saisie
      key={champ.cle}
      champ={champ}
      valeur={valeur[champ.cle]}
      onChange={(suivante) => onChange({ ...valeur, [champ.cle]: suivante })}
    />
  ));
}

function Saisie({
  champ,
  valeur,
  onChange,
}: {
  champ: Champ;
  valeur: unknown;
  onChange: (valeur: unknown) => void;
}) {
  const texte = typeof valeur === 'string' ? valeur : '';
  switch (champ.genre) {
    case 'groupe':
      return (
        <Repli titre={champ.label} ancre={champ.ancre}>
          <Aide>{champ.aide}</Aide>
          <Formulaire champs={champ.champs} valeur={(valeur as Objet) ?? {}} onChange={onChange} />
        </Repli>
      );
    case 'texte':
      return champ.long ? (
        <TextField
          label={champ.label}
          value={texte}
          maxLength={champ.max}
          rows={champ.max > 250 ? 5 : 3}
          hint={champ.aide}
          onChange={onChange}
        />
      ) : (
        <Field label={champ.label} value={texte} maxLength={champ.max} hint={champ.aide} onChange={onChange} />
      );
    case 'textes':
      return (
        <TextField
          label={champ.label}
          value={((valeur as string[]) ?? []).join('\n\n')}
          rows={7}
          hint="Laissez une ligne vide pour commencer un nouveau paragraphe."
          onChange={(saisi) => onChange(saisi.split('\n\n'))}
        />
      );
    case 'adresse':
      return (
        <Field
          label={champ.label}
          value={texte}
          placeholder="https://…"
          hint={champ.facultatif ? 'Facultatif.' : undefined}
          onChange={(saisi) => onChange(saisi.trim())}
        />
      );
    case 'choix':
      return <SelectField label={champ.label} value={texte} options={champ.options} onChange={onChange} />;
    case 'pages': {
      const choisies = (valeur as string[]) ?? [];
      return (
        <fieldset className="space-y-1.5">
          <legend className="mb-1 text-sm font-medium text-ink-800">{champ.label}</legend>
          {menu.map(({ cle, mobile }) => (
            <CheckboxField
              key={cle}
              label={mobile}
              checked={choisies.includes(cle)}
              onChange={(oui) => onChange(oui ? [...choisies, cle] : choisies.filter((c) => c !== cle))}
            />
          ))}
        </fieldset>
      );
    }
    case 'parc':
      return <ChoixParc label={champ.label} aide={champ.aide} valeur={texte} onChange={onChange} />;
    case 'photo':
      return <ChampPhoto champ={champ} photo={(valeur as Photo) ?? { url: '' }} onChange={onChange} />;
    case 'liste':
      return <Liste champ={champ} items={(valeur as Objet[]) ?? []} onChange={onChange} />;
    case 'sections':
      return <ListeSections champ={champ} items={(valeur as Objet[]) ?? []} onChange={onChange} />;
  }
}

function Aide({ children }: { children?: string }) {
  return children ? <p className="text-xs text-ink-500">{children}</p> : null;
}

/** Partie repliable ; l'ouvrir amène la page à l'endroit concerné. */
function Repli({
  titre,
  ancre,
  outils,
  ouvert = false,
  children,
}: {
  titre: string;
  ancre?: string;
  outils?: React.ReactNode;
  ouvert?: boolean;
  children: React.ReactNode;
}) {
  const [ouverte, setOuverte] = useState(ouvert);
  return (
    <div className="rounded-lg border border-ink-200 bg-white">
      <div className="flex items-center gap-2 pr-2">
        <button
          type="button"
          aria-expanded={ouverte}
          onClick={() => {
            setOuverte(!ouverte);
            if (!ouverte && ancre) document.querySelector(ancre)?.scrollIntoView({ behavior: 'instant' });
          }}
          className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 text-left text-sm font-semibold text-ink-900"
        >
          <span aria-hidden="true" className={`text-ink-400 transition-transform ${ouverte ? 'rotate-90' : ''}`}>
            ›
          </span>
          <span className="truncate">{titre}</span>
        </button>
        {outils}
      </div>
      {ouverte && <div className="space-y-4 border-t border-ink-100 p-3">{children}</div>}
    </div>
  );
}

/** Clés stables des éléments d'une liste : un élément déplacé garde son panneau ouvert. */
function useCles(nombre: number) {
  const suivante = useRef(0);
  const [cles, setCles] = useState<number[]>(() => Array.from({ length: nombre }, () => suivante.current++));
  // Liste remplacée de l'extérieur (après un enregistrement, par exemple).
  const justes =
    cles.length === nombre ? cles : Array.from({ length: nombre }, (_, i) => cles[i] ?? -1 - i);
  return {
    cles: justes,
    changer: (f: (cles: number[]) => number[]) => setCles(f(justes)),
    neuve: () => suivante.current++,
  };
}

function Outils({
  i,
  items,
  cles,
  onChange,
  label,
  fixe = false,
}: {
  i: number;
  items: Objet[];
  cles: ReturnType<typeof useCles>;
  onChange: (items: Objet[]) => void;
  label: string;
  /** Nombre minimal atteint : plus de suppression. */
  fixe?: boolean;
}) {
  const deplacer = (vers: number) => () => {
    cles.changer((c) => moved(c, i, vers));
    onChange(moved(items, i, vers));
  };
  const [demande, setDemande] = useState(false);
  return (
    <>
      <ItemControls
        label={label}
        onUp={i > 0 ? deplacer(i - 1) : undefined}
        onDown={i < items.length - 1 ? deplacer(i + 1) : undefined}
        onRemove={fixe ? undefined : () => setDemande(true)}
      />
      <ConfirmDialog
        open={demande}
        title={`Supprimer « ${label} » ?`}
        message="Le site ne change qu’une fois la page enregistrée puis publiée."
        confirmLabel="Supprimer"
        danger
        onConfirm={() => {
          setDemande(false);
          cles.changer((c) => removed(c, i));
          onChange(removed(items, i));
        }}
        onCancel={() => setDemande(false)}
      />
    </>
  );
}

function Liste({
  champ,
  items,
  onChange,
}: {
  champ: Extract<Champ, { genre: 'liste' }>;
  items: Objet[];
  onChange: (items: Objet[]) => void;
}) {
  const cles = useCles(items.length);
  const parcs = useParcs(champ.nom === 'id');
  const [ajoute, setAjoute] = useState<number | null>(null);
  const figee = champ.min === champ.max;
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-ink-800">{champ.label}</p>
      <Aide>{champ.aide}</Aide>
      {items.map((item, i) => {
        const brut = String(item[champ.nom] ?? '');
        const nom = parcs?.[brut]?.n || brut || 'Nouveau';
        return (
          <Repli
            key={cles.cles[i]}
            titre={nom}
            ouvert={cles.cles[i] === ajoute}
            outils={
              !figee && (
                <Outils
                  i={i}
                  items={items}
                  cles={cles}
                  onChange={onChange}
                  label={nom}
                  fixe={items.length <= champ.min}
                />
              )
            }
          >
            <Formulaire
              champs={champ.champs}
              valeur={item}
              onChange={(suivant) => onChange(replaced(items, i, suivant))}
            />
          </Repli>
        );
      })}
      {!figee && champ.min > 0 && items.length <= champ.min && (
        <Aide>{`Minimum atteint : ${champ.min}.`}</Aide>
      )}
      {!figee &&
        (items.length < champ.max ? (
          <AddButton
            onClick={() => {
              const cle = cles.neuve();
              setAjoute(cle);
              cles.changer((c) => [...c, cle]);
              onChange([...items, champ.nouveau]);
            }}
          >
            Ajouter {champ.element}
          </AddButton>
        ) : (
          <Aide>{`Maximum atteint : ${champ.max}.`}</Aide>
        ))}
    </div>
  );
}

function ListeSections({
  champ,
  items,
  onChange,
}: {
  champ: Extract<Champ, { genre: 'sections' }>;
  items: Objet[];
  onChange: (items: Objet[]) => void;
}) {
  const cles = useCles(items.length);
  const [ajoute, setAjoute] = useState<number | null>(null);
  const [choix, setChoix] = useState(false);
  return (
    <div className="space-y-2 rounded-lg border border-leaf-200 bg-leaf-50 p-3">
      <p className="text-sm font-semibold text-ink-900">{champ.label}</p>
      <Aide>{champ.aide}</Aide>
      {items.map((item, i) => {
        const modele = modeleDe(item);
        if (!modele) return null;
        const titre = String(item.titre ?? item.legende ?? '');
        const nom = titre ? `${modele.label} : ${titre}` : modele.label;
        return (
          <Repli
            key={cles.cles[i]}
            titre={nom}
            ouvert={cles.cles[i] === ajoute}
            outils={<Outils i={i} items={items} cles={cles} onChange={onChange} label={nom} />}
          >
            <Formulaire
              champs={modele.champs}
              valeur={item}
              onChange={(suivant) => onChange(replaced(items, i, suivant))}
            />
          </Repli>
        );
      })}
      {items.length >= champ.max ? (
        <Aide>{`Maximum atteint : ${champ.max}.`}</Aide>
      ) : choix ? (
        <div className="grid gap-1.5">
          {modeles.map((modele) => (
            <button
              key={modele.type}
              type="button"
              onClick={() => {
                const cle = cles.neuve();
                setAjoute(cle);
                setChoix(false);
                cles.changer((c) => [...c, cle]);
                onChange([...items, modele.nouveau]);
              }}
              className="rounded-md border border-ink-200 bg-white px-3 py-2 text-left hover:border-leaf-500"
            >
              <span className="block text-sm font-semibold text-ink-900">{modele.label}</span>
              <span className="block text-xs text-ink-500">{modele.aide}</span>
            </button>
          ))}
        </div>
      ) : (
        <AddButton onClick={() => setChoix(true)}>Ajouter une section</AddButton>
      )}
    </div>
  );
}

/** Catalogue des parcs, chargé seulement là où il sert. */
function useParcs(utile: boolean): Record<string, Parc> | null {
  const [parcs, setParcs] = useState<Record<string, Parc> | null>(null);
  useEffect(() => {
    if (utile) void import('@/content/parcs.json').then((m) => setParcs(m.default));
  }, [utile]);
  return parcs;
}

function ChoixParc({
  label,
  aide,
  valeur,
  onChange,
}: {
  label: string;
  aide?: string;
  valeur: string;
  onChange: (id: string) => void;
}) {
  const parcs = useParcs(true);
  const options = Object.entries(parcs ?? {}).map(([id, { n, nat }]) => ({
    value: id,
    label: nat ? `${n} (parc national)` : n,
  }));
  return (
    <SelectField
      label={label}
      hint={aide}
      value={valeur}
      options={[{ value: '', label: parcs ? 'Choisir un parc…' : 'Chargement…' }, ...options]}
      onChange={onChange}
    />
  );
}

/** Photo : aperçu, remplacement, et point à garder visible, choisi d'un clic. */
function ChampPhoto({
  champ,
  photo,
  onChange,
}: {
  champ: Extract<Champ, { genre: 'photo' }>;
  photo: Photo;
  onChange: (photo: Photo) => void;
}) {
  const fichier = useRef<HTMLInputElement>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  // L'envoi prend quelques secondes : la photo se pose sur la dernière version du champ.
  const poser = useRef(onChange);
  useEffect(() => {
    poser.current = onChange;
  });
  const [x, y] = (photo.cadrage ?? '').split(' ');

  async function envoyer(choisi: File | undefined) {
    if (!choisi) return;
    setErreur('');
    setEnvoi(true);
    try {
      const { url } = await uploadImage(choisi);
      // Ni le cadrage ni le retournement de l'ancienne photo ne valent pour la nouvelle.
      poser.current({ url, ...(champ.sansCadrage ? {} : { cadrage: '50% 50%' }) });
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : 'L’envoi a échoué.');
    } finally {
      setEnvoi(false);
      if (fichier.current) fichier.current.value = '';
    }
  }

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium text-ink-800">{champ.label}</span>
      <Aide>{champ.aide}</Aide>
      {photo.url && (
        <div className="relative inline-block max-w-full align-top">
          {/* eslint-disable-next-line @next/next/no-img-element -- aperçu, déjà à la bonne largeur */}
          <img
            src={imageUrl(photo.url, 960)}
            alt=""
            onClick={(event) => {
              if (champ.sansCadrage) return;
              const cadre = event.currentTarget.getBoundingClientRect();
              const part = (v: number, total: number) => `${Math.round(Math.min(1, Math.max(0, v / total)) * 100)}%`;
              onChange({
                ...photo,
                cadrage: `${part(event.clientX - cadre.left, cadre.width)} ${part(event.clientY - cadre.top, cadre.height)}`,
              });
            }}
            className={`max-h-52 max-w-full rounded-md border border-ink-200 ${champ.sansCadrage ? 'bg-white p-2' : 'cursor-crosshair'}`}
          />
          {!champ.sansCadrage && x && y && (
            <span
              aria-hidden="true"
              style={{ left: x, top: y }}
              className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-leaf-600 shadow-md"
            />
          )}
        </div>
      )}
      {photo.url && !champ.sansCadrage && (
        <Aide>Cliquez sur la photo pour choisir l’endroit à garder toujours visible.</Aide>
      )}
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={envoi}
          onClick={() => fichier.current?.click()}
          className="rounded-md border border-ink-300 px-3 py-1.5 text-sm font-medium text-ink-700 hover:border-leaf-500 disabled:opacity-60"
        >
          {envoi ? 'Envoi en cours…' : photo.url ? 'Remplacer' : 'Choisir une photo'}
        </button>
        {champ.facultatif && photo.url && !envoi && (
          <button
            type="button"
            onClick={() => onChange({ url: '' })}
            className="text-sm text-red-700 hover:underline"
          >
            Retirer
          </button>
        )}
        <input
          ref={fichier}
          type="file"
          accept="image/*"
          aria-label={champ.label}
          className="hidden"
          onChange={(event) => void envoyer(event.target.files?.[0])}
        />
      </div>
      {erreur && <p className="text-xs text-red-700">{erreur}</p>}
      {champ.alt && photo.url && (
        <Field
          label="Description de la photo"
          value={photo.alt ?? ''}
          maxLength={200}
          hint="Pour les personnes malvoyantes et pour Google."
          onChange={(alt) => onChange({ ...photo, alt })}
        />
      )}
    </div>
  );
}
