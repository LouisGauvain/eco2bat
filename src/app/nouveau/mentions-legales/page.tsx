import type { Metadata } from 'next';

import { PageLegale } from '@/components/nouveau/PageLegale';
import { mentionsLegales } from '@/content/pages/legal';
import { pagesLegales } from '@/content/nouveau';
import { communPublie } from '@/lib/nouveau-source';
import { metadonnees } from '@/lib/seo';

export const metadata: Metadata = {
  ...metadonnees(mentionsLegales.seo.title, mentionsLegales.seo.description, pagesLegales[0].href),
  // Hors index, comme sur le site actuel.
  robots: { index: false, follow: true },
};

export default async function PageMentionsLegales() {
  return <PageLegale page={mentionsLegales} commun={await communPublie()} />;
}
