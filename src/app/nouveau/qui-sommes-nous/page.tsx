import type { Metadata } from 'next';

import { Barre } from '@/components/nouveau/Barre';
import { QuiSommesNous } from '@/components/nouveau/QuiSommesNous';
import { adresses } from '@/content/nouveau';
import { communPublie, contenuPublie, contoursDe } from '@/lib/nouveau-source';
import { metadonnees } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await contenuPublie('quiSommesNous');
  return metadonnees(`${seo.titre} | ECO2BAT`, seo.description, adresses.quiSommesNous);
}

export default async function PageQuiSommesNous() {
  const [contenu, commun] = await Promise.all([contenuPublie('quiSommesNous'), communPublie()]);
  const contours = contoursDe(contenu.parcs.liste.map(({ id }) => id));

  return (
    <div className="nv">
      <Barre active="quiSommesNous" />
      <main>
        <QuiSommesNous contenu={contenu} commun={commun} contours={contours} />
      </main>
    </div>
  );
}
