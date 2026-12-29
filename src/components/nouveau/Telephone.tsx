'use client';

import { useCompany } from '@/lib/use-content';

/** Numéro cliquable : suit les coordonnées modifiées dans le back-office. */
export function Telephone({ className }: { className?: string }) {
  const { contact } = useCompany();
  return (
    <a className={className} href={`tel:${contact.phoneE164}`}>
      {contact.phone}
    </a>
  );
}
