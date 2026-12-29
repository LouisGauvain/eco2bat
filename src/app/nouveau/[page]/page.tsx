import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Barre } from '@/components/nouveau/Barre';
import { PageMission } from '@/components/nouveau/PageMission';
import { menu, missions, segmentDe } from '@/content/nouveau';

type Params = { page: string };

const cleDe = (segment: string) => menu.find(({ cle }) => segmentDe(cle) === segment)?.cle;

export function generateStaticParams(): Params[] {
  return menu.map(({ cle }) => ({ page: segmentDe(cle) }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const cle = cleDe((await params).page);
  return cle ? { title: `${missions[cle].titreSeo} | ECO2BAT`, description: missions[cle].chapeau } : {};
}

export default async function NouvelleMission({ params }: { params: Promise<Params> }) {
  const cle = cleDe((await params).page);
  if (!cle) notFound();

  return (
    <div className="nv">
      <Barre active={cle} />
      <main>
        <PageMission cle={cle} />
      </main>
    </div>
  );
}
