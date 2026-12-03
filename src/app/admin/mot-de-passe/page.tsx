import type { Metadata } from 'next';

import { PasswordResetForm } from '@/components/admin/PasswordResetForm';

export const metadata: Metadata = {
  title: 'Nouveau mot de passe — administration ECO2BAT',
  robots: { index: false, follow: false },
};

/** Page ouverte depuis l'email « mot de passe oublié » (hors `AdminGate`). */
export default function PasswordResetPage() {
  return <PasswordResetForm />;
}
