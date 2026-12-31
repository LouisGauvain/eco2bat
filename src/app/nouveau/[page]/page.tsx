import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Barre } from '@/components/nouveau/Barre';
import { PageMission } from '@/components/nouveau/PageMission';
import { adresses, menu, segmentDe } from '@/content/nouveau';
import { communPublie, contenuPublie } from '@/lib/nouveau-source';
import { jsonLdScript, metadonnees, prestationJsonLd } from '@/lib/seo';

type Params = { page: string };

const cleDe = (segment: string) => menu.find(({ cle }) => segmentDe(cle) === segment)?.cle;

export function generateStaticParams(): Params[] {
  return menu.map(({ cle }) => ({ page: segmentDe(cle) }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const cle = cleDe((await params).page);
  if (!cle) return {};
  const { seo } = await contenuPublie(cle);
  return metadonnees(`${seo.titre} | ECO2BAT`, seo.description, adresses[cle]);
}

export default async function NouvelleMission({ params }: { params: Promise<Params> }) {
  const cle = cleDe((await params).page);
  if (!cle) notFound();
  const [contenu, commun] = await Promise.all([contenuPublie(cle), communPublie()]);

  return (
    <div className="nv">
      <Barre active={cle} />
      <main>
        <PageMission cle={cle} contenu={contenu} commun={commun} />
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(prestationJsonLd(contenu.tete.titre, contenu.seo.description, adresses[cle])),
        }}
      />
    </div>
  );
}
