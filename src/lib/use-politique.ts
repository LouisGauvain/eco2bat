'use client';

import { usePathname } from 'next/navigation';

/** Adresse de la politique de confidentialité, dans la version du site affichée. */
export function usePolitique(): string {
  const nouveau = usePathname()?.startsWith('/nouveau');
  return `${nouveau ? '/nouveau' : ''}/politique-de-confidentialite/`;
}
