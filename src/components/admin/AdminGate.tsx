'use client';

import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { PublishControl } from './PublishControl';
import { container } from '@/components/layout/ui';
import { getClientAuth } from '@/lib/firebase/client';
import { requestPasswordReset } from '@/lib/password-reset';
import { setAdminHint } from '@/lib/public-store';

/**
 * Barrière d'accès au back-office.
 *
 * Le site est statique : il n'y a pas de serveur pour refuser une page. Cacher
 * l'interface ici est donc du confort, pas de la sécurité — ce sont les règles
 * Firestore qui protègent réellement les données. Un visiteur non connecté qui
 * atteindrait cette page ne pourrait lire aucune demande.
 *
 * Aucune inscription n'est ouverte : les comptes sont créés à la main dans la
 * console Firebase.
 */
export function AdminGate({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  // D'une page du back-office à l'autre, la session est déjà restaurée : on
  // l'utilise tout de suite plutôt que de réafficher « Chargement… ».
  const [user, setUser] = useState<User | null>(() =>
    typeof window === 'undefined' ? null : getClientAuth().currentUser,
  );
  const [ready, setReady] = useState(user !== null);

  useEffect(() => {
    // Firebase restaure la session depuis le stockage local : tant que ce
    // n'est pas fait, on n'affiche ni l'interface ni le formulaire, pour
    // éviter que la page de connexion clignote à chaque visite.
    return onAuthStateChanged(getClientAuth(), (current) => {
      setUser(current);
      setReady(true);
      // Indique au site public de charger les outils d'édition sur ce
      // navigateur (voir `EditOverlayLoader`).
      setAdminHint(current !== null);
    });
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-ink-400">
        <p>Chargement…</p>
      </div>
    );
  }

  if (!user) return <LoginScreen />;

  return (
    <div className="min-h-screen bg-ink-50">
      <header className="border-b border-ink-200 bg-white">
        <div className={`${container} flex flex-wrap items-center gap-4 py-3`}>
          <p className="font-display text-lg text-ink-900">
            ECO2BAT <span className="text-ink-400">· administration</span>
          </p>

          <nav aria-label="Navigation de l’administration" className="flex gap-1">
            <AdminLink href="/admin/">Demandes</AdminLink>
            <AdminLink href="/admin/insights/">Insights</AdminLink>
            <AdminLink href="/admin/newsletter/">Newsletter</AdminLink>
            <AdminLink href="/admin/entreprise/">Entreprise</AdminLink>
            <AdminLink href="/admin/parametres/">Paramètres</AdminLink>
            <AdminLink href="/admin/suivi/">Suivi</AdminLink>
          </nav>

          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-ink-400 sm:inline">{user.email}</span>
            <button
              type="button"
              onClick={() => signOut(getClientAuth())}
              className="rounded border border-ink-200 px-3 py-1.5 font-medium text-ink-700 hover:bg-ink-50"
            >
              Déconnexion
            </button>
          </div>
        </div>

        <div className="border-t border-ink-100">
          <div className={`${container} flex flex-wrap items-center justify-end gap-4 py-2 text-sm`}>
            {/* Guide d'utilisation pour le gérant, régénéré à la main quand
                le back-office change (captures comprises). */}
            <a
              href="/admin/guide-du-site.pdf"
              target="_blank"
              rel="noreferrer"
              className="mr-auto text-ink-500 hover:text-ink-800"
            >
              Guide d’utilisation (PDF) ↗
            </a>
            <Link href="/" target="_blank" rel="noreferrer" className="text-ink-500 hover:text-ink-800">
              Voir et modifier le site ↗
            </Link>
            <PublishControl />
          </div>
        </div>
      </header>

      <main className={`${container} py-8`}>
        <h1 className="font-display text-2xl text-ink-900">{title}</h1>
        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}

function AdminLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded px-3 py-1.5 text-sm font-medium text-ink-700 hover:bg-ink-50"
    >
      {children}
    </Link>
  );
}

function LoginScreen() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [forgot, setForgot] = useState(false);

  if (forgot) return <ForgotScreen onBack={() => setForgot(false)} />;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const form = new FormData(event.currentTarget);

    try {
      await signInWithEmailAndPassword(
        getClientAuth(),
        String(form.get('email') ?? ''),
        String(form.get('password') ?? ''),
      );
      // Pas de redirection à faire : `onAuthStateChanged` remonte l'utilisateur
      // et le composant parent affiche l'interface.
    } catch (cause) {
      // Message uniforme : on ne révèle pas si l'adresse existe.
      console.error('[admin] échec de connexion', cause);
      setError('Identifiants incorrects.');
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm px-4 py-24">
      <h1 className="font-display text-2xl text-ink-900">Administration</h1>
      <p className="mt-2 text-sm text-ink-600">
        Accès réservé au fondateur du bureau d’études.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {error && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-900">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-ink-800">
            Adresse e-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="username"
            className="mt-1 w-full rounded-md border border-ink-200 px-3 py-2.5"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-semibold text-ink-800">
            Mot de passe
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-1 w-full rounded-md border border-ink-200 px-3 py-2.5"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-ink-700 px-4 py-3 font-semibold text-white hover:bg-ink-800 disabled:bg-ink-300"
        >
          {pending ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => setForgot(true)}
        className="mt-4 text-sm text-ink-500 underline hover:text-ink-800"
      >
        Mot de passe oublié ?
      </button>
    </div>
  );
}

function ForgotScreen({ onBack }: { onBack: () => void }) {
  const [state, setState] = useState<'idle' | 'pending' | 'sent' | 'error'>('idle');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('pending');
    const form = new FormData(event.currentTarget);

    try {
      await requestPasswordReset(String(form.get('email') ?? ''));
      setState('sent');
    } catch (cause) {
      console.error('[admin] échec de la demande de réinitialisation', cause);
      setState('error');
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm px-4 py-24">
      <h1 className="font-display text-2xl text-ink-900">Mot de passe oublié</h1>

      {state === 'sent' ? (
        <p role="status" className="mt-6 rounded-md bg-green-50 p-3 text-sm text-green-900">
          Si cette adresse a un accès, un email vient de partir avec un lien pour choisir un nouveau
          mot de passe. Pensez à regarder dans les indésirables.
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-ink-600">
            Indiquez votre adresse : nous vous envoyons un lien pour choisir un nouveau mot de passe.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            {state === 'error' && (
              <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-900">
                L’email n’a pas pu être envoyé. Réessayez dans quelques minutes.
              </p>
            )}

            <div>
              <label htmlFor="reset-email" className="block text-sm font-semibold text-ink-800">
                Adresse e-mail
              </label>
              <input
                id="reset-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                className="mt-1 w-full rounded-md border border-ink-200 px-3 py-2.5"
              />
            </div>

            <button
              type="submit"
              disabled={state === 'pending'}
              className="w-full rounded-md bg-ink-700 px-4 py-3 font-semibold text-white hover:bg-ink-800 disabled:bg-ink-300"
            >
              {state === 'pending' ? 'Envoi…' : 'Recevoir le lien'}
            </button>
          </form>
        </>
      )}

      <button
        type="button"
        onClick={onBack}
        className="mt-4 text-sm text-ink-500 underline hover:text-ink-800"
      >
        ← Retour à la connexion
      </button>
    </div>
  );
}
