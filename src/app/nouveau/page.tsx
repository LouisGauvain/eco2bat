import type { Metadata } from 'next';

import { Accueil } from '@/components/nouveau/Accueil';
import { Barre } from '@/components/nouveau/Barre';
import { adresses } from '@/content/nouveau';
import { communPublie, contenuPublie } from '@/lib/nouveau-source';
import { metadonnees } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await contenuPublie('accueil');
  return metadonnees(`${seo.titre} | ECO2BAT`, seo.description, adresses.accueil);
}

export default async function NouvelAccueil() {
  const [contenu, commun] = await Promise.all([contenuPublie('accueil'), communPublie()]);

  return (
    <div className="nv">
      <Barre />
      <main>
        <Accueil contenu={contenu} commun={commun} />
      </main>
    </div>
  );
}
