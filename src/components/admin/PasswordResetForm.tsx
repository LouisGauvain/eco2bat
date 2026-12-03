'use client';

import {
  confirmPasswordReset,
  signInWithEmailAndPassword,
  verifyPasswordResetCode,
} from 'firebase/auth';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { getClientAuth } from '@/lib/firebase/client';

/**
 * Choix d'un nouveau mot de passe, depuis le lien envoyé par
 * `sendPasswordReset` (`?oobCode=…`). Le code est vérifié par Firebase :
 * valable une heure, une seule fois. Une fois le mot de passe changé, on
 * connecte le gérant et on l'emmène dans le back-office.
 */
export function PasswordResetForm() {
  const [code, setCode] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [state, setState] = useState<'checking' | 'invalid' | 'ready' | 'pending'>('checking');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Site statique : le code se lit dans l'URL côté navigateur.
    const oobCode = new URLSearchParams(window.location.search).get('oobCode');
    if (!oobCode) {
      setState('invalid');
      return;
    }
    verifyPasswordResetCode(getClientAuth(), oobCode)
      .then((address) => {
        setCode(oobCode);
        setEmail(address);
        setState('ready');
      })
      .catch(() => setState('invalid'));
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') ?? '');

    if (password.length < 8) {
      setError('Le mot de passe doit faire au moins 8 caractères.');
      return;
    }
    if (password !== form.get('confirm')) {
      setError('Les deux mots de passe ne sont pas identiques.');
      return;
    }

    setState('pending');
    setError(null);
    try {
      await confirmPasswordReset(getClientAuth(), code!, password);
      await signInWithEmailAndPassword(getClientAuth(), email!, password);
      window.location.assign('/admin/');
    } catch (cause) {
      console.error('[admin] échec du changement de mot de passe', cause);
      setError('Le mot de passe n’a pas pu être changé. Le lien a peut-être expiré.');
      setState('ready');
    }
  }

  return (
    <div className="mx-auto w-full max-w-sm px-4 py-24">
      <h1 className="font-display text-2xl text-ink-900">Nouveau mot de passe</h1>

      {state === 'checking' && <p className="mt-6 text-sm text-ink-500">Vérification du lien…</p>}

      {state === 'invalid' && (
        <>
          <p role="alert" className="mt-6 rounded-md bg-red-50 p-3 text-sm text-red-900">
            Ce lien n’est plus valable : il a expiré ou a déjà servi.
          </p>
          <Link href="/admin/" className="mt-4 inline-block text-sm text-ink-500 underline hover:text-ink-800">
            Redemander un lien depuis la page de connexion
          </Link>
        </>
      )}

      {(state === 'ready' || state === 'pending') && (
        <>
          <p className="mt-2 text-sm text-ink-600">
            Pour le compte <strong>{email}</strong>.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            {error && (
              <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-900">
                {error}
              </p>
            )}

            {/* Champ caché pour que le gestionnaire de mots de passe associe
                le nouveau mot de passe au bon compte. */}
            <input type="email" name="username" value={email ?? ''} autoComplete="username" readOnly hidden />

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-ink-800">
                Nouveau mot de passe
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="mt-1 w-full rounded-md border border-ink-200 px-3 py-2.5"
              />
              <p className="mt-1 text-xs text-ink-500">Au moins 8 caractères.</p>
            </div>

            <div>
              <label htmlFor="confirm" className="block text-sm font-semibold text-ink-800">
                Confirmer le mot de passe
              </label>
              <input
                id="confirm"
                name="confirm"
                type="password"
                required
                autoComplete="new-password"
                className="mt-1 w-full rounded-md border border-ink-200 px-3 py-2.5"
              />
            </div>

            <button
              type="submit"
              disabled={state === 'pending'}
              className="w-full rounded-md bg-ink-700 px-4 py-3 font-semibold text-white hover:bg-ink-800 disabled:bg-ink-300"
            >
              {state === 'pending' ? 'Enregistrement…' : 'Enregistrer et me connecter'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
