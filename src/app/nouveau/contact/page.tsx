import type { Metadata } from 'next';

import { Animations } from '@/components/nouveau/Animations';
import { Barre } from '@/components/nouveau/Barre';
import { Fin } from '@/components/nouveau/Fin';
import { PageContact } from '@/components/nouveau/PageContact';
import { adresses } from '@/content/nouveau';
import { communPublie } from '@/lib/nouveau-source';
import { metadonnees } from '@/lib/seo';

export const metadata: Metadata = metadonnees(
  'Contact, La Ciotat et Bouches-du-Rhône | ECO2BAT',
  'DPE, audit, infiltrométrie, économies d’eau et d’énergie : décrivez votre projet ou appelez le 06 15 14 85 08. Bouches-du-Rhône, Var, Vaucluse, Gard.',
  adresses.contact,
);

export default async function PageContactNouveau() {
  return (
    <div className="nv">
      <Barre active="contact" />
      <main>
        <PageContact />
        <Fin commun={await communPublie()} />
      </main>
      <Animations page="simple" />
    </div>
  );
}
