import type { Metadata } from 'next';

import { PageLegale } from '@/components/nouveau/PageLegale';
import { politiqueConfidentialite } from '@/content/pages/legal';
import { pagesLegales } from '@/content/nouveau';
import { communPublie } from '@/lib/nouveau-source';
import { metadonnees } from '@/lib/seo';

export const metadata: Metadata = {
  ...metadonnees(politiqueConfidentialite.seo.title, politiqueConfidentialite.seo.description, pagesLegales[1].href),
  // Hors index, comme sur le site actuel.
  robots: { index: false, follow: true },
};

export default async function PagePolitique() {
  return <PageLegale page={politiqueConfidentialite} commun={await communPublie()} />;
}
