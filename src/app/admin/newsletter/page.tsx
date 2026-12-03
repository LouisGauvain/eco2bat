import type { Metadata } from 'next';

import { AdminGate } from '@/components/admin/AdminGate';
import { NewsletterList } from '@/components/admin/NewsletterList';

export const metadata: Metadata = {
  title: 'Newsletter — administration ECO2BAT',
  robots: { index: false, follow: false },
};

export default function NewsletterPage() {
  return (
    <AdminGate title="Newsletter">
      <p className="max-w-2xl text-sm leading-relaxed text-ink-600">
        Les personnes qui ont coché « recevoir les actualités » en vous contactant. Exportez la
        liste pour l’importer dans votre outil d’envoi d’e-mails. Pour retirer quelqu’un, cliquez
        sur « Supprimer » au bout de sa ligne.
      </p>
      <div className="mt-6">
        <NewsletterList />
      </div>
    </AdminGate>
  );
}
