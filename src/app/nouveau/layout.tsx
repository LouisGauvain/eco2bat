import type { Metadata } from 'next';
import { Source_Serif_4 } from 'next/font/google';

import './nouveau.css';
import './sections.css';
import './tactile.css';
import { EditeurNouveauLoader } from '@/components/admin/EditOverlayLoader';
import { ContactWidget } from '@/components/contact/ContactWidget';
import { CookieBanner } from '@/components/layout/CookieBanner';
import { Tracking } from '@/components/layout/Tracking';
import { publishedTracking } from '@/lib/pages-source';
import { jsonLdScript, organizationJsonLd } from '@/lib/seo';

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

// Dans le HTML et non dans nouveau.css : le navigateur décide d'animer le changement de page avant
// d'avoir appliqué les feuilles de style externes. Le mouvement lui-même est dans nouveau.css.
const transitionPages =
  '@media (prefers-reduced-motion: no-preference){@view-transition{navigation:auto}}';

const prechargement = JSON.stringify({
  prefetch: [{ where: { href_matches: '/nouveau/*' }, eagerness: 'moderate' }],
});

export default async function NouveauLayout({ children }: { children: React.ReactNode }) {
  const tracking = await publishedTracking();

  return (
    <div className={serif.variable}>
      <style href="transition-pages" precedence="high">
        {transitionPages}
      </style>
      {children}
      {/* Consentement, suivi et formulaire : les mêmes que sur le site actuel. */}
      <CookieBanner
        analytics={Boolean(tracking.gtmId || tracking.ga4Id)}
        marketing={Boolean(tracking.metaPixelId)}
      />
      <Tracking ids={tracking} />
      <ContactWidget />
      {/* Outils d'édition, téléchargés et affichés uniquement chez le gérant. */}
      <EditeurNouveauLoader />
      {/* Au survol d'un lien, la page suivante est déjà téléchargée : le clic l'affiche sans attente. */}
      <script type="speculationrules" dangerouslySetInnerHTML={{ __html: prechargement }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd()) }}
      />
    </div>
  );
}
