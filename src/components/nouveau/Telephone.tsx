'use client';

import { useCompany } from '@/lib/use-content';

/** Numéro cliquable, ou `texte` à sa place : suit les coordonnées modifiées dans le back-office. */
export function Telephone({ className, texte }: { className?: string; texte?: string }) {
  const { contact } = useCompany();
  return (
    <a className={className} href={`tel:${contact.phoneE164}`}>
      {texte ?? contact.phone}
    </a>
  );
}
