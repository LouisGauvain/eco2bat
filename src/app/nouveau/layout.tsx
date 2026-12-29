import type { Metadata } from 'next';
import { Source_Serif_4 } from 'next/font/google';

import './nouveau.css';
import { ContactWidget } from '@/components/contact/ContactWidget';

/**
 * Nouvelle version du site, à part : elle n'utilise ni l'en-tête, ni le pied de
 * page, ni les pages du site actuel, et n'est liée depuis aucune d'elles.
 * Hors index tant qu'elle n'a pas remplacé le site actuel.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

// Même police de titres que le site, avec son dessin adapté aux grands corps.
const serif = Source_Serif_4({
  subsets: ['latin'],
  axes: ['opsz'],
  display: 'swap',
  variable: '--font-nouveau-serif',
});

export default function NouveauLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={serif.variable}>
      {children}
      {/* Vrai formulaire du site : s'ouvre sur les liens `#contact`. */}
      <ContactWidget />
    </div>
  );
}
