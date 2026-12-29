import type { Metadata } from 'next';

import { Accueil } from '@/components/nouveau/Accueil';
import { Barre } from '@/components/nouveau/Barre';

export const metadata: Metadata = {
  title: 'ECO2BAT — Conseil en économie d’eau et d’énergie dans le bâtiment',
};

export default function NouvelAccueil() {
  return (
    <div className="nv">
      <Barre />
      <main>
        <Accueil />
      </main>
    </div>
  );
}
