'use client';

import { httpsCallable } from 'firebase/functions';

import { getClientFunctions } from './firebase/client';

/**
 * Demande l'email « mot de passe oublié ». Il part par la boîte Hostinger
 * (fonction Cloud `sendPasswordReset`) et mène à `/admin/mot-de-passe/`.
 * Ne dit jamais si l'adresse a un compte.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  await httpsCallable(getClientFunctions(), 'sendPasswordReset')({
    email,
    origin: window.location.origin,
  });
}
